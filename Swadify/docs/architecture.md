# Swadify Architecture Notes

- **Frontend**: React + Vite SPA with a single active dashboard (`Home`, `Expenses`, or `Nutrition`) switched from `Settings`.
- **Backend**: FastAPI + SQLAlchemy (SQLite default, configurable via `DATABASE_URL`).
- **Location & Places**: Browser Geolocation API + OpenStreetMap Overpass API with curated hostel/student-friendly fallback data so discovery always works reliably.
- **Ranking**: Scores nearby places and hostel-friendly dishes based on distance, budget fit, dietary preference, and fitness goal.
