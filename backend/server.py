from fastapi import FastAPI, APIRouter, File, UploadFile, HTTPException
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
import logging
import shutil
import json
import re
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Optional
import uuid
from datetime import datetime, timezone

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ROOT_DIR = Path(__file__).parent
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
POSTS_FILE = ROOT_DIR / "posts.json"

load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'test_database')

client = None
db = None

# Local Storage Helper (when DB is down)
def load_local_posts():
    if POSTS_FILE.exists():
        try:
            with open(POSTS_FILE, 'r') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error loading local posts: {e}")
            return []
    return []

def save_local_posts(posts):
    try:
        with open(POSTS_FILE, 'w') as f:
            json.dump(posts, f, indent=4)
    except Exception as e:
        logger.error(f"Error saving local posts: {e}")

# Initial load
_memory_blog_posts = load_local_posts()

async def check_db():
    global db, client
    try:
        temp_client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=1000)
        await temp_client.server_info()
        client = temp_client
        db = client[db_name]
        logger.info("Conectado a MongoDB correctamente.")
    except Exception as e:
        logger.warning(f"No se pudo conectar a MongoDB: {e}. Usando posts.json para persistencia.")
        client = None
        db = None

app = FastAPI()

@app.on_event("startup")
async def startup_event():
    await check_db()

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
api_router = APIRouter(prefix="/api")

# Define Models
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
    views: int = 0

class BlogPostCreate(BaseModel):
    title: str
    description: str
    content: str = ""
    category: str
    image: str
    tags: List[str] = []
    password: str

class BlogPostUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    image: Optional[str] = None
    tags: Optional[List[str]] = None
    password: str

@api_router.get("/blog", response_model=List[BlogPost])
async def get_blog_posts():
    if db is None:
        return _memory_blog_posts
    try:
        posts = await db.blog_posts.find({}, {"_id": 0}).sort("date", -1).to_list(100)
        return posts
    except Exception:
        return _memory_blog_posts

@api_router.post("/blog", response_model=BlogPost)
async def create_blog_post(input: BlogPostCreate):
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "evolvance2025")
    if input.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")
    
    slug = input.title.lower().replace(" ", "-").replace("á", "a").replace("é", "e").replace("í", "i").replace("ó", "o").replace("ú", "u").replace("ñ", "n")
    slug = re.sub(r'[^a-z0-9-]', '', slug)
    
    post_obj = BlogPost(
        title=input.title,
        description=input.description,
        content=input.content,
        category=input.category,
        image=input.image,
        slug=slug,
        tags=input.tags,
        views=0
    )
    
    doc = post_obj.model_dump()
    if db is None:
        _memory_blog_posts.insert(0, doc)
        save_local_posts(_memory_blog_posts)
        return post_obj

    try:
        await db.blog_posts.insert_one(doc)
        return post_obj
    except Exception as e:
        logger.error(f"Error al insertar en DB: {e}")
        _memory_blog_posts.insert(0, doc)
        save_local_posts(_memory_blog_posts)
        return post_obj

@api_router.put("/blog/{post_id}", response_model=BlogPost)
async def update_blog_post(post_id: str, input: BlogPostUpdate):
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "evolvance2025")
    if input.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")

    update_data = input.model_dump(exclude_unset=True)
    update_data.pop('password', None)

    if 'title' in update_data:
        slug = update_data['title'].lower().replace(" ", "-").replace("á", "a").replace("é", "e").replace("í", "i").replace("ó", "o").replace("ú", "u").replace("ñ", "n")
        slug = re.sub(r'[^a-z0-9-]', '', slug)
        update_data['slug'] = slug

    if db is None:
        for i, post in enumerate(_memory_blog_posts):
            if post['id'] == post_id:
                _memory_blog_posts[i].update(update_data)
                save_local_posts(_memory_blog_posts)
                return _memory_blog_posts[i]
        raise HTTPException(status_code=404, detail="Post not found")

    try:
        result = await db.blog_posts.find_one_and_update(
            {"id": post_id},
            {"$set": update_data},
            return_document=True
        )
        if result:
            result.pop('_id', None)
            return result
        raise HTTPException(status_code=404, detail="Post not found")
    except Exception as e:
        logger.error(f"Error updating post: {e}")
        # Try memory as fallback
        for i, post in enumerate(_memory_blog_posts):
            if post['id'] == post_id:
                _memory_blog_posts[i].update(update_data)
                save_local_posts(_memory_blog_posts)
                return _memory_blog_posts[i]
        raise HTTPException(status_code=500, detail=str(e))

@api_router.delete("/blog/{post_id}")
async def delete_blog_post(post_id: str, password: str):
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "evolvance2025")
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")

    if db is None:
        global _memory_blog_posts
        initial_len = len(_memory_blog_posts)
        _memory_blog_posts = [p for p in _memory_blog_posts if p['id'] != post_id]
        if len(_memory_blog_posts) < initial_len:
            save_local_posts(_memory_blog_posts)
            return {"success": True}
        raise HTTPException(status_code=404, detail="Post not found")

    try:
        result = await db.blog_posts.delete_one({"id": post_id})
        if result.deleted_count > 0:
            return {"success": True}
        raise HTTPException(status_code=404, detail="Post not found")
    except Exception as e:
        logger.error(f"Error deleting post: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/blog/{post_id}/view")
async def register_view(post_id: str):
    if db is None:
        found = False
        for post in _memory_blog_posts:
            if post['id'] == post_id:
                post['views'] = post.get('views', 0) + 1
                found = True
                break
        if found:
            save_local_posts(_memory_blog_posts)
            return {"success": True}
        return {"error": "Post not found"}
    
    try:
        result = await db.blog_posts.find_one_and_update(
            {"id": post_id},
            {"$inc": {"views": 1}},
            return_document=True
        )
        return {"success": True} if result else {"error": "Post not found"}
    except Exception as e:
        return {"error": str(e)}

@api_router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")
    
    file_ext = Path(file.filename).suffix
    file_name = f"{uuid.uuid4()}{file_ext}"
    file_path = UPLOAD_DIR / file_name
    
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {"url": f"http://localhost:8000/uploads/{file_name}"}

app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    if client is not None:
        client.close()