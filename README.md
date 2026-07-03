# MediBook AI 🩺
> **Smart Healthcare Appointment & Hospital Management Platform**

![MediBook AI Landing Page](assets/medibook_landing_page.png)

![MediBook AI Dashboard](assets/medibook_dashboard.png)

MediBook AI is a premium, enterprise-grade healthcare SaaS platform designed for clinical networks, doctors, and patients. It streamlines appointment scheduling, digital prescriptions, lab results storage (EMR), payments logs, and implements clinical assistant features powered by the Google Gemini API.

---

## 🏗️ Folder Structure

The project is structured as a TypeScript monorepo using npm workspaces:

```
medibook-ai/
├── backend/                  # Express API Service
│   ├── src/
│   │   ├── config/           # DB & Gemini configs
│   │   ├── controllers/      # Route controllers (auth, booking, AI)
│   │   ├── middleware/       # Auth (JWT, RBAC) & Error handlers
│   │   ├── models/           # MongoDB / Mongoose Schemas & Mock fallbacks
│   │   ├── routes/           # Router bindings
│   │   ├── services/         # In-Memory Mock Database
│   │   └── app.ts & index.ts # Express app setup & server entry
│   ├── package.json
│   └── tsconfig.json
├── frontend/                 # React Web App
│   ├── src/
│   │   ├── components/       # Layouts, Sidebar, Header
│   │   ├── context/          # Auth & Theme providers
│   │   ├── pages/            # Landing page, Dashboards, Booking panels
│   │   ├── App.tsx & main.tsx# React Router setup & bootstraps
│   │   └── index.css         # Styling system & custom scrolls
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── docker-compose.yml        # Multi-container orchestration
└── README.md                 # Project handbook
```

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)
- Optional: [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)

---

### Method 1: Local Development (Offline/Fallback Mode Enabled)

One of the key architectural features of MediBook AI is its **Resilience Fallback Mode**. If no MongoDB connection is configured, the backend automatically spins up an in-memory/JSON mock database pre-populated with clinical listings, enabling immediate testing.

1. **Clone and Navigate**:
   ```bash
   cd C:\Users\nigam\.gemini\antigravity\scratch\medibook-ai
   ```

2. **Install Dependencies**:
   From the root workspace folder, run:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   Navigate to the `backend/` directory, copy `.env.example` to `.env`, and modify variables:
   ```bash
   cd backend
   cp .env.example .env
   ```
   *Note: If you have a Gemini API key from Google AI Studio, add it to `GEMINI_API_KEY` to test actual clinical analysis.*

4. **Launch Server and App**:
   From the root folder, start both backend and frontend concurrently:
   ```bash
   npm run dev
   ```
   - **Frontend**: http://localhost:3000
   - **Backend**: http://localhost:5000/health

---

### Method 2: Docker Container Orchestration

Orchestrate the entire platform (Vite, Express, MongoDB) using Docker Compose:

1. **Build and Run**:
   From the root directory, execute:
   ```bash
   docker compose up --build
   ```

2. **Endpoints**:
   - **React Application**: http://localhost:3000
   - **Express Server**: http://localhost:5000
   - **MongoDB DB**: `mongodb://localhost:27017`

---

## ⚙️ Environment Variables (`backend/.env`)

- `PORT` (Default: `5000`): Port for the Express server.
- `MONGODB_URI`: Connection string for MongoDB. Omit to run in **In-Memory Fallback Mode**.
- `JWT_SECRET`: Secret key for signing authorization tokens.
- `GEMINI_API_KEY`: API key for Google Gemini AI. Omit to run in **AI Simulation Mode**.

---

## 📡 API Documentation Reference

All endpoints are prefixed with `/api`. Protected routes require a header `Authorization: Bearer <JWT_TOKEN>`.

### Authentication & Profile (`/api/auth`)
- `POST /register`: Registers patients or doctors.
- `POST /login`: Logs in users. Returns JWT.
- `GET /profile` *(Auth)*: Returns profile stats and details based on role.
- `POST /mfa` *(Auth)*: Toggles two-factor authentication.

### Appointments (`/api/appointments`)
- `POST /` *(Auth - Patient)*: Requests booking a slot with a doctor. Check overlaps.
- `GET /` *(Auth)*: Lists appointments. Patient filters by user id; Doctor filters by schedule.
- `GET /availability`: Checks taken slots for a doctor on a specific date.
- `PUT /:id/status` *(Auth)*: Updates appointment status (`completed`, `cancelled`).

### EMR Medical Reports (`/api/reports`)
- `GET /` *(Auth)*: Lists patient reports.
- `POST /` *(Auth - Patient)*: Uploads report details.
- `POST /:id/summary` *(Auth)*: Triggers Gemini to analyze values and return summaries.

### Digital Prescriptions (`/api/prescriptions`)
- `GET /` *(Auth)*: Lists digital prescriptions.
- `POST /` *(Auth - Doctor)*: Creates a prescription with medication regimens.
- `POST /api/ai/explain-prescription/:id` *(Auth)*: Explains dosage routines and checks allergy safety.

### Secure Billing & Stripe (`/api/billing`)
- `GET /` *(Auth)*: Lists transaction invoices.
- `POST /:id/pay` *(Auth)*: Simulates payment payouts. Confirms appointment schedules.
- `POST /:id/refund` *(Auth - Admin)*: Issues payments refund.

### AI Assistant (`/api/ai`)
- `POST /symptom-checker`: Analyzes symptoms lists and returns risk assessments and specialties recommendations.
- `POST /chatbot`: Chat with our empathetic virtual health bot.

---

## 🧪 Testing Credentials (Pre-seeded)

Use these credentials to test the application instantly:

| Role | Username | Password | Details |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@medibook.com` | `password123` | Jane Doe (Allergies: Penicillin, Peanuts) |
| **Doctor** | `doctor@medibook.com` | `password123` | Dr. Sarah Jenkins (Cardiology Specialist) |
| **Staff** | `hospital@medibook.com` | `password123` | City General Hospital Staff |
| **Admin** | `admin@medibook.com` | `password123` | System Administrator |

---

## 🚀 Deployment Guide

### Frontend (Vercel / Netlify)
1. Add environmental settings or proxy mappings.
2. Build command: `npm run build --workspace=frontend`.
3. Output directory: `frontend/dist`.

### Backend (Railway / Render / Heroku)
1. Provision a MongoDB database instance.
2. Setup environment keys (`MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`).
3. Root folder: `backend/`.
4. Deploy command: `npm install && npm run build && npm start`.
