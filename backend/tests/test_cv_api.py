"""API tests for the evidence-backed portfolio backend."""

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "portfolio": "evidence-backed"}


def test_serve_index():
    response = client.get("/")
    assert response.status_code == 200
    assert "Project Portfolio" in response.text
    assert "Konstruk AI" in response.text
    assert "TalentFlow" in response.text
    assert "Alpha LP" in response.text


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
    assert data["profile"]["name"] == "Your Name — Review Required"
    assert data["contact"] == data["profile"]["contact"]


def test_profile_marks_unverified_identity_for_review():
    data = client.get("/api/profile").json()
    assert data["review_required"] is True
    assert "years_experience" not in data
    assert "Review Required" in data["name"]


def test_skills_are_evidence_based_not_percentage_ratings():
    data = client.get("/api/skills").json()
    assert data
    for category in data:
        for skill in category["skills"]:
            assert skill["evidence"]
            assert "level" not in skill


def test_projects_match_local_source_repositories():
    data = client.get("/api/projects").json()
    assert {project["name"] for project in data} == {
        "Konstruk AI",
        "TalentFlow",
        "Alpha LP Dashboard",
    }
    assert {project["source_repository"] for project in data} == {
        "konstruk-ai",
        "talentflow",
        "alpha-lp-dashboard",
    }
    for project in data:
        assert project["featured"] is True
        assert project["highlights"]
        assert project["technologies"]
        assert "SpookyOnion8878" in project["github"]


def test_unverified_history_is_not_invented():
    assert client.get("/api/experience").json() == []
    assert client.get("/api/education").json() == []


def test_contact_fields_are_clearly_pending_review():
    data = client.get("/api/contact").json()
    assert data["review_required"] is True
    assert data["email"] is None
    assert data["phone"] is None
    assert data["location"] is None
    assert data["linkedin"] is None
    assert data["website"] is None
    assert data["github"].rstrip("/") == "https://github.com/SpookyOnion8878"


def test_contact_validation_rejects_bad_phone():
    from pydantic import ValidationError

    from app.models.cv_models import ContactInfo

    with pytest.raises(ValidationError):
        ContactInfo(phone="not-a-phone!!")


def test_contact_validation_accepts_review_placeholders():
    from app.models.cv_models import ContactInfo

    contact = ContactInfo(github="https://github.com/example")
    assert contact.review_required is True
    assert contact.email is None
