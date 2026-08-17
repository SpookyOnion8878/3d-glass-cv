"""Pydantic models for CV data."""

from pydantic import BaseModel, EmailStr, Field, HttpUrl

MONTH_PATTERN = r"^\d{4}(?:-\d{2})?$"


class ContactInfo(BaseModel):
    """Personal details that must be confirmed before the portfolio is published."""

    email: EmailStr | None = None
    phone: str | None = Field(default=None, pattern=r"^\+?[\d\s\-().]+$")
    location: str | None = None
    github: HttpUrl | None = None
    linkedin: HttpUrl | None = None
    website: HttpUrl | None = None
    review_required: bool = True


class Skill(BaseModel):
    name: str
    icon: str
    evidence: str


class SkillCategory(BaseModel):
    category: str
    skills: list[Skill]


class Experience(BaseModel):
    id: str
    title: str
    company: str
    location: str
    start_date: str = Field(pattern=MONTH_PATTERN)
    end_date: str | None = Field(default=None, pattern=MONTH_PATTERN)
    description: str
    highlights: list[str]


class Education(BaseModel):
    id: str
    degree: str
    institution: str
    location: str
    start_date: str = Field(pattern=MONTH_PATTERN)
    end_date: str = Field(pattern=MONTH_PATTERN)
    description: str


class Project(BaseModel):
    id: str
    name: str
    description: str
    technologies: list[str]
    highlights: list[str]
    source_repository: str
    url: HttpUrl | None = None
    github: HttpUrl | None = None
    featured: bool = False


class Profile(BaseModel):
    name: str
    title: str
    tagline: str
    bio: str
    avatar_emoji: str
    contact: ContactInfo
    review_required: bool = True


class CVData(BaseModel):
    """Aggregate payload for the entire CV — one request instead of six."""

    profile: Profile
    skills: list[SkillCategory]
    experience: list[Experience]
    education: list[Education]
    projects: list[Project]
    contact: ContactInfo
