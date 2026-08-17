"""Evidence-backed CV data assembled from the local portfolio repositories.

The repository implementations are the source of truth for project claims. Personal,
work-history, and education data are intentionally left for the owner to review.
"""

from functools import lru_cache

from ..models.cv_models import (
    CVData,
    ContactInfo,
    Education,
    Experience,
    Profile,
    Project,
    Skill,
    SkillCategory,
)


class CVService:
    """Provides read-only access to CV data."""

    @staticmethod
    @lru_cache(maxsize=1)
    def get_profile() -> Profile:
        return Profile(
            name="Your Name — Review Required",
            title="Full-Stack & AI Product Engineer",
            tagline="Building applied AI, operations software, and data products end to end.",
            bio=(
                "An evidence-backed project portfolio drawn from three working repositories: "
                "Konstruk AI, TalentFlow, and Alpha LP Dashboard. The code spans AI-assisted "
                "workflows, multi-tenant business operations, typed APIs, data pipelines, "
                "analytics, and production-oriented web interfaces. Personal biography and "
                "career-history claims are intentionally omitted until verified."
            ),
            avatar_emoji="◆",
            review_required=True,
            contact=ContactInfo(
                github="https://github.com/SpookyOnion8878",
                review_required=True,
            ),
        )

    @staticmethod
    @lru_cache(maxsize=1)
    def get_skills() -> list[SkillCategory]:
        return [
            SkillCategory(
                category="Languages & Frameworks",
                skills=[
                    Skill(name="TypeScript", icon="TS", evidence="Konstruk AI and TalentFlow application code"),
                    Skill(name="Python", icon="PY", evidence="Alpha LP pipeline and FastAPI services"),
                    Skill(name="Next.js", icon="NX", evidence="App Router products in Konstruk AI and TalentFlow"),
                    Skill(name="FastAPI", icon="FA", evidence="Alpha LP REST API and this portfolio API"),
                ],
            ),
            SkillCategory(
                category="Data & Platform",
                skills=[
                    Skill(name="PostgreSQL / Supabase", icon="DB", evidence="Multi-tenant schemas, RLS, storage, and persistence"),
                    Skill(name="Prisma / SQLAlchemy", icon="OR", evidence="Typed data access and async persistence"),
                    Skill(name="Zod / Pydantic", icon="✓", evidence="Boundary validation across TypeScript and Python"),
                    Skill(name="Docker", icon="DK", evidence="Containerized Alpha LP and portfolio services"),
                ],
            ),
            SkillCategory(
                category="Applied AI & Automation",
                skills=[
                    Skill(name="Gemini API", icon="AI", evidence="Photo analysis and TalentFlow copilot providers"),
                    Skill(name="Agent Orchestration", icon="AG", evidence="Guarded billing, compliance, and copilot runs"),
                    Skill(name="RAG / pgvector", icon="RG", evidence="Company-context retrieval in TalentFlow"),
                    Skill(name="Async Pipelines", icon="↻", evidence="Multi-source ingestion, scheduling, and digests in Alpha LP"),
                ],
            ),
            SkillCategory(
                category="Product Interface",
                skills=[
                    Skill(name="React", icon="RE", evidence="Operational dashboards and workflow interfaces"),
                    Skill(name="Tailwind CSS", icon="TW", evidence="Konstruk AI and TalentFlow design systems"),
                    Skill(name="Recharts", icon="CH", evidence="Planned-versus-actual construction S-curves"),
                    Skill(name="React PDF", icon="PD", evidence="Generated construction reports and invoices"),
                ],
            ),
        ]

    @staticmethod
    @lru_cache(maxsize=1)
    def get_experience() -> list[Experience]:
        # Employment history cannot be inferred defensibly from source repositories.
        return []

    @staticmethod
    @lru_cache(maxsize=1)
    def get_education() -> list[Education]:
        # Education history cannot be inferred defensibly from source repositories.
        return []

    @staticmethod
    @lru_cache(maxsize=1)
    def get_projects() -> list[Project]:
        return [
            Project(
                id="proj-konstruk",
                name="Konstruk AI",
                description=(
                    "Construction progress operations platform that analyzes field photos with "
                    "Gemini, routes estimates through supervisor review, compares planned and "
                    "actual progress, and generates progress reports and milestone invoices."
                ),
                technologies=[
                    "Next.js 16",
                    "React 19",
                    "TypeScript",
                    "Supabase",
                    "PostgreSQL",
                    "Gemini API",
                    "Zod",
                    "Recharts",
                    "React PDF",
                ],
                highlights=[
                    "Validates structured Gemini photo analyses and supports model discovery and fallback.",
                    "Tracks photo review, supervisor approval or rejection, corrected progress, and audit records.",
                    "Builds planned-versus-actual S-curves plus PDF progress reports and role-gated invoices.",
                ],
                source_repository="konstruk-ai",
                github="https://github.com/SpookyOnion8878/konstruk-ai",
                featured=True,
            ),
            Project(
                id="proj-talentflow",
                name="TalentFlow",
                description=(
                    "Multi-tenant freelancer and contractor operations platform covering projects, "
                    "contracts, timesheets, invoices, payments, compliance, and auditable AI-assisted "
                    "billing and compliance workflows."
                ),
                technologies=[
                    "Next.js 16",
                    "React 19",
                    "TypeScript",
                    "tRPC",
                    "Prisma",
                    "PostgreSQL",
                    "NextAuth",
                    "Zod",
                    "Gemini / Ollama",
                    "pgvector",
                ],
                highlights=[
                    "Models company-scoped workforce operations with memberships and role-based access.",
                    "Orchestrates guarded agent runs with approval queues, audit logs, and idempotent tool actions.",
                    "Adds company-context RAG, provider routing, token budgets, and billing and compliance agents.",
                ],
                source_repository="talentflow",
                github="https://github.com/SpookyOnion8878/talentflow",
                featured=True,
            ),
            Project(
                id="proj-alpha",
                name="Alpha LP Dashboard",
                description=(
                    "Async multi-chain DeFi research pipeline that aggregates pool, incentive, and "
                    "token-security data; estimates real yield; ranks LP opportunities; persists "
                    "results; and exposes them through APIs, scheduled digests, and Telegram."
                ),
                technologies=[
                    "Python 3.11+",
                    "FastAPI",
                    "Pydantic v2",
                    "HTTPX",
                    "SQLAlchemy",
                    "PostgreSQL",
                    "pandas / NumPy",
                    "APScheduler",
                    "Telegram Bot API",
                    "Docker",
                ],
                highlights=[
                    "Orchestrates ingestion, enrichment, incentives, token checks, real-yield calculation, and scoring.",
                    "Includes wallet intelligence, clustering, alerts, risk sizing, and impermanent-loss strategy modules.",
                    "Provides LP simulations with rebalance rules and Sharpe, drawdown, fee, gas, and IL outputs.",
                ],
                source_repository="alpha-lp-dashboard",
                github="https://github.com/SpookyOnion8878/alpha-lp-dashboard",
                featured=True,
            ),
        ]

    @staticmethod
    @lru_cache(maxsize=1)
    def get_contact() -> ContactInfo:
        return CVService.get_profile().contact

    @staticmethod
    @lru_cache(maxsize=1)
    def get_cv() -> CVData:
        return CVData(
            profile=CVService.get_profile(),
            skills=CVService.get_skills(),
            experience=CVService.get_experience(),
            education=CVService.get_education(),
            projects=CVService.get_projects(),
            contact=CVService.get_contact(),
        )
