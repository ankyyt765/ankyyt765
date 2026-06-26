from fastapi import FastAPI, APIRouter, HTTPException, Header, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_KEY = os.environ.get('ADMIN_KEY', 'gfs-admin-2025')

app = FastAPI(title="Global Fasteners Solution API")
api_router = APIRouter(prefix="/api")


# ===== Models =====
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str  # e.g., "Pins", "Screws", "Bolts", "Nuts", "Washers", "Custom"
    description: str
    materials: List[str] = []
    finishes: List[str] = []
    standards: List[str] = []
    image_url: Optional[str] = None
    featured: bool = False
    sku: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


class ProductCreate(BaseModel):
    name: str
    category: str
    description: str
    materials: List[str] = []
    finishes: List[str] = []
    standards: List[str] = []
    image_url: Optional[str] = None
    featured: bool = False
    sku: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    materials: Optional[List[str]] = None
    finishes: Optional[List[str]] = None
    standards: Optional[List[str]] = None
    image_url: Optional[str] = None
    featured: Optional[bool] = None
    sku: Optional[str] = None


class QuoteRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    company: Optional[str] = None
    email: EmailStr
    phone: Optional[str] = None
    country: Optional[str] = None
    product_type: str
    material: Optional[str] = None
    finish: Optional[str] = None
    quantity: Optional[str] = None
    specifications: Optional[str] = None
    message: Optional[str] = None
    status: str = "new"  # new | contacted | closed
    created_at: str = Field(default_factory=now_iso)


class QuoteCreate(BaseModel):
    name: str
    company: Optional[str] = None
    email: EmailStr
    phone: Optional[str] = None
    country: Optional[str] = None
    product_type: str
    material: Optional[str] = None
    finish: Optional[str] = None
    quantity: Optional[str] = None
    specifications: Optional[str] = None
    message: Optional[str] = None


class QuoteStatusUpdate(BaseModel):
    status: str


class AdminLogin(BaseModel):
    admin_key: str


# ===== Admin guard =====
def require_admin(x_admin_key: Optional[str] = Header(default=None)):
    if not x_admin_key or x_admin_key != ADMIN_KEY:
        raise HTTPException(status_code=401, detail="Invalid admin key")
    return True


# ===== Seed data =====
SEED_PRODUCTS = [
    {
        "name": "Dowel Pins",
        "category": "Pins",
        "description": "Precision-ground dowel pins (hollow & solid) used for alignment and positioning of assemblies. Manufactured to ISO/DIN tolerances.",
        "materials": ["Stainless Steel", "Carbon Steel", "Alloy Steel"],
        "finishes": ["Black Oxide", "Zinc Plated", "Passivated"],
        "standards": ["ISO 2338", "DIN 6325", "ASME B18.8.2"],
        "image_url": "https://images.unsplash.com/photo-1614424428282-b2b1e72c6a4e",
        "featured": True,
        "sku": "GFS-DP-001",
    },
    {
        "name": "Clevis Pins",
        "category": "Pins",
        "description": "Headed clevis pins with cross-hole for cotter pins. Engineered for shear-load applications in automotive and machinery linkages.",
        "materials": ["Carbon Steel", "Stainless Steel"],
        "finishes": ["Zinc Plated", "Passivated"],
        "standards": ["ISO 2341", "DIN 1444"],
        "image_url": "https://images.pexels.com/photos/14593018/pexels-photo-14593018.jpeg",
        "featured": True,
        "sku": "GFS-CP-002",
    },
    {
        "name": "Socket Head Cap Screws",
        "category": "Screws",
        "description": "High-tensile internal hex drive cap screws (Allen bolts) for compact, high-strength fastening. Available in Grade 10.9 / 12.9.",
        "materials": ["Alloy Steel 10.9", "Alloy Steel 12.9", "Stainless Steel A2/A4"],
        "finishes": ["Black Oxide", "Zinc Plated", "Passivated"],
        "standards": ["ISO 4762", "DIN 912", "ASME B18.3"],
        "image_url": "https://images.unsplash.com/photo-1548683726-203119be6a39",
        "featured": True,
        "sku": "GFS-SHC-003",
    },
    {
        "name": "Shoulder Bolts",
        "category": "Bolts",
        "description": "Precision shoulder screws (stripper bolts) with ground shoulder for pivot points, bearings and tooling jigs.",
        "materials": ["Alloy Steel 12.9", "Stainless Steel"],
        "finishes": ["Black Oxide", "Zinc Plated"],
        "standards": ["ISO 7379", "ASME B18.3"],
        "image_url": "https://images.pexels.com/photos/28752153/pexels-photo-28752153.jpeg",
        "featured": True,
        "sku": "GFS-SB-004",
    },
    {
        "name": "T-Nuts (DIN 508)",
        "category": "Nuts",
        "description": "Machine tool T-slot nuts to DIN 508. Used in milling clamping systems and modular fixtures.",
        "materials": ["Carbon Steel", "Stainless Steel"],
        "finishes": ["Black Oxide", "Zinc Plated"],
        "standards": ["DIN 508"],
        "image_url": "https://images.pexels.com/photos/236709/pexels-photo-236709.jpeg",
        "featured": False,
        "sku": "GFS-TN-005",
    },
    {
        "name": "Custom Specials — Made to Drawing",
        "category": "Custom",
        "description": "Bespoke fasteners and turned components manufactured to your engineering drawings. Materials from Brass to Inconel.",
        "materials": ["Brass", "Aluminum", "Monel", "Inconel", "Duplex", "Stainless Steel"],
        "finishes": ["Dacro", "Nickel-Chrome", "Hot Dip Galvanized", "Phosphating"],
        "standards": ["Per Customer Drawing"],
        "image_url": "https://images.pexels.com/photos/14593018/pexels-photo-14593018.jpeg",
        "featured": True,
        "sku": "GFS-CUS-006",
    },
    {
        "name": "Stainless Steel Fasteners",
        "category": "Bolts",
        "description": "Full range of SS A2 (304) and A4 (316) bolts, nuts and washers for marine, food and chemical industries.",
        "materials": ["SS A2 / 304", "SS A4 / 316"],
        "finishes": ["Passivated", "Electropolished"],
        "standards": ["ISO 3506", "DIN 933", "DIN 934"],
        "image_url": "https://images.unsplash.com/photo-1614424428282-b2b1e72c6a4e",
        "featured": False,
        "sku": "GFS-SS-007",
    },
    {
        "name": "Brass Components",
        "category": "Custom",
        "description": "Knurled inserts, machine pins, and turned brass parts for electrical and plumbing assemblies.",
        "materials": ["Brass IS-319", "Brass CZ-121"],
        "finishes": ["Natural", "Nickel Plated", "Tin Plated"],
        "standards": ["IS 319", "ASTM B16"],
        "image_url": "https://images.pexels.com/photos/14593018/pexels-photo-14593018.jpeg",
        "featured": False,
        "sku": "GFS-BR-008",
    },
    {
        "name": "Machine Washers",
        "category": "Washers",
        "description": "Plain, spring and tooth-lock washers for load distribution and anti-vibration fastening.",
        "materials": ["Carbon Steel", "Stainless Steel", "Brass"],
        "finishes": ["Zinc Plated", "Black Oxide", "Passivated"],
        "standards": ["DIN 125", "DIN 127", "DIN 6798"],
        "image_url": "https://images.unsplash.com/photo-1548683726-203119be6a39",
        "featured": False,
        "sku": "GFS-WS-009",
    },
]


async def seed_products():
    existing = await db.products.count_documents({})
    if existing == 0:
        for p in SEED_PRODUCTS:
            product = Product(**p)
            await db.products.insert_one(product.model_dump())
        logger.info(f"Seeded {len(SEED_PRODUCTS)} products")


# ===== Public routes =====
@api_router.get("/")
async def root():
    return {"message": "Global Fasteners Solution API", "version": "1.0"}


@api_router.get("/products", response_model=List[Product])
async def list_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
):
    q = {}
    if category and category.lower() != "all":
        q["category"] = category
    if featured is not None:
        q["featured"] = featured
    if search:
        q["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"sku": {"$regex": search, "$options": "i"}},
        ]
    docs = await db.products.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [Product(**d) for d in docs]


@api_router.get("/products/categories")
async def list_categories():
    cats = await db.products.distinct("category")
    return {"categories": sorted(cats)}


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Product not found")
    return Product(**doc)


@api_router.post("/quotes", response_model=QuoteRequest)
async def submit_quote(payload: QuoteCreate):
    quote = QuoteRequest(**payload.model_dump())
    await db.quotes.insert_one(quote.model_dump())
    return quote


# ===== Admin routes =====
@api_router.post("/admin/login")
async def admin_login(payload: AdminLogin):
    if payload.admin_key != ADMIN_KEY:
        raise HTTPException(401, "Invalid admin key")
    return {"ok": True, "token": ADMIN_KEY}


@api_router.post("/admin/products", response_model=Product, dependencies=[Depends(require_admin)])
async def admin_create_product(payload: ProductCreate):
    product = Product(**payload.model_dump())
    await db.products.insert_one(product.model_dump())
    return product


@api_router.put("/admin/products/{product_id}", response_model=Product, dependencies=[Depends(require_admin)])
async def admin_update_product(product_id: str, payload: ProductUpdate):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(400, "Nothing to update")
    res = await db.products.update_one({"id": product_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(404, "Product not found")
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    return Product(**doc)


@api_router.delete("/admin/products/{product_id}", dependencies=[Depends(require_admin)])
async def admin_delete_product(product_id: str):
    res = await db.products.delete_one({"id": product_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Product not found")
    return {"ok": True}


@api_router.get("/admin/quotes", response_model=List[QuoteRequest], dependencies=[Depends(require_admin)])
async def admin_list_quotes(status: Optional[str] = None):
    q = {}
    if status:
        q["status"] = status
    docs = await db.quotes.find(q, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [QuoteRequest(**d) for d in docs]


@api_router.put("/admin/quotes/{quote_id}", response_model=QuoteRequest, dependencies=[Depends(require_admin)])
async def admin_update_quote(quote_id: str, payload: QuoteStatusUpdate):
    res = await db.quotes.update_one({"id": quote_id}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(404, "Quote not found")
    doc = await db.quotes.find_one({"id": quote_id}, {"_id": 0})
    return QuoteRequest(**doc)


@api_router.delete("/admin/quotes/{quote_id}", dependencies=[Depends(require_admin)])
async def admin_delete_quote(quote_id: str):
    res = await db.quotes.delete_one({"id": quote_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Quote not found")
    return {"ok": True}


@api_router.get("/admin/stats", dependencies=[Depends(require_admin)])
async def admin_stats():
    products = await db.products.count_documents({})
    quotes_total = await db.quotes.count_documents({})
    quotes_new = await db.quotes.count_documents({"status": "new"})
    return {
        "products": products,
        "quotes_total": quotes_total,
        "quotes_new": quotes_new,
    }


# Wire up
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    await seed_products()


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
