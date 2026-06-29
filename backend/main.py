import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import mongodb
from app.api import endpoints

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    await mongodb.connect_to_mongo()
    try:
        from app.database import chroma
        chroma.init_chroma_db()
    except Exception as e:
        print(f"Failed to initialize ChromaDB during startup: {e}")
    yield
    # Shutdown actions
    await mongodb.close_mongo_connection()

app = FastAPI(
    title="AI Career GPS API",
    description="Backend API services for AI Career Navigation & Job Market Intelligence",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Route mounting
app.include_router(endpoints.router, prefix="/api")

@app.get("/")
def home():
    return {"message": "AI Career GPS API is running."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
