"""BrightPath backend: serves the app and provides Google sign-in, profiles, and progress sync."""

import json
import os
import secrets
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from functools import wraps

from flask import Flask, abort, g, jsonify, redirect, request, send_from_directory, session, url_for

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def load_dotenv(path):
    """Load KEY=VALUE lines from a .env file without extra dependencies."""
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


load_dotenv(os.path.join(BASE_DIR, ".env"))

DB_PATH = os.environ.get("DATABASE_PATH", os.path.join(BASE_DIR, "brightpath.db"))
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "").strip()
GOOGLE_ENABLED = bool(GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET)
_allow_test = os.environ.get("ALLOW_TEST_LOGIN", "").strip().lower()
if _allow_test in ("1", "true", "yes", "on"):
    TEST_LOGIN_ENABLED = True
elif _allow_test in ("0", "false", "no", "off"):
    TEST_LOGIN_ENABLED = False
else:
    TEST_LOGIN_ENABLED = not GOOGLE_ENABLED
TEST_GOOGLE_ID = "test:student"
TEST_EMAIL = "test.student@brightpath.app"
TEST_NAME = "Test Student"
BLOCKED_EXTENSIONS = {".py", ".db", ".md", ".txt", ".env", ".sh", ".sqlite", ".sqlite3", ".pyc", ".toml", ".cfg", ".ini"}


def get_secret_key():
    env_key = os.environ.get("SECRET_KEY", "").strip()
    if env_key:
        return env_key
    key_path = os.path.join(BASE_DIR, ".flask_secret")
    if os.path.exists(key_path):
        with open(key_path, encoding="utf-8") as handle:
            saved = handle.read().strip()
        if saved:
            return saved
    generated = secrets.token_hex(32)
    with open(key_path, "w", encoding="utf-8") as handle:
        handle.write(generated)
    return generated


app = Flask(__name__)
app.config["SECRET_KEY"] = get_secret_key()
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


# ---------------------------------------------------------------- database


def connect_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    with connect_db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                google_id TEXT NOT NULL UNIQUE,
                email TEXT,
                name TEXT NOT NULL,
                picture TEXT,
                is_guest INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS attempts (
                user_id INTEGER NOT NULL,
                id TEXT NOT NULL,
                test_id TEXT NOT NULL,
                title TEXT NOT NULL,
                date TEXT NOT NULL,
                score INTEGER NOT NULL,
                total INTEGER NOT NULL,
                payload TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (user_id, id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )


def get_db():
    if "db" not in g:
        g.db = connect_db()
    return g.db


@app.teardown_appcontext
def close_db(_error=None):
    connection = g.pop("db", None)
    if connection is not None:
        connection.close()


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


# ---------------------------------------------------------------- auth helpers


def user_payload(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "picture": row["picture"],
        "is_guest": bool(row["is_guest"]),
        "is_test": str(row["google_id"]).startswith("test:"),
        "created_at": row["created_at"],
    }


def current_user():
    user_id = session.get("user_id")
    if not user_id:
        return None
    row = get_db().execute(
        "SELECT id, google_id, email, name, picture, is_guest, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    if row is None:
        session.pop("user_id", None)
        return None
    return row


def require_login(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        user = current_user()
        if user is None:
            return jsonify({"error": "not_signed_in"}), 401
        g.user = user
        return view(*args, **kwargs)

    return wrapper


def same_origin_only():
    """Block cross-site writes when a browser sends an Origin header."""
    origin = request.headers.get("Origin")
    if not origin:
        return True
    host = request.headers.get("Host", "")
    return urllib.parse.urlparse(origin).netloc == host


def oauth_redirect_uri():
    configured = os.environ.get("GOOGLE_REDIRECT_URI", "").strip()
    if configured:
        return configured
    return url_for("google_callback", _external=True)


# ---------------------------------------------------------------- Google OAuth


@app.get("/api/config")
def api_config():
    return jsonify({"google_enabled": GOOGLE_ENABLED, "test_login_enabled": TEST_LOGIN_ENABLED})


@app.get("/auth/google")
def google_login():
    if not GOOGLE_ENABLED:
        return redirect("/?auth_error=google_not_configured")
    state = secrets.token_urlsafe(24)
    session["oauth_state"] = state
    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": oauth_redirect_uri(),
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "online",
        "prompt": "select_account",
    }
    return redirect("https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params))


@app.get("/auth/google/callback")
def google_callback():
    if not GOOGLE_ENABLED:
        return redirect("/?auth_error=google_not_configured")
    if request.args.get("error"):
        return redirect("/?auth_error=google_denied")
    expected_state = session.pop("oauth_state", None)
    if not expected_state or request.args.get("state") != expected_state:
        return redirect("/?auth_error=state_mismatch")
    code = request.args.get("code")
    if not code:
        return redirect("/?auth_error=google_failed")
    try:
        token_body = urllib.parse.urlencode(
            {
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": oauth_redirect_uri(),
                "grant_type": "authorization_code",
            }
        ).encode()
        token_request = urllib.request.Request(
            "https://oauth2.googleapis.com/token",
            data=token_body,
            headers={"Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json"},
        )
        with urllib.request.urlopen(token_request, timeout=15) as response:
            token_data = json.loads(response.read().decode())
        access_token = token_data.get("access_token")
        if not access_token:
            return redirect("/?auth_error=google_failed")
        info_request = urllib.request.Request(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": "Bearer " + access_token, "Accept": "application/json"},
        )
        with urllib.request.urlopen(info_request, timeout=15) as response:
            info = json.loads(response.read().decode())
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ValueError, OSError):
        return redirect("/?auth_error=google_failed")

    google_id = str(info.get("sub") or "").strip()
    if not google_id:
        return redirect("/?auth_error=google_failed")
    email = (info.get("email") or "").strip() or None
    name = (info.get("name") or info.get("given_name") or email or "Student").strip()
    picture = (info.get("picture") or "").strip() or None

    connection = get_db()
    row = connection.execute("SELECT id FROM users WHERE google_id = ?", (google_id,)).fetchone()
    if row is not None:
        user_id = row["id"]
        connection.execute(
            "UPDATE users SET email = ?, name = ?, picture = ? WHERE id = ?",
            (email, name, picture, user_id),
        )
    else:
        cursor = connection.execute(
            "INSERT INTO users (google_id, email, name, picture, is_guest, created_at) VALUES (?, ?, ?, ?, 0, ?)",
            (google_id, email, name, picture, now_iso()),
        )
        user_id = cursor.lastrowid
    connection.commit()
    session.clear()
    session["user_id"] = user_id
    return redirect("/")


@app.post("/api/guest")
def guest_login():
    if not same_origin_only():
        return jsonify({"error": "bad_origin"}), 403
    body = request.get_json(silent=True) or {}
    name = str(body.get("name") or "Student").strip()[:60] or "Student"
    connection = get_db()
    cursor = connection.execute(
        "INSERT INTO users (google_id, email, name, picture, is_guest, created_at) VALUES (?, NULL, ?, NULL, 1, ?)",
        ("guest:" + secrets.token_hex(16), name, now_iso()),
    )
    connection.commit()
    session.clear()
    session["user_id"] = cursor.lastrowid
    row = connection.execute(
        "SELECT id, google_id, email, name, picture, is_guest, created_at FROM users WHERE id = ?", (cursor.lastrowid,)
    ).fetchone()
    return jsonify({"user": user_payload(row)}), 201


GRADE4_DEMO_SPECS = [
    ("single", "B", "Decimals"), ("single", "C", "Time"), ("single", "B", "Data"), ("single", "D", "Geometry"),
    ("parts", ["B", "A"], "Decimals"), ("single", "C", "Division"), ("single", "C", "Place value"), ("multi", ["A", "C"], "Geometry"),
    ("single", "B", "Money"), ("single", "B", "Angles"), ("parts", ["A", "B"], "Fractions"), ("single", "D", "Measurement"),
    ("multi", ["A", "C"], "Fractions"), ("text", "6.25", "Money"), ("single", "C", "Measurement"), ("single", "C", "Decimals"),
    ("single", "D", "Patterns"), ("single", "B", "Decimals"), ("multi", ["A", "C"], "Data"), ("single", "C", "Estimation"),
    ("single", "A", "Rounding"), ("single", "D", "Multiplication"), ("parts", ["A", "B"], "Geometry"), ("single", "B", "Division"),
    ("single", "C", "Data"), ("single", "A", "Multiplication"), ("parts", ["B", "C", "A"], "Angles"), ("single", "B", "Money"),
    ("single", "C", "Fractions"), ("parts", ["more than", "less than"], "Fractions"), ("single", "D", "Geometry"), ("single", "A", "Place value"),
]


def demo_attempt(attempt_id, created_at, wrong_indices):
    results = []
    for i, (kind, answer, topic) in enumerate(GRADE4_DEMO_SPECS):
        wrong = i in wrong_indices and kind == "single"
        if wrong:
            selected = next(letter for letter in "ABCDE" if letter != answer)
        else:
            selected = list(answer) if isinstance(answer, list) else answer
        results.append({"id": f"grade4-{i + 1}", "topic": topic, "selected": selected, "correct": not wrong})
    return {
        "id": attempt_id,
        "testId": "grade4-pdf-v1",
        "title": "Grade 4 Math · Skills Assessment",
        "date": created_at.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        "results": results,
        "score": sum(1 for r in results if r["correct"]),
        "total": len(results),
    }


def seed_test_attempts(connection, user_id):
    """Give a new test profile a little demo history so progress pages can be checked."""
    existing = connection.execute("SELECT COUNT(*) AS c FROM attempts WHERE user_id = ?", (user_id,)).fetchone()["c"]
    if existing:
        return
    now = datetime.now(timezone.utc)
    for attempt_id, days_ago, wrong in (
        ("demo-grade4-1", 1, {1, 5, 6, 14, 15, 20}),
        ("demo-grade4-2", 3, {0, 2, 3, 8, 9, 16, 17, 19, 21, 23}),
    ):
        attempt = demo_attempt(attempt_id, now - timedelta(days=days_ago), wrong)
        connection.execute(
            "INSERT INTO attempts (user_id, id, test_id, title, date, score, total, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (user_id, attempt["id"], attempt["testId"], attempt["title"], attempt["date"], attempt["score"], attempt["total"], json.dumps(attempt, separators=(",", ":")), now_iso()),
        )


@app.get("/auth/test")
def test_login():
    """Development bypass: sign in as a reusable test profile without Google."""
    if not TEST_LOGIN_ENABLED:
        return redirect("/?auth_error=test_disabled")
    connection = get_db()
    row = connection.execute("SELECT id FROM users WHERE google_id = ?", (TEST_GOOGLE_ID,)).fetchone()
    if row is not None:
        user_id = row["id"]
        connection.execute("UPDATE users SET email = ?, name = ?, is_guest = 0 WHERE id = ?", (TEST_EMAIL, TEST_NAME, user_id))
    else:
        cursor = connection.execute(
            "INSERT INTO users (google_id, email, name, picture, is_guest, created_at) VALUES (?, ?, ?, NULL, 0, ?)",
            (TEST_GOOGLE_ID, TEST_EMAIL, TEST_NAME, now_iso()),
        )
        user_id = cursor.lastrowid
    connection.commit()
    seed_test_attempts(connection, user_id)
    connection.commit()
    session.clear()
    session["user_id"] = user_id
    return redirect("/")


@app.post("/api/logout")
def logout():
    if not same_origin_only():
        return jsonify({"error": "bad_origin"}), 403
    session.clear()
    return jsonify({"ok": True})


@app.get("/api/me")
@require_login
def api_me():
    return jsonify({"user": user_payload(g.user)})


@app.patch("/api/me")
@require_login
def api_update_me():
    if not same_origin_only():
        return jsonify({"error": "bad_origin"}), 403
    body = request.get_json(silent=True) or {}
    name = str(body.get("name") or "").strip()
    if not name or len(name) > 60:
        return jsonify({"error": "invalid_name", "message": "Enter a name with 1 to 60 characters."}), 400
    connection = get_db()
    connection.execute("UPDATE users SET name = ? WHERE id = ?", (name, g.user["id"]))
    connection.commit()
    row = connection.execute(
        "SELECT id, google_id, email, name, picture, is_guest, created_at FROM users WHERE id = ?", (g.user["id"],)
    ).fetchone()
    return jsonify({"user": user_payload(row)})


# ---------------------------------------------------------------- attempts (progress sync)


def attempt_from_row(row):
    try:
        data = json.loads(row["payload"])
    except ValueError:
        data = {}
    if not isinstance(data, dict):
        data = {}
    data.setdefault("id", row["id"])
    data.setdefault("testId", row["test_id"])
    data.setdefault("title", row["title"])
    data.setdefault("date", row["date"])
    return data


@app.get("/api/attempts")
@require_login
def list_attempts():
    rows = get_db().execute(
        "SELECT * FROM attempts WHERE user_id = ? ORDER BY date ASC", (g.user["id"],)
    ).fetchall()
    return jsonify([attempt_from_row(row) for row in rows])


@app.post("/api/attempts")
@require_login
def save_attempt():
    if not same_origin_only():
        return jsonify({"error": "bad_origin"}), 403
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "invalid_body"}), 400
    attempt_id = str(body.get("id") or "").strip()[:64]
    test_id = str(body.get("testId") or "").strip()[:120]
    title = str(body.get("title") or "").strip()[:200]
    results = body.get("results")
    score = body.get("score")
    total = body.get("total")
    date = str(body.get("date") or now_iso())[:64]
    if not attempt_id or not test_id or not title or not isinstance(results, list):
        return jsonify({"error": "invalid_attempt"}), 400
    if not isinstance(score, int) or not isinstance(total, int) or score < 0 or total < 0 or total > 500:
        return jsonify({"error": "invalid_score"}), 400
    payload = json.dumps(body, separators=(",", ":"))
    if len(payload) > 200_000:
        return jsonify({"error": "attempt_too_large"}), 413
    connection = get_db()
    connection.execute(
        """
        INSERT INTO attempts (user_id, id, test_id, title, date, score, total, payload, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, id) DO UPDATE SET
            test_id = excluded.test_id,
            title = excluded.title,
            date = excluded.date,
            score = excluded.score,
            total = excluded.total,
            payload = excluded.payload,
            updated_at = excluded.updated_at
        """,
        (g.user["id"], attempt_id, test_id, title, date, score, total, payload, now_iso()),
    )
    connection.commit()
    return jsonify({"attempt": body}), 201


# ---------------------------------------------------------------- static app


@app.get("/")
def index():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/<path:filename>")
def static_files(filename):
    parts = filename.split("/")
    if any(part.startswith(".") for part in parts):
        abort(404)
    extension = os.path.splitext(filename)[1].lower()
    if extension in BLOCKED_EXTENSIONS:
        abort(404)
    return send_from_directory(BASE_DIR, filename)



init_db()

if __name__ == "__main__":
    port = int(os.environ.get("BRIGHTPATH_PORT", "5050"))
    app.run(host="127.0.0.1", port=port, debug=False)
