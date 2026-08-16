from fastapi import APIRouter

from .routes import cv_routes

api_router = APIRouter()
api_router.include_router(cv_routes.router)
