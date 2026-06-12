# 🌟 Dubai Off-Plan Resale Predictor & ROI Tracker

A production-ready Fintech web application that predicts the resale assignment value, net profits, and optimal transaction timing of off-plan properties in the Dubai real estate market. 

Powered by a high-fidelity **XGBoost machine learning model** trained on 11,000 simulated Dubai Land Department (DLD) transactions, real-time **live internet web search crawlers**, and a clean, light-neutral **React dashboard interface**.

---

## 🚀 Key Features

* **ML-Based Resale Predictions**: Instantly estimates exit value, appreciation percentage, and projected net profit, accounting for RERA rules, developer trust parameters, and holding periods.
* **Live Web Crawler (sentiment analysis)**: Type any project name (e.g. *Binghatti Crest*, *Cavalli Estates*) and click **Fetch Details**. The backend automatically queries the web to pull developer, community, completion year, and sentiment analytics.
* **Dynamic Form Safeguards**: Form validations verify developer and location information, and handle 422 error parsing dynamically to prevent React frontend crashes.
* **Compact Metrics Layout**: Formats large exit values (e.g. `AED 3,600,000` ➔ `AED 3.6M`) to prevent summary metric card text from overflowing or wrapping.
* **Resilient Fallback Engine**: If XGBoost native libraries fail to load on a server environment, the API seamlessly switches to a high-fidelity deterministic pricing model, keeping services 100% online.

---

## 📂 Project Structure

```text
DataAnalytics/
├── backend/                       # FastAPI Python Backend
│   ├── api/
│   │   ├── endpoints.py           # API route handlers (/predict_resale_value, /fetch_project_details, etc.)
│   │   └── project_resolver.py    # Live DDG scraper, developer/community parser, sentiment scorer
│   ├── database/
│   │   ├── connection.py          # SQLAlchemy Session setup
│   │   ├── queries.py             # Database CRUD (comparable sales searches, log saves)
│   │   └── schemas.py             # Pydantic schemas (PropertyInput, PredictionResponse)
│   ├── models/
│   │   ├── resale_predictor_model.pkl # Trained XGBoost pipeline file
│   │   ├── prediction_model.py    # Lazy loading handler & ML inference wrapper
│   │   └── validators.py          # Business logic validation rules (dates, amounts)
│   ├── main.py                    # Entrypoint, sliding-window rate limiter (100 req/hr), and CORS
│   └── requirements.txt           # Python backend dependencies
│
├── frontend/                      # React SPA Frontend (Vite)
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js          # Axios API wrapper configured for backend services
│   │   ├── components/
│   │   │   ├── TopNav.jsx         # Header navigation (cleaned of Search, Notification, Settings)
│   │   │   ├── DashboardHeader.jsx# Greeting block and Add Property drawer button
│   │   │   ├── MetricCard.jsx     # Responsive summary cards with truncate and title tooltips
│   │   │   ├── LineChartCard.jsx  # Recharts portfolio appreciation trend line
│   │   │   ├── DonutChartCard.jsx # Recharts portfolio composition mix donut
│   │   │   ├── StatusBreakdownCard.jsx # Portfolio status breakdown checklist
│   │   │   ├── PropertiesTable.jsx# Saved properties ledger persistent on localStorage
│   │   │   ├── PropertyForm.jsx   # Input drawer with direct search & Fetch Details triggers
│   │   │   └── ResultsDashboard.jsx# Evaluation dashboard (cleaned of PDF exports, agent connects)
│   │   ├── pages/
│   │   │   └── About.jsx          # FAQ and Dubai off-plan resale regulations manual
│   │   ├── App.jsx                # Main container, routing tabs, and compact metric calculations
│   │   ├── index.css              # CSS base, scrollbars, and card animations
│   │   └── main.jsx               # React DOM render entrypoint
│   ├── package.json               # Node modules and scripts configurations
│   ├── tailwind.config.js         # Custom brand colors & spacing setups
│   └── vite.config.js             # Vite configuration (runs on port 3000)
│
├── logs/
│   └── backend_requests.log       # Request timestamps, durational metrics, and 422 logs
│
└── real_estate.db                 # SQLite database loaded with 11k comparable transactions
```

---

## 🛠️ File Directory & Details

### Backend Components

| File | Purpose | Key Details |
| :--- | :--- | :--- |
| [main.py](file:///Users/divyanshgupta/Desktop/DataAnalytics/backend/main.py) | API entry point | Configures uvicorn server, CORS middleware, rate limiters, and logs request details/422 errors. |
| [endpoints.py](file:///Users/divyanshgupta/Desktop/DataAnalytics/backend/api/endpoints.py) | API route endpoints | Routes for prediction queries, web searches, market trends, developer rankings, and health reports. |
| [project_resolver.py](file:///Users/divyanshgupta/Desktop/DataAnalytics/backend/api/project_resolver.py) | Live Web Crawler | Programmatically queries search indexes, matches developers/communities, extracts completion year, and scores sentiment. |
| [prediction_model.py](file:///Users/divyanshgupta/Desktop/DataAnalytics/backend/models/prediction_model.py) | Inference wrapper | Lazily loads the XGBoost pipeline; triggers the resilient fallback engine if loading fails. |
| [validators.py](file:///Users/divyanshgupta/Desktop/DataAnalytics/backend/models/validators.py) | Input validations | Validates that purchase date is before handover, price is in bounds, and capital paid matches RERA rules. |

### Frontend Components

| File | Purpose | Key Details |
| :--- | :--- | :--- |
| [App.jsx](file:///Users/divyanshgupta/Desktop/DataAnalytics/frontend/src/App.jsx) | Root React component | State manager for active tab navigation, tracked properties (via localStorage), and compact metrics calculation. |
| [PropertyForm.jsx](file:///Users/divyanshgupta/Desktop/DataAnalytics/frontend/src/components/PropertyForm.jsx) | Input Form drawer | Plain text input for project name with Fetch Details trigger and client-side validations. |
| [ResultsDashboard.jsx](file:///Users/divyanshgupta/Desktop/DataAnalytics/frontend/src/components/ResultsDashboard.jsx) | Exit evaluation page | Displays predicted value, net profits, timing recommendations, live market sentiments, and comparable sales. |
| [MetricCard.jsx](file:///Users/divyanshgupta/Desktop/DataAnalytics/frontend/src/components/MetricCard.jsx) | Dashboard metric box | Features custom micro-transition hover animations, text truncate properties, and hover tooltips. |
| [TopNav.jsx](file:///Users/divyanshgupta/Desktop/DataAnalytics/frontend/src/components/TopNav.jsx) | Header navigation | Top header menu containing the home logo, navigation tabs, Add Property trigger, and avatar. |

---

## ⚙️ Getting Started & Launching

### Prerequisite: System Pathing
The project utilizes precompiled binaries for Node execution on macOS. Ensure binary configurations are mapped prior to starting:
```bash
export PATH=$PWD/node-bin/bin:$PATH
```

### 1. Launch FastAPI Backend
Install backend requirements and start the API server on port `8000`:
```bash
export PYTHONPATH=.
pip3 install -r backend/requirements.txt
python3 backend/main.py
```
* API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
* Health Check: [http://localhost:8000/health](http://localhost:8000/health)

### 2. Launch React Frontend
Navigate to the frontend directory and start the Vite dev server on port `3000`:
```bash
cd frontend
npm install
npm run dev
```
* Dashboard Web App: [http://localhost:3000/](https://dubai-offplan-resale-predictor.vercel.app)

### 3. Production Build
Compile optimized static production bundles to the `dist` directory:
```bash
cd frontend
npm run build
```
