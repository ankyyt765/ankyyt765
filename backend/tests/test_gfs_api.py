"""Global Fasteners Solution API regression tests."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://precision-fixtures.preview.emergentagent.com").rstrip("/")
ADMIN_KEY = "gfs-admin-2025"
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json", "X-Admin-Key": ADMIN_KEY})
    return s


# ============ Public: root ============
class TestRoot:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert "Global Fasteners Solution" in data.get("message", "")


# ============ Public: products ============
class TestProducts:
    def test_list_products(self, session):
        r = session.get(f"{API}/products")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 9
        names = [p["name"] for p in data]
        for expected in ["Dowel Pins", "Clevis Pins", "Socket Head Cap Screws", "Shoulder Bolts",
                         "T-Nuts (DIN 508)", "Custom Specials — Made to Drawing",
                         "Stainless Steel Fasteners", "Brass Components", "Machine Washers"]:
            assert expected in names, f"Missing seed product: {expected}"

    def test_featured_filter(self, session):
        r = session.get(f"{API}/products", params={"featured": "true"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        for p in data:
            assert p["featured"] is True

    def test_category_filter(self, session):
        r = session.get(f"{API}/products", params={"category": "Pins"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 2
        for p in data:
            assert p["category"] == "Pins"

    def test_search_filter(self, session):
        r = session.get(f"{API}/products", params={"search": "dowel"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        assert any("dowel" in p["name"].lower() for p in data)

    def test_categories_endpoint(self, session):
        r = session.get(f"{API}/products/categories")
        assert r.status_code == 200
        data = r.json()
        assert "categories" in data
        cats = data["categories"]
        assert isinstance(cats, list)
        assert "Pins" in cats and "Screws" in cats

    def test_get_single_product(self, session):
        r = session.get(f"{API}/products")
        pid = r.json()[0]["id"]
        r2 = session.get(f"{API}/products/{pid}")
        assert r2.status_code == 200
        assert r2.json()["id"] == pid

    def test_get_nonexistent_product(self, session):
        r = session.get(f"{API}/products/non-existent-id")
        assert r.status_code == 404


# ============ Public: quotes ============
class TestQuotes:
    quote_id = None

    def test_create_quote(self, session):
        payload = {
            "name": "TEST_John Tester",
            "email": "test_john@example.com",
            "product_type": "Dowel Pins",
            "company": "TEST_Co",
            "phone": "1234567890",
            "quantity": "1000",
        }
        r = session.post(f"{API}/quotes", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data
        assert data["status"] == "new"
        assert "created_at" in data
        assert data["name"] == "TEST_John Tester"
        TestQuotes.quote_id = data["id"]

    def test_create_quote_missing_required(self, session):
        r = session.post(f"{API}/quotes", json={"name": "x"})
        assert r.status_code == 422


# ============ Admin auth ============
class TestAdminAuth:
    def test_admin_login_success(self, session):
        r = session.post(f"{API}/admin/login", json={"admin_key": ADMIN_KEY})
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") is True
        assert "token" in data

    def test_admin_login_wrong_key(self, session):
        r = session.post(f"{API}/admin/login", json={"admin_key": "bad-key"})
        assert r.status_code == 401

    def test_admin_endpoint_without_header(self, session):
        r = session.get(f"{API}/admin/stats")
        assert r.status_code == 401

    def test_admin_endpoint_with_wrong_header(self, session):
        r = session.get(f"{API}/admin/stats", headers={"X-Admin-Key": "wrong"})
        assert r.status_code == 401


# ============ Admin: products CRUD ============
class TestAdminProducts:
    product_id = None

    def test_admin_create_product(self, admin_session):
        payload = {
            "name": "TEST_Admin Product",
            "category": "Custom",
            "description": "test product for admin CRUD",
            "materials": ["Steel"],
            "finishes": ["Zinc"],
            "standards": ["TEST"],
            "featured": False,
            "sku": "TEST-001",
        }
        r = admin_session.post(f"{API}/admin/products", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == "TEST_Admin Product"
        assert "id" in data
        TestAdminProducts.product_id = data["id"]

        # Verify persisted via GET
        r2 = admin_session.get(f"{API}/products/{TestAdminProducts.product_id}")
        assert r2.status_code == 200
        assert r2.json()["name"] == "TEST_Admin Product"

    def test_admin_update_product(self, admin_session):
        pid = TestAdminProducts.product_id
        assert pid, "create test must run first"
        r = admin_session.put(f"{API}/admin/products/{pid}", json={"description": "updated desc"})
        assert r.status_code == 200
        assert r.json()["description"] == "updated desc"

        # Verify via GET
        r2 = admin_session.get(f"{API}/products/{pid}")
        assert r2.json()["description"] == "updated desc"

    def test_admin_delete_product(self, admin_session):
        pid = TestAdminProducts.product_id
        r = admin_session.delete(f"{API}/admin/products/{pid}")
        assert r.status_code == 200
        assert r.json().get("ok") is True

        # Verify gone
        r2 = admin_session.get(f"{API}/products/{pid}")
        assert r2.status_code == 404


# ============ Admin: quotes ============
class TestAdminQuotes:
    def test_admin_list_quotes(self, admin_session):
        r = admin_session.get(f"{API}/admin/quotes")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_admin_update_quote_status(self, admin_session):
        # find a TEST quote
        r = admin_session.get(f"{API}/admin/quotes")
        quotes = r.json()
        test_quote = next((q for q in quotes if q["name"].startswith("TEST_")), None)
        assert test_quote, "Need TEST quote from TestQuotes"
        qid = test_quote["id"]

        r2 = admin_session.put(f"{API}/admin/quotes/{qid}", json={"status": "contacted"})
        assert r2.status_code == 200
        assert r2.json()["status"] == "contacted"

    def test_admin_delete_quote(self, admin_session):
        r = admin_session.get(f"{API}/admin/quotes")
        quotes = r.json()
        test_quote = next((q for q in quotes if q["name"].startswith("TEST_")), None)
        assert test_quote
        qid = test_quote["id"]
        r2 = admin_session.delete(f"{API}/admin/quotes/{qid}")
        assert r2.status_code == 200


# ============ Admin: stats ============
class TestAdminStats:
    def test_admin_stats(self, admin_session):
        r = admin_session.get(f"{API}/admin/stats")
        assert r.status_code == 200
        data = r.json()
        for k in ["products", "quotes_total", "quotes_new"]:
            assert k in data
            assert isinstance(data[k], int)
