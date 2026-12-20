
import sqlite3

DATABASE = "esoterica.db"


def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_db_connection()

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
            rating REAL,
            notes TEXT,
            created_at INTEGER NOT NULL
        )
    """)

    connection.commit()
    connection.close()
