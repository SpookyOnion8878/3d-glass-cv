"""Project root entry point.

Re-exports the FastAPI app from the backend package so Vercel's FastAPI
detection finds `app` at a supported default location (project root).
"""

from backend.app.main import app

__all__ = ["app"]
