# NammaVoice — integrated prototype

NammaVoice is a local civic-complaint prototype. Citizens can dictate or type a complaint in Kannada or English, review it, add a photo and a location, and save it to a local SQLite database.

## What is integrated

- Vanilla HTML/CSS/JavaScript frontend.
- Flask backend with SQLite persistence.
- Complaint create, list, detail, delete and demo-admin status-update APIs.
- Optional photo upload (JPG, PNG, WebP; maximum 5 MB).
- Local API CORS support for the included frontend server ports.
- Wispr Flow desktop dictation instructions in the report form.

**Wispr Flow note:** Wispr Flow is a desktop dictation application, not an embedded website SDK in this prototype. On Windows, its default push-to-talk shortcut is `Ctrl + Win`: focus the complaint text box, hold the shortcut while speaking, then release. The shortcut can be changed in Wispr Flow Settings → General → Shortcuts. Use the exact shortcut shown in the app if it differs. The report page also retains browser speech recognition as an optional fallback when supported.

## Run on Windows

### Easiest method

1. Install Python 3.10 or newer.
2. Double-click `start_nammavoice.bat` in this folder.
3. The script installs Flask if needed, opens the backend and frontend in separate terminal windows, and opens the browser.

### Manual method

Open two terminals in this folder.

Terminal 1 — backend:

```cmd
python -m pip install -r backend\requirements.txt
cd backend
python app.py
```

Terminal 2 — frontend:

```cmd
python -m http.server 5500
```

Open `http://127.0.0.1:5500` in Chrome or Edge. Check backend health at `http://127.0.0.1:5000/api/health`.

## Pages

- `index.html` — landing page
- `report.html` — complaint dictation/entry, photo and location, review and submit
- `dashboard.html` — complaints saved in the local database
- `admin.html` — demo reviewer page for status changes

## Data and limitations

- SQLite file is created automatically at `backend/database.db` on first run.
- Uploaded photos are stored under `backend/uploads/`.
- Data is local to the computer running the backend. To demo on another laptop, copy the whole project and run both servers there.
- The admin page has no authentication and is for prototype demonstration only.
- This does not connect to a municipal/government complaint system.
- GPS and photo metadata are supporting evidence, not proof of authenticity.
- AI classification, urgency recommendation, automatic image verification and a Wispr Flow SDK/API integration are not included in this package. Wispr Flow works as desktop dictation into the focused complaint field.
- Impact metrics are calculated from local records where possible. Average resolution time and ward coverage show as unavailable until reliable data exists.

## API endpoints

- `GET /api/health`
- `GET /api/stats/impact`
- `POST /api/complaints` — accepts the frontend multipart `data` field and optional `photo` file, as well as JSON
- `GET /api/complaints`
- `GET /api/complaints/<id>`
- `DELETE /api/complaints/<id>`
- `GET /api/admin/complaints`
- `PATCH /api/admin/complaints/<id>` — updates `status` to `pending`, `progress` or `resolved`
- `GET /api/uploads/<filename>` — serves an uploaded photo
