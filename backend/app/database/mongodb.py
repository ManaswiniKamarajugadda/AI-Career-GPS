import os
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/aicareergps")
DB_NAME = "aicareergps"

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    logger.info("Connecting to MongoDB...")
    try:
        # Use a short timeout of 2 seconds for server selection to detect offline DB fast
        db_instance.client = AsyncIOMotorClient(MONGODB_URL, serverSelectionTimeoutMS=2000)
        # Attempt to ping the database to verify connectivity
        await db_instance.client[DB_NAME].command("ping")
        db_instance.db = db_instance.client[DB_NAME]
        logger.info("Connected to MongoDB successfully.")
    except Exception as e:
        logger.error(f"Could not connect to MongoDB: {e}")
        db_instance.db = None
        db_instance.client = None
        # In case MongoDB is not running, we will log a warning and fall back to dummy/in-memory patterns for testing
        logger.warning("Application will fall back to mock operations if MongoDB is unavailable.")

async def close_mongo_connection():
    logger.info("Closing MongoDB connection...")
    if db_instance.client:
        db_instance.client.close()
        logger.info("MongoDB connection closed.")

def get_database():
    return db_instance.db
