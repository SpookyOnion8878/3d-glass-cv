from fastapi import APIRouter

from ...models.cv_models import (
    CVData,
    ContactInfo,
    Education,
    Experience,
    Profile,
    Project,
    SkillCategory,
)
from ...services.cv_service import CVService

router = APIRouter(tags=["CV"])


@router.get("/cv", response_model=CVData)
def get_cv() -> CVData:
    """Full CV payload in a single request."""
    return CVService.get_cv()


@router.get("/profile", response_model=Profile)
def get_profile() -> Profile:
    return CVService.get_profile()


@router.get("/skills", response_model=list[SkillCategory])
def get_skills() -> list[SkillCategory]:
    return CVService.get_skills()


@router.get("/experience", response_model=list[Experience])
def get_experience() -> list[Experience]:
    return CVService.get_experience()


@router.get("/education", response_model=list[Education])
def get_education() -> list[Education]:
    return CVService.get_education()


@router.get("/projects", response_model=list[Project])
def get_projects() -> list[Project]:
    return CVService.get_projects()


@router.get("/contact", response_model=ContactInfo)
def get_contact() -> ContactInfo:
    return CVService.get_contact()
