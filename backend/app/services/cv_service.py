"""CV data service — single source of truth for Spooky Onion's portfolio.

Data is immutable and read-only, so getters are cached with ``lru_cache``
to avoid rebuilding the whole tree on every request.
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
            name="Spooky Onion",
            title="Senior Full-Stack Developer & Creative Technologist",
            tagline="Layering code like an onion — every peel reveals something deeper.",
            bio=(
                "Spooky Onion is a full-stack developer with a passion for immersive web "
                "experiences, atmospheric design, and clean architecture. With over 8 years "
                "building everything from haunted e-commerce platforms to real-time 3D "
                "visualizations, they specialize in turning complex ideas into elegant, "
                "performant applications. When not coding, you'll find them experimenting "
                "with WebGL shaders, brewing artisan coffee, or exploring abandoned "
                "server farms at midnight."
            ),
            avatar_emoji="🧅",
            years_experience=8,
            contact=ContactInfo(
                email="spooky.onion@darkweb.dev",
                phone="+1 (666) 013-3377",
                location="Shadow District, Portland, OR",
                github="https://github.com/spooky-onion",
                linkedin="https://linkedin.com/in/spooky-onion",
                website="https://spooky-onion.dev",
            ),
        )

    @staticmethod
    @lru_cache(maxsize=1)
    def get_skills() -> list[SkillCategory]:
        return [
            SkillCategory(
                category="Languages",
                skills=[
                    Skill(name="Python", level=95, icon="🐍"),
                    Skill(name="TypeScript", level=90, icon="📘"),
                    Skill(name="Rust", level=75, icon="🦀"),
                    Skill(name="Go", level=70, icon="🔵"),
                ],
            ),
            SkillCategory(
                category="Frontend",
                skills=[
                    Skill(name="Three.js", level=92, icon="🎮"),
                    Skill(name="React", level=88, icon="⚛️"),
                    Skill(name="WebGL/GLSL", level=85, icon="✨"),
                    Skill(name="CSS/SASS", level=90, icon="🎨"),
                ],
            ),
            SkillCategory(
                category="Backend",
                skills=[
                    Skill(name="FastAPI", level=93, icon="⚡"),
                    Skill(name="PostgreSQL", level=87, icon="🐘"),
                    Skill(name="Redis", level=82, icon="🔴"),
                    Skill(name="Docker", level=88, icon="🐳"),
                ],
            ),
            SkillCategory(
                category="Creative Tech",
                skills=[
                    Skill(name="Blender", level=78, icon="🎬"),
                    Skill(name="Shader Programming", level=80, icon="🌈"),
                    Skill(name="Procedural Generation", level=85, icon="🌀"),
                    Skill(name="Audio DSP", level=65, icon="🎵"),
                ],
            ),
        ]

    @staticmethod
    @lru_cache(maxsize=1)
    def get_experience() -> list[Experience]:
        return [
            Experience(
                id="exp-1",
                title="Lead Creative Developer",
                company="Phantom Labs",
                location="Remote",
                start_date="2022-03",
                end_date=None,
                description=(
                    "Leading a team of 6 developers building immersive web experiences "
                    "for Fortune 500 clients in entertainment and gaming."
                ),
                highlights=[
                    "Architected a real-time 3D product configurator serving 2M+ monthly users",
                    "Reduced WebGL bundle size by 40% through custom shader optimization",
                    "Mentored junior developers on Three.js best practices and performance",
                ],
            ),
            Experience(
                id="exp-2",
                title="Senior Full-Stack Engineer",
                company="Midnight Stack Inc.",
                location="Portland, OR",
                start_date="2019-06",
                end_date="2022-02",
                description=(
                    "Built and maintained microservices architecture for a SaaS analytics "
                    "platform with real-time data visualization."
                ),
                highlights=[
                    "Designed event-driven pipeline processing 50K events/second",
                    "Implemented custom D3.js + WebGL hybrid charts for live dashboards",
                    "Led migration from monolith to FastAPI microservices",
                ],
            ),
            Experience(
                id="exp-3",
                title="Frontend Developer",
                company="Cryptic Creations",
                location="Seattle, WA",
                start_date="2017-01",
                end_date="2019-05",
                description=(
                    "Developed interactive marketing sites and WebGL experiences for "
                    "indie game studios and creative agencies."
                ),
                highlights=[
                    "Created award-winning WebGL landing page for 'Eclipse Protocol' game",
                    "Built reusable React component library used across 12 client projects",
                    "Pioneered CSS-only dark mode theming system before it was mainstream",
                ],
            ),
        ]

    @staticmethod
    @lru_cache(maxsize=1)
    def get_education() -> list[Education]:
        return [
            Education(
                id="edu-1",
                degree="M.S. Computer Science — Interactive Media",
                institution="University of Oregon",
                location="Eugene, OR",
                start_date="2015",
                end_date="2017",
                description=(
                    "Thesis: 'Procedural Atmosphere Generation for Real-Time Web Applications'. "
                    "Focus on computer graphics, human-computer interaction, and creative coding."
                ),
            ),
            Education(
                id="edu-2",
                degree="B.S. Computer Science",
                institution="Oregon State University",
                location="Corvallis, OR",
                start_date="2011",
                end_date="2015",
                description=(
                    "Minor in Digital Arts. Dean's List. President of the Game Development Club. "
                    "Built the university's first WebGL campus tour as senior project."
                ),
            ),
        ]

    @staticmethod
    @lru_cache(maxsize=1)
    def get_projects() -> list[Project]:
        return [
            Project(
                id="proj-1",
                name="Haunted Mesh",
                description=(
                    "Open-source Three.js library for creating atmospheric fog, particle "
                    "systems, and ghostly post-processing effects in web applications."
                ),
                technologies=["Three.js", "GLSL", "TypeScript", "WebGL"],
                github="https://github.com/spooky-onion/haunted-mesh",
                featured=True,
            ),
            Project(
                id="proj-2",
                name="OnionLayer CMS",
                description=(
                    "Headless CMS with nested content architecture — peel back layers to "
                    "reveal deeper content structures. Built with FastAPI and React."
                ),
                technologies=["FastAPI", "React", "PostgreSQL", "Redis"],
                url="https://onionlayer.dev",
                github="https://github.com/spooky-onion/onionlayer-cms",
                featured=True,
            ),
            Project(
                id="proj-3",
                name="Spectral Analytics",
                description=(
                    "Real-time analytics dashboard with WebGL-powered data visualization "
                    "and anomaly detection for IoT sensor networks."
                ),
                technologies=["Python", "D3.js", "WebSockets", "InfluxDB"],
                url="https://spectral-analytics.io",
                featured=True,
            ),
            Project(
                id="proj-4",
                name="Midnight Synth",
                description=(
                    "Browser-based synthesizer with procedural ambient soundscapes. "
                    "Uses Web Audio API and custom DSP algorithms."
                ),
                technologies=["Web Audio API", "JavaScript", "Canvas"],
                github="https://github.com/spooky-onion/midnight-synth",
                featured=False,
            ),
            Project(
                id="proj-5",
                name="Crypt Keeper API",
                description=(
                    "Secure secrets management API with time-based access tokens "
                    "and audit logging. Designed for creative studios."
                ),
                technologies=["FastAPI", "Vault", "PostgreSQL", "Docker"],
                github="https://github.com/spooky-onion/crypt-keeper",
                featured=False,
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