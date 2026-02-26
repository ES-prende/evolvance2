from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'test_database')

_memory_status_checks: List[dict] = []
client = None
db = None

try:
    client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=1500)
    db = client[db_name]
except Exception:
    client = None
    db = None

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class BlogPost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    content: str = ""
    category: str
    image: str
    slug: str
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime("%d %b %Y"))
    tags: List[str] = []

class BlogPostCreate(BaseModel):
    title: str
    description: str
    content: str = ""
    category: str
    image: str
    tags: List[str] = []
    password: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

# Blog persistence in memory if DB is down
_memory_blog_posts: List[dict] = []

@api_router.get("/blog", response_model=List[BlogPost])
async def get_blog_posts():
    if db is None:
        return _memory_blog_posts
    posts = await db.blog_posts.find({}, {"_id": 0}).sort("date", -1).to_list(100)
    return posts

@api_router.post("/blog", response_model=BlogPost)
async def create_blog_post(input: BlogPostCreate):
    # Simple hardcoded password check for the demo/MVP
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "evolvance2025")
    if input.password != ADMIN_PASSWORD:
        from fastapi import HTTPException
        raise HTTPException(status_code=401, detail="Unauthorized: Incorrect password")
    
    # Generate slug from title
    slug = input.title.lower().replace(" ", "-").replace("á", "a").replace("é", "e").replace("í", "i").replace("ó", "o").replace("ú", "u").replace("ñ", "n")
    import re
    slug = re.sub(r'[^a-z0-9-]', '', slug)
    
    post_obj = BlogPost(
        title=input.title,
        description=input.description,
        content=input.content,
        category=input.category,
        image=input.image,
        slug=slug,
        tags=input.tags
    )
    
    doc = post_obj.model_dump()
    
    if db is None:
        _memory_blog_posts.insert(0, doc)
        return post_obj

    await db.blog_posts.insert_one(doc)
    return post_obj

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    if db is None:
        _memory_status_checks.append(doc)
        return status_obj

    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    if db is None:
        status_checks = list(_memory_status_checks)
    else:
        # Exclude MongoDB's _id field from the query results
        status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    if client is not None:
        client.close()