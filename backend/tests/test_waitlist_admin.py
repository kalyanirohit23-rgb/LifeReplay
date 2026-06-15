"""Tests for LifeReplay AI V2: waitlist + admin + regression on auth/memory/search."""
import os
import uuid
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://lifereplay-v2.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@lifereplay.app"
ADMIN_PASSWORD = "AdminPass123!"
DEMO_EMAIL = "sara@lifereplay.app"
DEMO_PASSWORD = "Demo12345!"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["user"].get("is_admin") is True, f"is_admin not True on admin login: {data['user']}"
    return data["token"]


@pytest.fixture(scope="session")
def demo_token(session):
    r = session.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
    assert r.status_code == 200, f"Demo login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["user"].get("is_admin") is False
    return data["token"]


# ─────────── Health ───────────
class TestHealth:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("status") == "ok"


# ─────────── Waitlist ───────────
class TestWaitlist:
    def test_join_new(self, session):
        email = f"TEST_wl_{uuid.uuid4().hex[:8]}@example.com"
        r = session.post(f"{API}/waitlist", json={"email": email, "name": "Test", "referrer": "hero"})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["status"] == "joined"
        assert isinstance(data["position"], int) and data["position"] >= 1
        # Idempotent: same email → already_joined with same position
        r2 = session.post(f"{API}/waitlist", json={"email": email})
        assert r2.status_code == 200
        d2 = r2.json()
        assert d2["status"] == "already_joined"
        assert d2["position"] == data["position"]

    def test_public_no_auth_required(self, session):
        email = f"TEST_pub_{uuid.uuid4().hex[:8]}@example.com"
        r = requests.post(f"{API}/waitlist", json={"email": email})
        assert r.status_code == 200

    def test_invalid_email(self, session):
        r = session.post(f"{API}/waitlist", json={"email": "not-an-email"})
        assert r.status_code == 422


# ─────────── Admin auto-promotion via register ───────────
class TestAdminRegister:
    def test_existing_admin_login_has_is_admin(self, session):
        r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        assert r.json()["user"]["is_admin"] is True


# ─────────── Admin routes ───────────
class TestAdminRoutes:
    def test_waitlist_requires_auth(self, session):
        r = requests.get(f"{API}/admin/waitlist")
        assert r.status_code in (401, 403)

    def test_waitlist_forbidden_for_non_admin(self, session, demo_token):
        r = requests.get(f"{API}/admin/waitlist", headers={"Authorization": f"Bearer {demo_token}"})
        assert r.status_code == 403

    def test_waitlist_ok_for_admin(self, session, admin_token):
        r = requests.get(f"{API}/admin/waitlist", headers={"Authorization": f"Bearer {admin_token}"})
        assert r.status_code == 200
        data = r.json()
        assert "total" in data and "entries" in data
        assert isinstance(data["entries"], list)
        # entries sorted by position asc
        positions = [e["position"] for e in data["entries"]]
        assert positions == sorted(positions)

    def test_csv_export(self, admin_token):
        r = requests.get(f"{API}/admin/waitlist/export", headers={"Authorization": f"Bearer {admin_token}"})
        assert r.status_code == 200
        assert "text/csv" in r.headers.get("content-type", "")
        cd = r.headers.get("content-disposition", "")
        assert "attachment" in cd and "lifereplay-waitlist.csv" in cd
        body = r.text.splitlines()
        assert body[0] == "position,email,name,referrer,created_at"

    def test_csv_export_non_admin(self, demo_token):
        r = requests.get(f"{API}/admin/waitlist/export", headers={"Authorization": f"Bearer {demo_token}"})
        assert r.status_code == 403

    def test_admin_stats(self, admin_token):
        r = requests.get(f"{API}/admin/stats", headers={"Authorization": f"Bearer {admin_token}"})
        assert r.status_code == 200
        data = r.json()
        for k in ("users", "memories", "chat_sessions", "waitlist"):
            assert k in data
            assert isinstance(data[k], int)

    def test_admin_stats_non_admin(self, demo_token):
        r = requests.get(f"{API}/admin/stats", headers={"Authorization": f"Bearer {demo_token}"})
        assert r.status_code == 403


# ─────────── Regression on existing flows ───────────
class TestRegression:
    def test_demo_memories_listing(self, demo_token):
        r = requests.get(f"{API}/memories", headers={"Authorization": f"Bearer {demo_token}"})
        assert r.status_code == 200
        mems = r.json()
        assert isinstance(mems, list)
        assert len(mems) >= 1, "Demo user should have seeded memories"

    def test_demo_memory_crud(self, demo_token):
        h = {"Authorization": f"Bearer {demo_token}"}
        payload = {
            "title": "TEST_regression_mem",
            "content": "regression check",
            "memory_date": "2024-01-01",
            "mood": "grateful",
            "tags": ["test"],
        }
        r = requests.post(f"{API}/memories", headers=h, json=payload)
        assert r.status_code == 200, r.text
        m = r.json()
        mid = m["id"]
        # GET
        g = requests.get(f"{API}/memories/{mid}", headers=h)
        assert g.status_code == 200 and g.json()["title"] == "TEST_regression_mem"
        # DELETE
        d = requests.delete(f"{API}/memories/{mid}", headers=h)
        assert d.status_code == 200

    def test_search(self, demo_token):
        h = {"Authorization": f"Bearer {demo_token}"}
        r = requests.post(f"{API}/search", headers=h, json={"query": "a"})
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_stats(self, demo_token):
        h = {"Authorization": f"Bearer {demo_token}"}
        r = requests.get(f"{API}/stats", headers=h)
        assert r.status_code == 200
        d = r.json()
        assert "total_memories" in d
