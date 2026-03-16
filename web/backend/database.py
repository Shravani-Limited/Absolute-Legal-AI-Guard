import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Default to "db" hostname from docker-compose, but allow localhost for local dev
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/legal_ai_guard")

# Check if we are inside Docker (hostname 'db' resolves) or Local
if "db" in DATABASE_URL:
    print(f"🔌 Connecting to Database Container: {DATABASE_URL}")
else:
    print(f"🔌 Connecting to Local Database: {DATABASE_URL}")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
