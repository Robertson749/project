# Land Registry Management System

A full-stack React + Flask application for managing **citizens**, **land cases**, and **land officers** with JWT authentication.

## Requirements Coverage

### Frontend (React)
- Functional components with `useState` and `useEffect`
- React Router with **protected routes**
- `fetch` API client in `services/api.js`
- Auth context for state management
- Responsive UI

**Pages:**
| Page | Route | Protected |
|------|-------|-----------|
| Home | `/` | No |
| Login / Register | `/auth` | No |
| Dashboard | `/dashboard` | Yes |
| Citizen Management | `/citizens` | Yes |
| Land Cases Management | `/land-cases` | Yes |

### Backend (Flask)
- Flask + Flask-SQLAlchemy + Marshmallow serializers
- REST API with full CRUD
- SQLite (default) or PostgreSQL via `DATABASE_URL`
- Environment variables for secrets

**Entities:** Users, Citizens, Land Cases, Land Officers

### Authentication
- JWT: register, login, logout
- Protected write endpoints require valid token

### Database Relationships
| Type | Relationship |
|------|--------------|
| **One-to-Many** | One Citizen → many Land Cases |
| **Many-to-Many** | Land Officers ↔ Land Cases (assignments) |

### System Features
- Register / view / update / delete citizens (deleting removes related land cases)
- Create land cases with **automatic case date & time**
- View all land cases, filter by citizen, search by location
- Filter **open** or **resolved** cases
- Update / delete land cases
- Assign multiple officers to a case

## Project Structure

```
PROJECT/
├── backend/
│   ├── app/
│   │   ├── config.py
│   │   ├── models/
│   │   ├── routes/
│   │   └── serializers.py
│   ├── seed.py
│   ├── requirements.txt
│   └── run.py
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        ├── context/
        └── services/
```

## Setup

### Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python seed.py
python run.py
```

API: `http://localhost:5000`

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173`

## Demo Login

After `python seed.py`:

- **Email:** `admin@landregistry.gov`
- **Password:** `password123`

## API Endpoints

### Public
| Method | Endpoint |
|--------|----------|
| GET | `/api/citizens` |
| GET | `/api/citizens/:id` |
| GET | `/api/land-cases` (filters: `status`, `location`, `citizen_id`) |
| GET | `/api/land-cases/citizen/:id` |
| GET | `/api/land-officers` |
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |

### Protected (JWT)
| Method | Endpoint |
|--------|----------|
| POST | `/api/auth/logout` |
| GET | `/api/auth/me` |
| POST/PATCH/DELETE | `/api/citizens` |
| POST/PATCH/DELETE | `/api/land-cases` |
| POST/DELETE | `/api/land-cases/:id/officers/:officer_id` |
| POST/PATCH/DELETE | `/api/land-officers` |

## Tech Stack

- React 18, React Router 6, Vite
- Flask 3, Flask-JWT-Extended, Flask-SQLAlchemy, Marshmallow
