
from flask import Flask, request, jsonify
from flask_cors import CORS
from database import get_db_connection, initialize_database

app = Flask(__name__)
CORS(app)

# Create the entries table if it doesn't exist
initialize_database()


@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to the Esoterica API!",
        "status": "Backend is running",
        "database": "PostgreSQL"
    })


# Get all entries
@app.route("/api/entries", methods=["GET"])
def get_entries():
    with get_db_connection() as connection:
        entries = connection.execute(
            "SELECT * FROM entries ORDER BY created_at DESC"
        ).fetchall()

    return jsonify(entries)


# Add a new entry
@app.route("/api/entries", methods=["POST"])
def add_entry():
    data = request.get_json()

    required_fields = ["id", "collection_id", "subcategory", "title"]

    if not data or any(not data.get(field) for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    with get_db_connection() as connection:
        connection.execute("""
            INSERT INTO entries (
                id, collection_id, subcategory, title,
                image, creator, genre, status, rating,
                notes, created_at
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            data["id"],
            data["collection_id"],
            data["subcategory"],
            data["title"],
            data.get("image", ""),
            data.get("creator", ""),
            data.get("genre", ""),
            data.get("status", ""),
            data.get("rating"),
            data.get("notes", ""),
            data.get("created_at")
        ))

    return jsonify({"message": "Entry added successfully"}), 201


# Update an entry
@app.route("/api/entries/<entry_id>", methods=["PUT"])
def update_entry(entry_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "Missing request body"}), 400

    with get_db_connection() as connection:
        cursor = connection.execute("""
            UPDATE entries
            SET collection_id = %s,
                subcategory = %s,
                title = %s,
                image = %s,
                creator = %s,
                genre = %s,
                status = %s,
                rating = %s,
                notes = %s
            WHERE id = %s
        """, (
            data["collection_id"],
            data["subcategory"],
            data["title"],
            data.get("image", ""),
            data.get("creator", ""),
            data.get("genre", ""),
            data.get("status", ""),
            data.get("rating"),
            data.get("notes", ""),
            entry_id
        ))

        if cursor.rowcount == 0:
            return jsonify({"error": "Entry not found"}), 404

    return jsonify({"message": "Entry updated successfully"})


# Delete an entry
@app.route("/api/entries/<entry_id>", methods=["DELETE"])
def delete_entry(entry_id):
    with get_db_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM entries WHERE id = %s",
            (entry_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "Entry not found"}), 404

    return jsonify({"message": "Entry deleted successfully"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
