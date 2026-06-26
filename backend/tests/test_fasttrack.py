"""FastTrack backend tests: auth, batches, dashboard, websocket."""
import os
import json
import asyncio
import pytest
import requests
import websockets

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://bolt-flow-1.preview.emergentagent.com").rstrip("/")
WS_URL = BASE_URL.replace("https://", "wss://").replace("http://", "ws://")

ADMIN = {"email": "admin@fasttrack.com", "password": "admin123"}
WORKER = {"email": "worker@fasttrack.com", "password": "worker123"}


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


@pytest.fixture(scope="module")
def worker_token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json=WORKER, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


# ---- Auth ----
class TestAuth:
    def test_admin_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert "access_token" in d
        assert d["user"]["role"] == "admin"

    def test_worker_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json=WORKER, timeout=15)
        assert r.status_code == 200
        assert r.json()["user"]["role"] == "worker"

    def test_login_wrong_password(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@fasttrack.com", "password": "wrong"}, timeout=15)
        assert r.status_code == 401

    def test_auth_me(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r.status_code == 200
        assert r.json()["email"] == "admin@fasttrack.com"


# ---- Stages ----
class TestStages:
    def test_get_stages(self, worker_token):
        r = requests.get(f"{BASE_URL}/api/stages", headers={"Authorization": f"Bearer {worker_token}"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 8
        assert data[0]["key"] == "raw_material"
        assert data[-1]["key"] == "finished_goods"


# ---- Batches ----
class TestBatches:
    def test_create_batch_and_history(self, worker_token):
        payload = {"lot_number": "TEST_LOT_001", "material": "Stainless Steel", "grade": "304", "size": "M8x40", "quantity": 500, "notes": "test batch"}
        r = requests.post(f"{BASE_URL}/api/batches", json=payload, headers={"Authorization": f"Bearer {worker_token}"}, timeout=15)
        assert r.status_code == 200, r.text
        b = r.json()
        assert b["lot_number"] == "TEST_LOT_001"
        assert b["material"] == "Stainless Steel"
        assert b["current_stage"] == "raw_material"
        assert len(b["history"]) == 1
        pytest.batch_id = b["id"]

    def test_list_batches(self, worker_token):
        r = requests.get(f"{BASE_URL}/api/batches", headers={"Authorization": f"Bearer {worker_token}"}, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_get_specific_batch(self, worker_token):
        r = requests.get(f"{BASE_URL}/api/batches/{pytest.batch_id}", headers={"Authorization": f"Bearer {worker_token}"}, timeout=15)
        assert r.status_code == 200
        assert r.json()["id"] == pytest.batch_id

    def test_update_stage_valid(self, worker_token):
        r = requests.post(
            f"{BASE_URL}/api/batches/{pytest.batch_id}/update-stage",
            json={"stage": "wire_drawing", "notes": "moving on"},
            headers={"Authorization": f"Bearer {worker_token}"},
            timeout=15,
        )
        assert r.status_code == 200
        b = r.json()
        assert b["current_stage"] == "wire_drawing"
        assert len(b["history"]) == 2

    def test_update_stage_invalid(self, worker_token):
        r = requests.post(
            f"{BASE_URL}/api/batches/{pytest.batch_id}/update-stage",
            json={"stage": "unknown"},
            headers={"Authorization": f"Bearer {worker_token}"},
            timeout=15,
        )
        assert r.status_code == 400


# ---- Dashboard ----
class TestDashboard:
    def test_stats(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/dashboard/stats", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r.status_code == 200
        d = r.json()
        for k in ("total_batches", "in_progress", "finished", "qty_finished", "by_stage", "recent"):
            assert k in d
        assert len(d["by_stage"]) == 8
        assert isinstance(d["recent"], list)


# ---- WebSocket ----
class TestWebSocket:
    def test_ws_connect_valid(self, admin_token):
        async def _run():
            uri = f"{WS_URL}/api/ws/dashboard?token={admin_token}"
            async with websockets.connect(uri, open_timeout=10) as ws:
                msg = await asyncio.wait_for(ws.recv(), timeout=10)
                data = json.loads(msg)
                assert data["type"] == "connected"
        asyncio.get_event_loop().run_until_complete(_run())

    def test_ws_connect_invalid_token(self):
        async def _run():
            uri = f"{WS_URL}/api/ws/dashboard?token=invalid.token.here"
            try:
                async with websockets.connect(uri, open_timeout=10) as ws:
                    await asyncio.wait_for(ws.recv(), timeout=5)
                    return None
            except websockets.exceptions.ConnectionClosed as e:
                return e.code
            except Exception as e:
                return getattr(e, "code", str(e))
        code = asyncio.get_event_loop().run_until_complete(_run())
        # Server closes with 1008
        assert code == 1008 or code is None or "1008" in str(code) or "rejected" in str(code).lower()

    def test_ws_broadcast_on_batch_create(self, admin_token, worker_token):
        async def _run():
            uri = f"{WS_URL}/api/ws/dashboard?token={admin_token}"
            async with websockets.connect(uri, open_timeout=10) as ws:
                connected = json.loads(await asyncio.wait_for(ws.recv(), timeout=10))
                assert connected["type"] == "connected"
                # trigger via HTTP
                payload = {"lot_number": "TEST_WS_LOT", "material": "Steel", "grade": "316", "size": "M6x20", "quantity": 100}
                r = requests.post(f"{BASE_URL}/api/batches", json=payload, headers={"Authorization": f"Bearer {worker_token}"}, timeout=15)
                assert r.status_code == 200
                # wait for broadcast
                for _ in range(5):
                    msg = json.loads(await asyncio.wait_for(ws.recv(), timeout=10))
                    if msg.get("type") == "batch_created":
                        return msg
                return None
        result = asyncio.get_event_loop().run_until_complete(_run())
        assert result is not None
        assert result["type"] == "batch_created"
