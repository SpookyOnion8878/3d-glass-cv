"""API tests for the Spooky Onion CV backend."""

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_serve_index():
    response = client.get("/")
    assert response.status_code == 200
    assert "Spooky Onion" in response.text


@pytest.mark.parametrize(
    "endpoint",
    ["/api/profile", "/api/skills", "/api/experience", "/api/education", "/api/projects", "/api/contact"],
)
def test_section_endpoints(endpoint):
    response = client.get(endpoint)
    assert response.status_code == 200


def test_cv_aggregate_endpoint():
    response = client.get("/api/cv")
    assert response.status_code == 200
    data = response.json()
    assert set(data.keys()) == {"profile", "skills", "experience", "education", "projects", "contact"}
    assert data["profile"]["name"] == "Spooky Onion"
    assert data["contact"]["email"] == data["profile"]["contact"]["email"]


def test_profile_structure():
    data = client.get("/api/profile").json()
    assert data["years_experience"] > 0
    assert "@" in data["contact"]["email"]


def test_skill_levels_within_bounds():
    data = client.get("/api/skills").json()
    for category in data:
        for skill in category["skills"]:
            assert 1 <= skill["level"] <= 100


def test_dates_match_expected_format():
    data = client.get("/api/experience").json()
    for exp in data:
        assert exp["start_date"][:4].isdigit()
        if exp["end_date"]:
            assert exp["end_date"][:4].isdigit()


def test_contact_validation_rejects_bad_phone():
    from pydantic import ValidationError

    from app.models.cv_models import ContactInfo

    with pytest.raises(ValidationError):
        ContactInfo(
            email="test@example.com",
            phone="not-a-phone!!",
            location="Nowhere",
            github="https://github.com/example",
            linkedin="https://linkedin.com/in/example",
        )


def test_skill_validation_rejects_out_of_range_level():
    from pydantic import ValidationError

    from app.models.cv_models import Skill

    with pytest.raises(ValidationError):
        Skill(name="Broken", level=150, icon="💥")