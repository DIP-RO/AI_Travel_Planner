import json

from sqlalchemy.orm import Session

from app.models.package import Package

PACKAGE_SEED = [
    {
        "id": 1,
        "title": "Cox's Bazar Beach Tour",
        "location": "Cox's Bazar",
        "price": 8500,
        "duration": "3 days / 2 nights",
        "type": "Beach",
        "tags": ["beach", "sea", "relax", "family"],
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
        "description": "Relax beside the world's longest sea beach with sunset views, seafood, and easy hotel transfers.",
    },
    {
        "id": 2,
        "title": "Saint Martin Island Tour",
        "location": "Saint Martin",
        "price": 12000,
        "duration": "4 days / 3 nights",
        "type": "Beach",
        "tags": ["island", "beach", "coral", "honeymoon"],
        "image": "https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=1200&q=80",
        "description": "Enjoy a quiet island escape with blue water, coral views, beach walks, and fresh seafood.",
    },
    {
        "id": 3,
        "title": "Sylhet Tea Garden Tour",
        "location": "Sylhet",
        "price": 7000,
        "duration": "2 days / 1 night",
        "type": "Nature",
        "tags": ["tea garden", "nature", "green", "relax"],
        "image": "https://images.unsplash.com/photo-1565118531796-763e5082d113?auto=format&fit=crop&w=1200&q=80",
        "description": "Walk through green tea estates, visit local viewpoints, and enjoy a calm nature-focused trip.",
    },
    {
        "id": 4,
        "title": "Sajek Valley Adventure",
        "location": "Rangamati",
        "price": 9500,
        "duration": "3 days / 2 nights",
        "type": "Adventure",
        "tags": ["adventure", "valley", "clouds", "hiking"],
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
        "description": "Travel through scenic hill roads, catch cloud-filled mornings, and explore the valley viewpoints.",
    },
    {
        "id": 5,
        "title": "Bandarban Hill Tour",
        "location": "Bandarban",
        "price": 10500,
        "duration": "4 days / 3 nights",
        "type": "Hill",
        "tags": ["hill", "trekking", "waterfall", "adventure"],
        "image": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        "description": "Discover hill viewpoints, waterfalls, local culture, and light trekking routes in Bandarban.",
    },
    {
        "id": 6,
        "title": "Sundarbans Forest Expedition",
        "location": "Sundarbans",
        "price": 15000,
        "duration": "5 days / 4 nights",
        "type": "Wildlife",
        "tags": ["forest", "wildlife", "river", "nature"],
        "image": "https://images.unsplash.com/photo-1473773508845-188df298d2d1?auto=format&fit=crop&w=1200&q=80",
        "description": "Cruise through mangrove rivers, spot wildlife, and experience the calm beauty of the Sundarbans.",
    },
]


def seed_packages(db: Session) -> None:
    if db.query(Package).count() > 0:
        return

    for item in PACKAGE_SEED:
        db.add(Package(**{**item, "tags": json.dumps(item["tags"])}))

    db.commit()
