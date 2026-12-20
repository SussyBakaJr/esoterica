
import os
import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

# Load environment variables from backend/.env
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")


def get_db_connection():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured.")

    connection = psycopg.connect(
        DATABASE_URL,
        row_factory=dict_row
    )

    return connection


def initialize_database():
    with get_db_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS entries (
                id TEXT PRIMARY KEY,
                collection_id TEXT NOT NULL,
                subcategory TEXT NOT NULL,
                title TEXT NOT NULL,
                image TEXT,
                creator TEXT,
                genre TEXT,
                status TEXT,
                rating DOUBLE PRECISION,
                notes TEXT,
                created_at BIGINT NOT NULL
            )
        """)
