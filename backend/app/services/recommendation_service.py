import json
import re

import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.package import Package
from app.schemas.package_schema import PackageOut
from app.schemas.recommendation_schema import RecommendationResponse, TripPlanDay, TripPlanResponse
from app.services.package_service import package_to_schema

STOP_WORDS = {
    "want",
    "need",
    "tour",
    "trip",
    "show",
    "suggest",
    "under",
    "taka",
    "with",
    "best",
    "for",
    "book",
    "order",
    "reserve",
    "package",
    "packages",
    "please",
    "build",
    "make",
    "create",
    "plan",
    "planning",
    "itinerary",
    "day",
    "days",
    "people",
    "person",
    "travelers",
    "travellers",
    "family",
    "friends",
}

BOOKING_WORDS = {"book", "booking", "order", "reserve", "checkout"}

KEYWORD_ALIASES = {
    "beach": {"beach", "sea", "ocean", "island", "coral", "relax", "honeymoon"},
    "nature": {"nature", "green", "tea", "garden", "forest", "river", "relax", "scenic"},
    "adventure": {"adventure", "hiking", "trekking", "valley", "cloud", "clouds", "explore"},
    "hill": {"hill", "hills", "mountain", "mountains", "valley", "bandarban", "sajek"},
    "wildlife": {"wildlife", "forest", "mangrove", "sundarbans", "animal", "river"},
    "budget": {"cheap", "low", "affordable", "budget", "economy"},
}

LOCATION_ALIASES = {
    "cox": "cox's bazar",
    "bazar": "cox's bazar",
    "saint": "saint martin",
    "martin": "saint martin",
    "sylhet": "sylhet",
    "sajek": "rangamati",
    "rangamati": "rangamati",
    "bandarban": "bandarban",
    "sundarbans": "sundarbans",
    "sundarban": "sundarbans",
}


def extract_budget(message: str) -> int | None:
    lowered = message.lower()
    budget_patterns = [
        r"(?:under|below|within|budget|max|maximum)\s*(?:৳|tk|taka)?\s*(\d[\d,]*)",
        r"(?:৳|tk|taka)\s*(\d[\d,]*)",
        r"(\d[\d,]*)\s*(?:৳|tk|taka)",
    ]
    for pattern in budget_patterns:
        match = re.search(pattern, lowered)
        if match:
            return int(match.group(1).replace(",", ""))
    return None


def extract_travelers(message: str) -> int:
    lowered = message.lower()
    patterns = [
        r"(\d+)\s*(?:people|persons|person|travelers|travellers|friends|family|members)",
        r"for\s*(\d+)",
    ]
    for pattern in patterns:
        match = re.search(pattern, lowered)
        if match:
            return max(1, min(int(match.group(1)), 50))
    return 1


def extract_days(message: str, fallback_duration: str | None = None) -> int:
    lowered = message.lower()
    match = re.search(r"(\d+)\s*(?:day|days)", lowered)
    if match:
        return max(1, min(int(match.group(1)), 10))
    if "weekend" in lowered:
        return 2
    if fallback_duration:
        duration_match = re.search(r"\d+", fallback_duration)
        if duration_match:
            return max(1, min(int(duration_match.group(0)), 10))
    return 3


def expand_keywords(words: list[str]) -> set[str]:
    expanded = set(words)
    for word in words:
        for canonical, aliases in KEYWORD_ALIASES.items():
            if word in aliases:
                expanded.add(canonical)
                expanded.update(aliases)
    return expanded


def has_booking_intent(message: str) -> bool:
    words = set(re.split(r"[^a-z0-9]+", message.lower()))
    return bool(words & BOOKING_WORDS)


def recommend_packages(message: str, packages: list[Package]) -> tuple[list[PackageOut], bool]:
    query = message.lower()
    budget = extract_budget(query)
    raw_words = [word for word in re.split(r"[^a-z0-9]+", query) if len(word) > 2 and word not in STOP_WORDS]
    words = expand_keywords(raw_words)
    requested_locations = {location for word, location in LOCATION_ALIASES.items() if word in raw_words}
    scored: list[tuple[int, int, Package]] = []

    for package in packages:
        tags = json.loads(package.tags)
        searchable_text = " ".join([package.title, package.location, package.type, *tags]).lower()
        exact_keyword_score = sum(5 for word in raw_words if word in searchable_text)
        keyword_score = sum(2 for word in words if word in searchable_text)
        type_score = 4 if package.type.lower() in words else 0
        explicit_type_score = 6 if package.type.lower() in raw_words else 0
        location_score = 5 if package.location.lower() in requested_locations or any(location in searchable_text for location in requested_locations) else 0
        budget_match = budget is None or package.price <= budget
        budget_score = 2 if budget is not None and budget_match else 0
        affordability_score = max(0, 20000 - package.price) // 2000 if "budget" in words or budget is not None else 0

        if requested_locations and location_score == 0:
            continue

        score = exact_keyword_score + keyword_score + type_score + explicit_type_score + location_score + budget_score + affordability_score
        has_strong_signal = exact_keyword_score > 0 or explicit_type_score > 0 or location_score > 0
        is_budget_only_query = budget is not None and not raw_words

        if budget_match and (has_strong_signal or is_budget_only_query):
            scored.append((score, package.price, package))

    scored.sort(key=lambda item: (-item[0], item[1]))
    fallback = not scored
    selected = [package for _, _, package in scored[:3]]

    return [package_to_schema(package) for package in selected], fallback


async def build_ai_reply(message: str, recommendations: list[PackageOut], fallback: bool) -> str:
    if fallback:
        local_reply = "I could not find a strong package match. Tell me a destination, type, or budget and I will filter again."
    elif has_booking_intent(message):
        local_reply = f"I found {recommendations[0].title}. Use the booking option below to start the order."
    else:
        local_reply = "Here are only the packages that strongly match your request."

    if not settings.openai_api_key or not recommendations:
        return local_reply

    payload = {
        "model": settings.openai_model,
        "temperature": 0.4,
        "max_tokens": 80,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a friendly Bangladesh travel recommendation assistant. "
                    "Write one short helpful reply under 35 words in plain text only. "
                    "Do not use markdown, links, images, or bullet points. "
                    "Do not invent packages, prices, discounts, or policies. "
                    "Only mention the packages provided in the JSON."
                ),
            },
            {
                "role": "user",
                "content": json.dumps(
                    {
                        "traveler_message": message,
                        "fallback": fallback,
                        "recommendations": [package.model_dump() for package in recommendations],
                    }
                ),
            },
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}", "Content-Type": "application/json"},
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            reply = data["choices"][0]["message"]["content"].strip()
            return reply or local_reply
    except Exception:
        return local_reply


async def create_recommendation_response(db: Session, message: str) -> RecommendationResponse:
    packages = db.query(Package).order_by(Package.id).all()
    recommendations, fallback = recommend_packages(message, packages)
    reply = await build_ai_reply(message, recommendations, fallback)
    return RecommendationResponse(
        reply=reply,
        fallback=fallback,
        booking_intent=has_booking_intent(message),
        recommendations=recommendations,
    )


def build_itinerary(package: PackageOut, days: int) -> list[TripPlanDay]:
    templates = {
        "Beach": [
            ("Arrival and sunset", ["Hotel check-in", "Beach walk", "Seafood dinner"]),
            ("Beach experience", ["Morning beach time", "Local sightseeing", "Sunset photography"]),
            ("Relax and return", ["Slow breakfast", "Souvenir shopping", "Return transfer"]),
        ],
        "Nature": [
            ("Green arrival", ["Arrival and hotel check-in", "Tea garden visit", "Local dinner"]),
            ("Nature exploration", ["Viewpoint visit", "Tea estate walk", "Relaxed evening"]),
            ("Local culture and return", ["Market visit", "Short nature walk", "Return transfer"]),
        ],
        "Adventure": [
            ("Scenic road trip", ["Pickup and hill route transfer", "Valley viewpoint", "Camp-style evening"]),
            ("Adventure day", ["Sunrise viewpoint", "Light hiking", "Local village experience"]),
            ("Cloud morning and return", ["Morning photography", "Breakfast with views", "Return transfer"]),
        ],
        "Hill": [
            ("Hill arrival", ["Transfer to hill area", "Viewpoint visit", "Local dinner"]),
            ("Waterfall and trekking", ["Light trekking", "Waterfall visit", "Cultural stop"]),
            ("Relaxed return", ["Morning viewpoint", "Shopping stop", "Return transfer"]),
        ],
        "Wildlife": [
            ("Forest cruise begins", ["Board forest vessel", "River cruise", "Night stay near mangroves"]),
            ("Wildlife watch", ["Early wildlife spotting", "Canal cruise", "Forest trail with guide"]),
            ("Mangrove exploration", ["Bird watching", "River photography", "Local forest briefing"]),
            ("Return journey", ["Breakfast on vessel", "Final river cruise", "Transfer back"]),
        ],
    }
    base = templates.get(package.type, templates["Nature"])
    plan: list[TripPlanDay] = []

    for index in range(days):
        title, activities = base[index] if index < len(base) else (f"Flexible {package.type.lower()} day", [
            f"Explore more of {package.location}",
            "Adjust activities based on weather",
            "Free time and local food experience",
        ])
        plan.append(TripPlanDay(day=index + 1, title=title, activities=activities))
    return plan


async def create_trip_plan_response(db: Session, prompt: str) -> TripPlanResponse:
    packages = db.query(Package).order_by(Package.id).all()
    recommendations, fallback = recommend_packages(prompt, packages)
    selected_package = recommendations[0] if recommendations else None

    if selected_package is None:
        return TripPlanResponse(
            reply="I could not build a trip plan because no package strongly matched. Mention a destination, type, or budget.",
            package=None,
            estimated_total=0,
            travelers=extract_travelers(prompt),
            days=[],
            booking_url=None,
        )

    travelers = extract_travelers(prompt)
    days = extract_days(prompt, selected_package.duration)
    itinerary = build_itinerary(selected_package, days)
    estimated_total = selected_package.price * travelers
    booking_url = f"/booking?destination={selected_package.title.replace(' ', '%20')}"

    return TripPlanResponse(
        reply=(
            f"Built a {days}-day plan for {selected_package.title} "
            f"for {travelers} traveler{'s' if travelers > 1 else ''}."
        ),
        package=selected_package,
        estimated_total=estimated_total,
        travelers=travelers,
        days=itinerary,
        booking_url=booking_url,
    )
