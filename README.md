# AI Travel Package Recommendation Website

Professional full-stack interview demo with a separate frontend and backend.

## Structure

```text
job_purpose/
  frontend/
    app/            Next.js App Router pages/layout
    components/     Reusable React UI components
    data/           Local fallback package data
    lib/api.ts      Axios API client

  backend/
    app/
      main.py       FastAPI app entrypoint
      routes.py     API router registration
      controllers/  Route handlers
      services/     Business logic
      models/       SQLAlchemy database models
      schemas/      Pydantic request/response validation
      db/           Database engine/session setup
      core/         Settings and environment config
      seeders/      SQLite seed data
    requirements.txt
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:3000`. If that port is busy, Next.js may choose `3001`.

Important pages:

- `/` - home page with search, filters, featured packages, and AI assistant section
- `/packages/1` - individual package details page
- `/booking` - dedicated booking inquiry page
- `/booking?destination=Cox%27s%20Bazar%20Beach%20Tour` - booking page with destination prefilled
- `/checkout` - demo checkout page for selected payment option
- `/dashboard` - simple user dashboard showing booking inquiries

The floating AI chat button appears on every frontend page. The home package section also has an `AI Recommend Packages` button that ranks cards by destination, type, keywords, and budget.

## Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Runs at `http://localhost:8000`.

Swagger API docs:

- `http://localhost:8000/docs`

Core endpoints:

- `GET /api/health`
- `GET /api/packages`
- `GET /api/packages/{package_id}`
- `POST /api/recommendations`
- `GET /api/bookings`
- `POST /api/bookings`

## Environment

Backend `.env` can contain:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
```

Frontend may optionally use:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

The recommendation endpoint still works without OpenAI by using local matching logic.
# AI_Travel_Planner
