# 🌿 EcoTrace — Carbon Footprint Logger

A full-stack web platform that allows users to track daily activities contributing to carbon emissions, view summaries, and receive personalised tips to reduce their environmental impact.

## Features

- **Activity Logging** — Select from 17 preset activities or create custom entries across 5 categories (Transport, Food, Energy, Shopping, Waste)
- **Running Totals** — Live CO₂ calculations with session and weekly running totals
- **Visual Dashboard** — Bar and doughnut charts powered by Chart.js
- **Category Filtering** — Filter activities and history by category
- **User Accounts** — JWT-based auth with bcrypt password hashing via Express + MongoDB
- **Streak Tracking** — Daily logging streaks to encourage consistency
- **Community Comparison** — Compare your weekly footprint to the community average
- **Insight Engine** — Personalised reduction tips based on your highest-emission categories
- **Weekly Goals** — Set and track custom weekly CO₂ reduction targets
- **Offline Support** — Falls back to localStorage when the API is unavailable

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla JS, HTML5, CSS3, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/footprint-logger.git
cd footprint-logger

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start the server
npm run dev
```

Visit `http://localhost:5000` in your browser.

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | localhost/footprint_logger |
| `JWT_SECRET` | JWT signing secret | (set a strong secret) |
| `JWT_EXPIRES_IN` | Token expiry | 7d |

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in and receive JWT |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/goal` | Update weekly CO₂ goal |

### Activities
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/activities` | List user activities (filterable) |
| POST | `/api/activities` | Log a new activity |
| DELETE | `/api/activities/:id` | Delete an activity |
| GET | `/api/activities/summary` | Weekly/monthly/all-time summary + community avg |

## Project Structure

```
footprint-logger/
├── config/
│   └── db.js              # MongoDB connection
├── middleware/
│   └── auth.js            # JWT protect middleware
├── models/
│   ├── User.js            # User schema + password hashing
│   └── Activity.js        # Activity schema + indexes
├── routes/
│   ├── auth.js            # Auth endpoints
│   └── activities.js      # Activity CRUD + aggregation
├── public/
│   └── index.html         # Complete SPA frontend
├── server.js              # Express app entry point
├── package.json
└── .env.example
```

## CO₂ Emission Reference Values

All preset values are sourced from publicly available lifecycle assessment data:

| Activity | CO₂ (kg) |
|----------|----------|
| Car (petrol, 10km) | 2.3 |
| Bus ride | 0.89 |
| Flight (1 hour) | 90 |
| Beef meal | 6.6 |
| Vegan meal | 0.5 |
| Electricity (1 kWh) | 0.5 |
| New clothing item | 10 |
| General waste (1 bag) | 3.5 |

## License

MIT
