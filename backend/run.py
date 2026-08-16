"""Entry point for running the Spooky Onion CV server.

Configuration via environment variables:
    ENV   — "development" (default) or "production"
    HOST  — bind address (default "0.0.0.0")
    PORT  — bind port (default 8000)

Auto-reload is enabled only in development.
"""

import os

import uvicorn

ENV = os.getenv("ENV", "development")
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))
RELOAD = ENV != "production"

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=HOST,
        port=PORT,
        reload=RELOAD,
    )