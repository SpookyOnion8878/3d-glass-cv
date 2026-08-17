"""Application configuration."""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

API_PREFIX = "/api"
APP_TITLE = "Evidence-Backed Portfolio API"
APP_VERSION = "1.0.1"
APP_DESCRIPTION = "Interactive portfolio API backed by implemented local projects"

ENVIRONMENT = os.getenv("ENV", "development")

# Origins allowed for cross-origin requests. Empty by default since the
# frontend is served from the same origin. Set ALLOWED_ORIGINS to a
# comma-separated list (e.g. "https://portfolio.example.com") when the frontend
# is hosted separately.
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
