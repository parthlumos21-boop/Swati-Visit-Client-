import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.session import get_db
from app.main import app
from seed_lookups import seed_lookups


@pytest.fixture()
def client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestingSessionLocal() as db:
        seed_lookups(db)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_list_industry_types_seeded_and_other_last(client: TestClient):
    res = client.get("/api/v1/industry-types")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 30
    assert data[0]["name"] == "AUTOMATION"
    assert data[-1]["name"] == "OTHER"
    assert any(item["name"] == "WATER SEGMENT" for item in data)


def test_search_industry_types_case_insensitive(client: TestClient):
    res = client.get("/api/v1/industry-types?q=water")
    assert res.status_code == 200
    names = [item["name"] for item in res.json()]
    assert names == ["WATER SEGMENT"]


def test_create_industry_type_duplicate_returns_409_and_other_stays_last(client: TestClient):
    dup = client.post("/api/v1/industry-types", json={"name": "automation"})
    assert dup.status_code == 409

    created = client.post("/api/v1/industry-types", json={"name": "DEFENCE"})
    assert created.status_code == 201
    assert created.json()["name"] == "DEFENCE"

    all_items = client.get("/api/v1/industry-types").json()
    assert all_items[-1]["name"] == "OTHER"


def test_patch_account_source_rename_and_deactivate(client: TestClient):
    items = client.get("/api/v1/account-sources").json()
    assert len(items) == 5
    first_id = items[0]["id"]

    patched = client.patch(
        f"/api/v1/account-sources/{first_id}",
        json={"name": "PHONE CALL", "is_active": False},
    )
    assert patched.status_code == 200
    assert patched.json()["name"] == "PHONE CALL"
    assert patched.json()["is_active"] is False

    active_after = client.get("/api/v1/account-sources").json()
    assert all(item["id"] != first_id for item in active_after)
