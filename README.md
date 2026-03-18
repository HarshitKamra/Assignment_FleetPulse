# Student Search (React + Node/Express)

Single-page React app with a search bar that lazy-loads results from a REST API.

## Features

- **Lazy loading**: API search only triggers after **3+ characters**
- **Dropdown**: shows up to **5** matching students
- **Case-insensitive** search
- **Selection**: clicking a student shows **Name / Class / Roll Number**
- **Performance**: debounced requests + request cancellation

## Project structure

- `backend/` Node + Express API (reads JSON file on each request)
- `frontend/` React (Vite) SPA
- Dataset: `backend/data/student_data.json`

## Run locally (PowerShell)

### 1) Start backend

```powershell
cd backend
npm install
npm run dev
```

Backend runs at `http://localhost:4000`.

### 2) Start frontend

Open a new terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API

- `GET /api/students/search?q=...`
  - Returns empty list if `q` has fewer than 3 characters
  - Returns up to 5 matches by `name` (case-insensitive substring)

## Optional: configure API base URL

By default the frontend calls `http://localhost:4000`. To change it, create `frontend/.env`:

```bash
VITE_API_BASE=http://localhost:4000
```

