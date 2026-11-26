from datetime import date
from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/v1/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] in ["ok", "degraded"]
        assert "Swati CRM" in data["service"]


def test_create_enquiry_success():
    with TestClient(app) as client:
        payload = {
            "full_name": "Rajesh Sharma",
            "company_name": "Sharma Power Panels Pvt Ltd",
            "email": "rajesh@sharmapower.com",
            "phone": "+91 98765 43210",
            "subject": "Switchgear Quotation Module Inquiry",
            "message": "We need custom CRM quotations for LT/HT panel manufacturing.",
        }
        response = client.post("/api/v1/enquiries", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["id"] is not None
        assert data["full_name"] == payload["full_name"]
        assert data["status"] == "new"


def test_create_enquiry_invalid_email():
    with TestClient(app) as client:
        payload = {
            "full_name": "Test User",
            "email": "invalid-email-address",
            "phone": "9876543210",
            "subject": "Test subject",
            "message": "This is a test message that is long enough.",
        }
        response = client.post("/api/v1/enquiries", json=payload)
        assert response.status_code == 422


def test_create_demo_request_success():
    with TestClient(app) as client:
        payload = {
            "full_name": "Priya Patel",
            "company_name": "Gujarat Switchgear Technologies",
            "email": "priya.patel@gujaratswitch.com",
            "phone": "9825098250",
            "preferred_date": "2026-12-01",
            "preferred_time": "11:00 AM - 12:00 PM IST",
            "message": "Interested in sales pipeline tracking and automated reminders.",
        }
        response = client.post("/api/v1/demo-requests", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["id"] is not None
        assert data["preferred_time"] == payload["preferred_time"]
        assert data["status"] == "pending"


def test_admin_enquiries_unauthorized():
    with TestClient(app) as client:
        response = client.get("/api/v1/admin/enquiries")
        assert response.status_code in [401, 422]


def test_admin_enquiries_authorized():
    with TestClient(app) as client:
        response = client.get(
            "/api/v1/admin/enquiries",
            headers={"X-Admin-Key": "swati_crm_admin_secret_dev_key"},
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1


if __name__ == "__main__":
    print("Testing health...")
    test_health_endpoint()
    print("Testing enquiry creation...")
    test_create_enquiry_success()
    print("Testing invalid email validation...")
    test_create_enquiry_invalid_email()
    print("Testing demo request creation...")
    test_create_demo_request_success()
    print("Testing admin authorization...")
    test_admin_enquiries_unauthorized()
    test_admin_enquiries_authorized()
    print("\nALL BACKEND API TESTS COMPLETED AND PASSED!")
