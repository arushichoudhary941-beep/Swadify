 🍽 Swadify
A location based food recommendation system


A location-based food recommendation web application designed for hostel students and bachelors that helps them discover, plan, and track healthy, budget-friendly meals.

**Team:** Arushi, Palak & Smriti

## 1. Problem Statement

Students living in hostels and bachelors face several everyday food-related challenges:

- Mess food is often not nutritionally balanced, and its quality can be inconsistent.
- Students are often unsure about what they should eat according to their health and fitness goals.
- When they want to eat outside, they struggle to find good-quality and affordable food options nearby.
- When they go outside to eat, they struggle to decide: "What should I eat right now?"
- There is no proper system to track how much money they spend on food.

## 2. Proposed Solution

A single application that provides all the following features:

| Feature | Description |
|---|---|
| 🔍 Food Discovery | Discover nearby mess alternatives, cafes, food courts, and tiffin services. |
| 🧑‍🍳 Smart Recipe Suggestions | Get easy-to-prepare, hostel/PG-friendly recipes based on available ingredients. |
| 🥗 Nutrition Tracking | Track daily calorie, protein, carbohydrate, and fat intake. |
| 💰 Budget Management | Set daily or weekly food budgets and monitor expenses. |
| 📍 Location-Based Recommendations | Discover the best food options around your current location, default 500m. |
| 🎯 Goal-Based Personalization | Get food suggestions based on fitness goals such as weight loss, muscle gain, or weight maintenance. |
| 🧾 Expense Tracking | Record food expenses and view spending reports. |

## 3. Project Roadmap (Simple → Advanced)

### 🟢 Phase 1 – MVP (Basic Features)

**Goal:** Develop a working application where users can manually enter their data.

- User sign-up and login
- Basic profile (name, height, weight, health goal, and daily budget)
- Expense tracker: Add, edit, and delete food expenses with categories (mess, outside food, groceries)
- Meal log: Manually record daily food consumption
- Basic daily and weekly expense summaries

### 🟡 Phase 2 – Core Features

**Goal:** Make the application more useful for everyday users.

- Nutrition tracking (automatically fetch calories and macronutrients from a food database)
- Budget alerts (e.g., "You have used 80% of today's budget")
- Food discovery: Display nearby places with price ranges, ratings, and vegetarian/non-vegetarian filters
- Recipe library with filters based on preparation time, budget, and available ingredients
- Charts and visualizations for food expenses and nutritional intake

### 🟠 Phase 3 – Smart Features

**Goal:** Introduce personalization and location-based services.

- Location-based recommendations using maps and nearby search
- Goal-based meal suggestions (weight loss, muscle gain, or weight maintenance)
- Recipe recommendations based on ingredients available in the user's room

### 🔴 Phase 4 – Advanced Features (GenAI & Beyond)

**Goal:** Introduce an intelligent food and nutrition assistant.

- AI-powered diet assistant (chat-based): "What can I eat today for ₹100 that is high in protein?"
- Food recognition through images with estimated calorie information
- Weekly personalized meal and budget planning

## 4. Technology Stack (Can Be Updated Based on Final Decisions)

| Layer | Technology |
|---|---|
| Web Application (Frontend) | React (Vite) |
| Backend | FastAPI (Python) |
| Database | PostgreSQL / Firebase (for a quicker start) |
| Authentication | JWT / Firebase Authentication |
| Maps | Google Maps API / OpenStreetMap |
| Location | Browser Geolocation API |
| AI (Phase 4) | LLM API for the AI-powered diet assistant |

## 5. Project Structure

The app has three dashboards: **Home** (location-based food discovery), **Expenses**, and **Nutrition**. Only one is shown at a time, and the user switches between them from **Settings**. Profile and Login/Logout also live inside Settings.

```
swadify/
├── frontend/ # Browser app (React + Vite)
│ ├── public/
│ ├── src/
│ │ ├── pages/
│ │ │ ├── Home.jsx # Dashboard 1: question + map + nearby results
│ │ │ ├── Expenses.jsx # Dashboard 2: expense tracker
│ │ │ ├── Nutrition.jsx # Dashboard 3: nutrition tracker
│ │ │ └── Settings.jsx # Choose dashboard, Profile, Login/Logout
│ │ ├── components/
│ │ │ ├── home/
│ │ │ │ ├── QuestionForm.jsx # What to eat? Budget? Goal?
│ │ │ │ ├── MapView.jsx # Map with nearby places
│ │ │ │ ├── PlaceList.jsx # Results list below the map
│ │ │ │ ├── PlaceCard.jsx # One food place
│ │ │ │ ├── PlaceModal.jsx # Popup with place details
│ │ │ │ └── FilterBar.jsx # Radius, budget, veg/non-veg
│ │ │ ├── expenses/
│ │ │ │ ├── ExpenseForm.jsx # Add an expense
│ │ │ │ ├── ExpenseList.jsx
│ │ │ │ └── SpendingChart.jsx
│ │ │ ├── nutrition/
│ │ │ │ ├── MealForm.jsx # Log a meal
│ │ │ │ ├── MealList.jsx
│ │ │ │ └── MacroChart.jsx
│ │ │ ├── settings/
│ │ │ │ ├── DashboardPicker.jsx # Pick Home / Expenses / Nutrition
│ │ │ │ ├── ProfileSection.jsx # Goal, budget, radius
│ │ │ │ └── AuthButton.jsx # Login / Logout
│ │ │ ├── Navbar.jsx # Logo + Settings icon only
│ │ │ └── common/ # Button, Loader, Modal, etc.
│ │ ├── hooks/
│ │ │ └── useGeolocation.js # Gets user location from the browser
│ │ ├── services/
│ │ │ └── api.js # Calls to the backend
│ │ ├── context/
│ │ │ ├── AuthContext.jsx
│ │ │ ├── LocationContext.jsx
│ │ │ └── DashboardContext.jsx # Remembers which dashboard is selected
│ │ ├── utils/
│ │ ├── App.jsx # Shows the selected dashboard
│ │ └── main.jsx
│ ├── index.html
│ └── package.json
│
├── backend/ # FastAPI
│ ├── app/
│ │ ├── main.py
│ │ ├── routers/
│ │ │ ├── auth.py
│ │ │ ├── places.py # /places/nearby?lat=&lng=&radius=
│ │ │ ├── recommendations.py # Ranking by budget + goal + distance
│ │ │ ├── expenses.py
│ │ │ ├── meals.py
│ │ │ └── profile.py # Save goal, budget, radius
│ │ ├── services/
│ │ │ ├── places_service.py # Google Places / OpenStreetMap
│ │ │ └── ranking_service.py # Recommendation logic
│ │ ├── models/
│ │ ├── schemas/
│ │ └── core/ # Config, security
│ └── requirements.txt
│
├── docs/
├── .gitignore
└── README.md
```

## 6. Getting Started

### Clone the Repository

```bash
git clone <repo-url>
cd <repo-name>
```

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

## 7. Contributors

- Arushi
- Palak
- Smriti
