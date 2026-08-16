# Spooky Onion — 3D Interactive CV

An immersive 3D portfolio website for **Spooky Onion**, featuring a floating card interface powered by Three.js and a FastAPI backend serving CV data via REST API.

![Theme](https://img.shields.io/badge/theme-dark%20atmospheric-9b59b6)
![Python](https://img.shields.io/badge/python-3.11+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-green)
![Three.js](https://img.shields.io/badge/Three.js-r170-orange)

## Features

- **Interactive 3D Scene** — Six floating CV section cards orbit a central wireframe core, with particle effects and atmospheric fog
- **REST API** — FastAPI backend with typed, validated Pydantic models serving profile, skills, experience, education, projects, and contact data
- **Slide-out Content Panel** — Click any 3D card or nav link to view detailed section content (keyboard accessible, focus-managed dialog)
- **Dark Atmospheric UI** — Purple/red accent theme with glassmorphism panels and smooth animations (respects `prefers-reduced-motion`)
- **Responsive Design** — Mobile-friendly navigation, full-width panels, and scaled-down 3D quality on smaller screens
- **Clean Architecture** — Separated routes, models, services, and frontend modules

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Python 3.11+, FastAPI, Pydantic     |
| Frontend | HTML5, CSS3, JavaScript (ES Modules)|
| 3D       | Three.js r170 (via CDN import map)  |
| Server   | Uvicorn (ASGI)                      |
| Tests    | Pytest + FastAPI TestClient         |

## Project Structure

```
3d-glass-cv/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       └── cv_routes.py      # REST endpoints
│   │   ├── models/
│   │   │   └── cv_models.py          # Pydantic schemas (validated)
│   │   ├── services/
│   │   │   └── cv_service.py         # CV data (cached, read-only)
│   │   ├── config.py                 # App configuration (env-aware)
│   │   └── main.py                   # FastAPI app + static serving
│   ├── tests/
│   │   └── test_cv_api.py            # API tests
│   └── run.py                        # Server entry point
├── frontend/
│   ├── css/
│   │   └── styles.css                # Dark theme styles
│   ├── js/
│   │   ├── api.js                    # API client (timeout + abort)
│   │   ├── app.js                    # Main app logic
│   │   ├── panels.js                 # Section renderers
│   │   └── scene3d.js                # Three.js 3D scene
│   └── index.html                    # Main page
├── requirements.txt                  # Runtime dependencies
├── requirements-dev.txt              # Test dependencies
├── Dockerfile
└── README.md
```

## Installation

### Prerequisites

- Python 3.11 or higher
- pip

### Setup

```bash
# Navigate to project directory
cd D:\Projects\3d-glass-cv

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## Running the Application

The backend serves both the API and the frontend static files on a single port.

```bash
# From the backend directory
cd backend
python run.py
```

Or using uvicorn directly:

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Open your browser to **http://localhost:8000**

### Environment Variables

| Variable         | Default       | Description                                            |
|------------------|---------------|--------------------------------------------------------|
| `ENV`            | `development` | `production` disables auto-reload                      |
| `HOST`           | `0.0.0.0`     | Bind address                                           |
| `PORT`           | `8000`        | Bind port                                              |
| `ALLOWED_ORIGINS`| *(empty)*     | Comma-separated origins when frontend is hosted separately |

CORS is disabled by default (frontend and API share one origin). Set `ALLOWED_ORIGINS` only if you serve the frontend from another origin.

### API Endpoints

| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| GET    | `/api/cv`          | Full CV in one request   |
| GET    | `/api/profile`     | Profile & bio            |
| GET    | `/api/skills`      | Skills by category       |
| GET    | `/api/experience`  | Work experience          |
| GET    | `/api/education`   | Education history        |
| GET    | `/api/projects`    | Portfolio projects       |
| GET    | `/api/contact`     | Contact information      |
| GET    | `/health`          | Health check             |
| GET    | `/docs`            | Swagger UI (auto-generated) |

### Example Response

```bash
curl http://localhost:8000/api/cv
```

```json
{
  "profile": {
    "name": "Spooky Onion",
    "title": "Senior Full-Stack Developer & Creative Technologist",
    "years_experience": 8,
    "contact": { "email": "spooky.onion@darkweb.dev" }
  },
  "skills": [
    { "category": "Languages", "skills": [{ "name": "Python", "level": 95 }] }
  ],
  "experience": [
    { "id": "exp-1", "title": "Lead Creative Developer", "company": "Phantom Labs" }
  ],
  "education": [],
  "projects": [],
  "contact": { "email": "spooky.onion@darkweb.dev" }
}
```

## Usage

1. **Explore the 3D scene** — Drag to rotate, scroll to zoom
2. **Click a floating card** — Opens the corresponding CV section in the side panel
3. **Use the navigation bar** — Jump directly to any section
4. **Press Escape** — Close the content panel and return focus to where you were

## Testing

```bash
pip install -r requirements-dev.txt
pytest backend/tests
```

## Docker

```bash
docker build -t 3d-glass-cv .
docker run -p 8000:8000 3d-glass-cv
```

## Development

- API docs available at http://localhost:8000/docs (Swagger UI)
- Alternative docs at http://localhost:8000/redoc
- Backend auto-reloads on file changes when `ENV=development` (default)

## License

MIT — Feel free to peel the layers and make it your own.
