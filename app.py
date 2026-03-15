import os
import re
import sqlite3
import datetime
from flask import Flask, send_from_directory, request, jsonify, abort
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DB_PATH = "securepath.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS quiz_results (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id  TEXT NOT NULL,
            score       INTEGER NOT NULL,
            total       INTEGER NOT NULL,
            category    TEXT NOT NULL,
            difficulty  TEXT NOT NULL,
            percentage  REAL NOT NULL,
            submitted_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()


init_db()

STUDENT_ID_RE = re.compile(r'^S\d{7}$', re.IGNORECASE)


@app.route("/")
def index():
    return send_from_directory("SecurePath", "homepage.html")


@app.route("/<path:path>")
def static_files(path):
    # Serve file directly if it exists
    full = os.path.join("SecurePath", path)
    if os.path.isfile(full):
        return send_from_directory("SecurePath", path)

    # Try adding .html extension (e.g. /quiz → quiz.html)
    full_html = os.path.join("SecurePath", path + ".html")
    if os.path.isfile(full_html):
        return send_from_directory("SecurePath", path + ".html")

    abort(404)


@app.route("/api/quiz/submit", methods=["POST"])
def submit_quiz():
    data = request.get_json(silent=True) or {}

    student_id = str(data.get("student_id", "")).strip().upper()
    if not STUDENT_ID_RE.match(student_id):
        return jsonify({"error": "Invalid student ID. Use format S followed by 7 digits (e.g. S2153900)."}), 400

    try:
        score = int(data["score"])
        total = int(data["total"])
        category = str(data.get("category", "all"))
        difficulty = str(data.get("difficulty", "all"))
    except (KeyError, ValueError, TypeError):
        return jsonify({"error": "Missing or invalid fields."}), 400

    if total <= 0:
        return jsonify({"error": "Total must be greater than zero."}), 400

    percentage = round((score / total) * 100, 1)
    submitted_at = datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

    conn = get_db()
    conn.execute(
        "INSERT INTO quiz_results (student_id, score, total, category, difficulty, percentage, submitted_at) VALUES (?,?,?,?,?,?,?)",
        (student_id, score, total, category, difficulty, percentage, submitted_at)
    )
    conn.commit()
    conn.close()

    return jsonify({
        "message": "Result saved.",
        "student_id": student_id,
        "score": score,
        "total": total,
        "percentage": percentage
    }), 201


@app.route("/api/quiz/results", methods=["GET"])
def get_results():
    student_filter = request.args.get("student_id", "").strip().upper()
    conn = get_db()
    if student_filter:
        rows = conn.execute(
            "SELECT * FROM quiz_results WHERE student_id = ? ORDER BY submitted_at DESC",
            (student_filter,)
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM quiz_results ORDER BY submitted_at DESC LIMIT 200"
        ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/quiz/results/summary", methods=["GET"])
def get_summary():
    conn = get_db()
    rows = conn.execute("""
        SELECT student_id,
               COUNT(*) as attempts,
               ROUND(AVG(percentage), 1) as avg_score,
               MAX(percentage) as best_score,
               MAX(submitted_at) as last_attempt
        FROM quiz_results
        GROUP BY student_id
        ORDER BY last_attempt DESC
    """).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
