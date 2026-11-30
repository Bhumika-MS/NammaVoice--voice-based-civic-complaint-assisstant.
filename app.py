"""NammaVoice prototype backend: Flask + SQLite.

Local prototype only. This service does not submit reports to a government system
and the demo admin routes do not provide authentication.
"""
from __future__ import annotations

import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from werkzeug.utils import secure_filename

from database import get_connection, init_db

ROOT = Path(__file__).resolve().parent
UPLOAD_DIR = ROOT / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_MIME_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}
ALLOWED_STATUSES = {"pending", "progress", "resolved"}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024 + 128 * 1024
init_db()


@app.after_request
def add_local_cors_headers(response):
    """Allow the separately hosted local frontend to call the local API."""
    origin = request.headers.get("Origin", "")
    allowed = {
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501",
    }
    if origin in allowed:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    return response


def _now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _parse_location(raw):
    if raw is None or raw == "":
        return None
    if isinstance(raw, (dict, list)):
        return raw
    try:
        parsed = json.loads(raw)
        return parsed
    except (TypeError, json.JSONDecodeError):
        return {"lat": None, "lng": None, "address": str(raw), "source": "manual"}


def _serialize(row):
    item = dict(row)
    status = str(item.get("status") or "pending").strip().lower()
    if status in {"in progress", "in_progress"}:
        status = "progress"
    if status not in ALLOWED_STATUSES:
        status = "pending"

    created_at = item.get("created_at")
    if created_at:
        created_at = str(created_at).replace(" ", "T", 1)
        if not created_at.endswith("Z") and "+" not in created_at:
            created_at += "Z"

    filename = item.get("photo_path")
    photo = None
    if filename:
        photo = {
            "name": item.get("photo_name") or Path(filename).name,
            "url": f"/api/uploads/{Path(filename).name}",
        }

    return {
        "id": str(item["id"]),
        "complaint_id": item["id"],
        "description": item.get("description") or "",
        "category": item.get("category") or "other",
        "language": item.get("language") or "en",
        "urgency": item.get("urgency") or "medium",
        "location": _parse_location(item.get("location")),
        "status": status,
        "createdAt": created_at,
        "photo": photo,
        "photoName": item.get("photo_name"),
        "evidenceStatus": item.get("evidence_status") or ("attached" if photo else "none"),
        "needsManualReview": bool(item.get("needs_manual_review", 1)),
        "submittedFrom": item.get("submitted_from") or "citizen-demo",
    }


def _request_fields():
    """Accept the frontend's multipart `data` field and ordinary JSON requests."""
    if request.is_json:
        data = request.get_json(silent=True) or {}
    else:
        raw = request.form.get("data")
        if raw:
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                return None, "The complaint data is not valid JSON."
        else:
            data = request.form.to_dict()
    if not isinstance(data, dict):
        return None, "Complaint data must be an object."
    return data, None


def _save_photo(upload):
    if upload is None or not upload.filename:
        return None, None
    extension = ALLOWED_MIME_TYPES.get(upload.mimetype)
    if not extension:
        raise ValueError("Photo must be JPG, PNG or WebP.")
    safe_original = secure_filename(upload.filename) or "evidence"
    filename = f"{uuid.uuid4().hex}{extension}"
    destination = UPLOAD_DIR / filename
    upload.save(destination)
    return safe_original, f"uploads/{filename}"


def _read_complaints(where="", params=()):
    conn = get_connection()
    query = "SELECT * FROM complaints "
    if where:
        query += where + " "
    query += "ORDER BY id DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [_serialize(row) for row in rows]


@app.errorhandler(413)
def request_too_large(_error):
    return jsonify({"status": "error", "message": "Photo is too large. Please use an image up to 5 MB."}), 413


@app.errorhandler(400)
def bad_request(_error):
    return jsonify({"status": "error", "message": "The request could not be processed."}), 400


@app.route("/")
def home():
    return "NammaVoice Backend is running!"


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "success", "message": "Backend is working!"})


@app.route("/api/stats/impact", methods=["GET"])
def impact_stats():
    conn = get_connection()
    row = conn.execute(
        """SELECT COUNT(*) AS total,
                  SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
                  AVG(CASE WHEN resolved_at IS NOT NULL
                           THEN julianday(resolved_at) - julianday(created_at) END) AS avg_days
           FROM complaints"""
    ).fetchone()
    conn.close()
    total = int(row["total"] or 0)
    resolved = int(row["resolved"] or 0)
    return jsonify({
        "complaintsFiled": total,
        "resolvedPercent": round((resolved / total) * 100) if total else 0,
        "avgResolutionDays": round(float(row["avg_days"]), 1) if row["avg_days"] is not None else None,
        # Ward mapping is not collected by this prototype, so do not invent a value.
        "wardsCovered": None,
    })


@app.route("/api/complaints", methods=["POST"])
def create_complaint():
    data, error = _request_fields()
    if error:
        return jsonify({"status": "error", "message": error}), 400
    description = str(data.get("description") or "").strip()
    if len(description) < 8:
        return jsonify({"status": "error", "message": "Complaint description must contain at least 8 characters."}), 400

    photo = request.files.get("photo")
    try:
        photo_name, photo_path = _save_photo(photo)
    except ValueError as exc:
        return jsonify({"status": "error", "message": str(exc)}), 400

    location = data.get("location")
    try:
        location_json = json.dumps(location, ensure_ascii=False) if location is not None else None
        conn = get_connection()
        cursor = conn.execute(
            """INSERT INTO complaints
               (description, category, language, location, status, urgency,
                photo_name, photo_path, evidence_status, needs_manual_review, submitted_from)
               VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)""",
            (
                description,
                str(data.get("category") or "other"),
                str(data.get("language") or "en"),
                location_json,
                str(data.get("urgency") or "medium").lower(),
                photo_name,
                photo_path,
                str(data.get("evidenceStatus") or ("needs_verification" if photo_path else "none")),
                1 if data.get("needsManualReview", not (photo_path and location)) else 0,
                str(data.get("submittedFrom") or "citizen-demo"),
            ),
        )
        complaint_id = cursor.lastrowid
        conn.commit()
        row = conn.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
        conn.close()
    except Exception:
        if photo_path:
            try:
                (ROOT / photo_path).unlink(missing_ok=True)
            except OSError:
                pass
        raise

    result = _serialize(row)
    result.update({"status": "success", "message": "Complaint saved in the local prototype database."})
    return jsonify(result), 201


@app.route("/api/complaints", methods=["GET"])
def get_complaints():
    return jsonify(_read_complaints())


@app.route("/api/admin/complaints", methods=["GET"])
def get_admin_complaints():
    # Demo review endpoint. It intentionally has no authentication.
    return jsonify(_read_complaints())


@app.route("/api/complaints/<int:complaint_id>", methods=["GET"])
def get_complaint_by_id(complaint_id):
    rows = _read_complaints("WHERE id = ?", (complaint_id,))
    if not rows:
        return jsonify({"status": "error", "message": "Complaint not found."}), 404
    return jsonify(rows[0])


def _update_status(complaint_id):
    data, error = _request_fields()
    if error:
        return jsonify({"status": "error", "message": error}), 400
    requested = str(data.get("status") or "").strip().lower()
    aliases = {"in progress": "progress", "in_progress": "progress"}
    new_status = aliases.get(requested, requested)
    if new_status not in ALLOWED_STATUSES:
        return jsonify({"status": "error", "message": "Status must be pending, progress or resolved."}), 400

    conn = get_connection()
    exists = conn.execute("SELECT id FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if exists is None:
        conn.close()
        return jsonify({"status": "error", "message": "Complaint not found."}), 404
    resolved_at = _now_iso() if new_status == "resolved" else None
    conn.execute(
        "UPDATE complaints SET status = ?, resolved_at = ? WHERE id = ?",
        (new_status, resolved_at, complaint_id),
    )
    conn.commit()
    conn.close()
    rows = _read_complaints("WHERE id = ?", (complaint_id,))
    return jsonify({"status": "success", "message": "Complaint status updated.", "complaint": rows[0]})


@app.route("/api/admin/complaints/<int:complaint_id>", methods=["PATCH", "PUT"])
def update_admin_complaint(complaint_id):
    return _update_status(complaint_id)


@app.route("/api/complaints/<int:complaint_id>", methods=["PUT", "PATCH"])
def update_complaint_status(complaint_id):
    return _update_status(complaint_id)


@app.route("/api/complaints/<int:complaint_id>", methods=["DELETE"])
def delete_complaint(complaint_id):
    conn = get_connection()
    row = conn.execute("SELECT photo_path FROM complaints WHERE id = ?", (complaint_id,)).fetchone()
    if row is None:
        conn.close()
        return jsonify({"status": "error", "message": "Complaint not found."}), 404
    conn.execute("DELETE FROM complaints WHERE id = ?", (complaint_id,))
    conn.commit()
    conn.close()
    if row["photo_path"]:
        (ROOT / row["photo_path"]).unlink(missing_ok=True)
    return jsonify({"status": "success", "message": "Complaint deleted.", "complaint_id": complaint_id})


@app.route("/api/uploads/<path:filename>", methods=["GET"])
def uploaded_photo(filename):
    return send_from_directory(UPLOAD_DIR, filename)


if __name__ == "__main__":
    host = os.environ.get("NAMMAVOICE_HOST", "127.0.0.1")
    port = int(os.environ.get("NAMMAVOICE_PORT", "5000"))
    app.run(host=host, port=port, debug=False)
