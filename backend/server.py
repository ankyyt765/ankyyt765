from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, WebSocket, WebSocketDisconnect, Query
from fastapi.security import OAuth2PasswordBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import json
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import jwt, JWTError

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Auth config
SECRET_KEY = os.environ.get("JWT_SECRET", "fasttrack-secret-key-change-in-prod-12345")
ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login", auto_error=False)

# Production stages
STAGES = [
    "raw_material",
    "wire_drawing",
    "heading",
    "threading",
    "heat_treatment",
    "plating",
    "qc",
    "finished_goods",
]

STAGE_LABELS = {
    "raw_material": "Raw Material",
    "wire_drawing": "Wire Drawing",
    "heading": "Heading",
    "threading": "Threading",
    "heat_treatment": "Heat Treatment",
    "plating": "Plating",
    "qc": "Quality Control",
    "finished_goods": "Finished Goods",
}

app = FastAPI(title="FastTrack API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "worker"  # worker | admin


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class BatchCreate(BaseModel):
    lot_number: str
    material: str
    grade: str
    size: str
    quantity: int
    notes: Optional[str] = ""


class StageUpdate(BaseModel):
    stage: str
    notes: Optional[str] = ""


class HistoryEntry(BaseModel):
    stage: str
    stage_label: str
    notes: str
    updated_by_id: str
    updated_by_name: str
    timestamp: str


class Batch(BaseModel):
    id: str
    lot_number: str
    material: str
    grade: str
    size: str
    quantity: int
    notes: str
    current_stage: str
    current_stage_label: str
    history: List[HistoryEntry]
    created_by_id: str
    created_by_name: str
    created_at: str
    updated_at: str


# ---------- Auth helpers ----------
def hash_password(p: str) -> str:
    return pwd_context.hash(p)


def verify_password(p: str, h: str) -> bool:
    try:
        return pwd_context.verify(p, h)
    except Exception:
        return False


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


async def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(token: Optional[str] = Depends(oauth2_scheme)) -> dict:
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return await decode_token(token)


async def get_admin_user(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ---------- WebSocket manager ----------
class ConnectionManager:
    def __init__(self):
        self.active: List[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, message: dict):
        dead = []
        for ws in self.active:
            try:
                await ws.send_json(message)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


# ---------- Auth routes ----------
@api_router.post("/auth/register", response_model=Token)
async def register(body: UserRegister):
    existing = await db.users.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    if body.role not in ("worker", "admin"):
        raise HTTPException(status_code=400, detail="Invalid role")
    user_id = str(uuid.uuid4())
    doc = {
        "id": user_id,
        "email": body.email.lower(),
        "name": body.name,
        "role": body.role,
        "password": hash_password(body.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    token = create_access_token({"sub": user_id, "role": body.role})
    return Token(
        access_token=token,
        user=UserOut(id=user_id, email=body.email.lower(), name=body.name, role=body.role),
    )


@api_router.post("/auth/login", response_model=Token)
async def login(body: UserLogin):
    user = await db.users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": user["id"], "role": user["role"]})
    return Token(
        access_token=token,
        user=UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"]),
    )


@api_router.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"])


# ---------- Batch routes ----------
@api_router.get("/stages")
async def get_stages():
    return [{"key": s, "label": STAGE_LABELS[s], "order": i} for i, s in enumerate(STAGES)]


def _serialize_batch(doc: dict) -> dict:
    doc = dict(doc)
    doc.pop("_id", None)
    return doc


@api_router.post("/batches", response_model=Batch)
async def create_batch(body: BatchCreate, user: dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc).isoformat()
    entry = {
        "stage": "raw_material",
        "stage_label": STAGE_LABELS["raw_material"],
        "notes": body.notes or "Batch created",
        "updated_by_id": user["id"],
        "updated_by_name": user["name"],
        "timestamp": now,
    }
    batch = {
        "id": str(uuid.uuid4()),
        "lot_number": body.lot_number,
        "material": body.material,
        "grade": body.grade,
        "size": body.size,
        "quantity": body.quantity,
        "notes": body.notes or "",
        "current_stage": "raw_material",
        "current_stage_label": STAGE_LABELS["raw_material"],
        "history": [entry],
        "created_by_id": user["id"],
        "created_by_name": user["name"],
        "created_at": now,
        "updated_at": now,
    }
    await db.batches.insert_one(dict(batch))
    out = _serialize_batch(batch)
    await manager.broadcast({"type": "batch_created", "batch": out})
    return out


@api_router.get("/batches", response_model=List[Batch])
async def list_batches(stage: Optional[str] = None, user: dict = Depends(get_current_user)):
    q = {}
    if stage:
        q["current_stage"] = stage
    cursor = db.batches.find(q, {"_id": 0}).sort("updated_at", -1)
    return await cursor.to_list(500)


@api_router.get("/batches/{batch_id}", response_model=Batch)
async def get_batch(batch_id: str, user: dict = Depends(get_current_user)):
    b = await db.batches.find_one({"id": batch_id}, {"_id": 0})
    if not b:
        raise HTTPException(status_code=404, detail="Batch not found")
    return b


@api_router.post("/batches/{batch_id}/update-stage", response_model=Batch)
async def update_stage(batch_id: str, body: StageUpdate, user: dict = Depends(get_current_user)):
    if body.stage not in STAGES:
        raise HTTPException(status_code=400, detail="Invalid stage")
    b = await db.batches.find_one({"id": batch_id}, {"_id": 0})
    if not b:
        raise HTTPException(status_code=404, detail="Batch not found")
    now = datetime.now(timezone.utc).isoformat()
    entry = {
        "stage": body.stage,
        "stage_label": STAGE_LABELS[body.stage],
        "notes": body.notes or "",
        "updated_by_id": user["id"],
        "updated_by_name": user["name"],
        "timestamp": now,
    }
    new_history = b.get("history", []) + [entry]
    await db.batches.update_one(
        {"id": batch_id},
        {"$set": {
            "current_stage": body.stage,
            "current_stage_label": STAGE_LABELS[body.stage],
            "history": new_history,
            "updated_at": now,
        }},
    )
    updated = await db.batches.find_one({"id": batch_id}, {"_id": 0})
    await manager.broadcast({"type": "stage_updated", "batch": updated, "entry": entry})
    return updated


# ---------- Dashboard ----------
@api_router.get("/dashboard/stats")
async def dashboard_stats(user: dict = Depends(get_current_user)):
    total = await db.batches.count_documents({})
    by_stage = {}
    for s in STAGES:
        by_stage[s] = await db.batches.count_documents({"current_stage": s})

    finished = by_stage.get("finished_goods", 0)
    in_progress = total - finished

    # recent activity (last 20 history entries across all batches)
    pipeline = [
        {"$unwind": "$history"},
        {"$sort": {"history.timestamp": -1}},
        {"$limit": 20},
        {"$project": {
            "_id": 0,
            "batch_id": "$id",
            "lot_number": "$lot_number",
            "material": "$material",
            "entry": "$history",
        }},
    ]
    recent = await db.batches.aggregate(pipeline).to_list(20)

    # total quantity finished
    cursor = db.batches.find({"current_stage": "finished_goods"}, {"_id": 0, "quantity": 1})
    qty_finished = 0
    async for d in cursor:
        qty_finished += int(d.get("quantity", 0) or 0)

    return {
        "total_batches": total,
        "in_progress": in_progress,
        "finished": finished,
        "qty_finished": qty_finished,
        "by_stage": [
            {"stage": s, "label": STAGE_LABELS[s], "count": by_stage[s]} for s in STAGES
        ],
        "recent": recent,
        "active_connections": len(manager.active),
    }


# ---------- WebSocket ----------
@app.websocket("/api/ws/dashboard")
async def ws_dashboard(websocket: WebSocket, token: str = Query(...)):
    try:
        user = await decode_token(token)
    except HTTPException:
        await websocket.close(code=1008)
        return
    await manager.connect(websocket)
    try:
        await websocket.send_json({"type": "connected", "user": user["name"]})
        while True:
            # keep connection alive; also accept pings
            msg = await websocket.receive_text()
            if msg == "ping":
                await websocket.send_json({"type": "pong"})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.warning(f"WS error: {e}")
        manager.disconnect(websocket)


# ---------- Seed ----------
@app.on_event("startup")
async def startup_seed():
    # Ensure indexes
    await db.users.create_index("email", unique=True)
    await db.batches.create_index("lot_number")

    # Seed default accounts
    if not await db.users.find_one({"email": "admin@fasttrack.com"}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": "admin@fasttrack.com",
            "name": "Admin User",
            "role": "admin",
            "password": hash_password("admin123"),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user")

    if not await db.users.find_one({"email": "worker@fasttrack.com"}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": "worker@fasttrack.com",
            "name": "Worker User",
            "role": "worker",
            "password": hash_password("worker123"),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded worker user")


@api_router.get("/")
async def root():
    return {"message": "FastTrack API", "status": "ok"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
