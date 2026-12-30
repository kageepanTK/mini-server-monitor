
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from main import app
from app.database.connection import Base
from app.database.dependencies import get_db
from app.models.metric import ServerMetric
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_admin
from app.models.admin import Admin
import os

TEST_API_KEY = "test-secret-key"

# Create a separate in-memory SQLite database for testing.
TEST_DATABASE_URL = "sqlite://"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

TestingSessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("COLLECTOR_API_KEY", TEST_API_KEY)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


# Test 1: Valid data should create a record.
def test_create_metric_success(client):
    payload = {
        "server_id": "ubuntu-wsl-01",
        "hostname": "DESKTOP-0FCSQ2M",
        "cpu_usage": 50,
        "memory_usage": 40,
        "disk_usage": 30
    }

    response = client.post(
        "/api/v1/metrics", 
        json=payload,
        headers={"X-API-Key": TEST_API_KEY}
        )

    assert response.status_code == 201
    assert response.json()["server_id"] == "ubuntu-wsl-01"
    assert response.json()["cpu_usage"] == 50


# Test 2: Invalid CPU value should return 422.
def test_create_metric_invalid_cpu(client):
    payload = {
        "server_id": "ubuntu-wsl-01",
        "hostname": "DESKTOP-0FCSQ2M",
        "cpu_usage": 150,
        "memory_usage": 40,
        "disk_usage": 30
    }

    response = client.post(
        "/api/v1/metrics", 
        json=payload,
        headers={"X-API-Key": TEST_API_KEY}
    )

    assert response.status_code == 422


# Test 3: Database failure should return 500.
def test_create_metric_database_failure(client):
    class BrokenDatabase:
        def add(self, record):
            raise Exception("Database connection failed")

        def rollback(self):
            pass

    def override_broken_db():
        yield BrokenDatabase()

    app.dependency_overrides[get_db] = override_broken_db

    with TestClient(app, raise_server_exceptions=False) as test_client:
        payload = {
            "server_id": "ubuntu-wsl-01",
            "hostname": "DESKTOP-0FCSQ2M",
            "cpu_usage": 50,
            "memory_usage": 40,
            "disk_usage": 30
        }

        response = test_client.post(
            "/api/v1/metrics",
            json=payload,
            headers={"X-API-Key": TEST_API_KEY}
        )

    assert response.status_code == 500

def test_create_metric_rolls_back_when_commit_fails(client):
        class BrokenCommitSession(Session):
            def commit(self):
                # Send pending changes to the database,
                # but deliberately fail before committing.
                self.flush()
                raise Exception("Simulated commit failure")

        BrokenSessionLocal = sessionmaker(
            bind=engine,
            class_=BrokenCommitSession,
            autoflush=False,
            autocommit=False
        )

        def override_broken_db():
            db = BrokenSessionLocal()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_broken_db

        payload = {
            "server_id": "ubuntu-wsl-01",
            "hostname": "DESKTOP-0FCSQ2M",
            "cpu_usage": 50,
            "memory_usage": 40,
            "disk_usage": 30
        }

        with TestClient(app, raise_server_exceptions=False) as test_client:
            response = test_client.post(
                "/api/v1/metrics",
                json=payload,
                headers={"X-API-Key": TEST_API_KEY}
            )

        assert response.status_code == 500

        # Check using a separate, normal database session.
        with TestingSessionLocal() as db:
            total_records = db.query(ServerMetric).count()

        assert total_records == 0




def test_create_and_retrieve_metric(client):
    # 1. Create a metric using collector API-key authentication.
    payload = {
        "server_id": "integration-test-server",
        "hostname": "test-machine",
        "cpu_usage": 65.5,
        "memory_usage": 45.2,
        "disk_usage": 30.8
    }

    create_response = client.post(
        "/api/v1/metrics",
        json=payload,
        headers={"X-API-Key": TEST_API_KEY}
    )

    assert create_response.status_code == 201

    created_metric = create_response.json()

    assert created_metric["server_id"] == "integration-test-server"
    assert created_metric["cpu_usage"] == 65.5

    # 2. Override admin authentication for this test.
    # This simulates an authenticated admin without needing a real JWT.
    def override_current_admin():
        return Admin(
            id=1,
            email="testadmin@example.com",
            hashed_password="test-hash",
            is_active=True
        )

    app.dependency_overrides[get_current_admin] = override_current_admin

    try:
        # 3. Retrieve the saved metric as an authenticated admin.
        get_response = client.get(
            "/api/v1/metrics?server_id=integration-test-server"
        )
    finally:
        app.dependency_overrides.pop(get_current_admin, None)

    assert get_response.status_code == 200

    retrieved_data = get_response.json()

    # 4. Verify the retrieved record.
    assert retrieved_data["total_records"] == 1
    assert len(retrieved_data["data"]) == 1

    saved_metric = retrieved_data["data"][0]

    assert saved_metric["server_id"] == "integration-test-server"
    assert saved_metric["hostname"] == "test-machine"
    assert saved_metric["cpu_usage"] == 65.5
    assert saved_metric["memory_usage"] == 45.2
    assert saved_metric["disk_usage"] == 30.8

def test_create_metric_without_api_key(client):
    payload = {
        "server_id": "ubuntu-wsl-01",
        "hostname": "test-machine",
        "cpu_usage": 50,
        "memory_usage": 40,
        "disk_usage": 30
    }

    response = client.post(
        "/api/v1/metrics",
        json=payload
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or missing API key"

