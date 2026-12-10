# Step 3 — Portfolio Admin Dashboard

Step 3 adds a private admin workspace to the existing React + Flask + MySQL portfolio.

## Included
- Admin login/logout using the existing bcrypt-backed Flask session authentication.
- CSRF token handling for all admin writes.
- Overview cards and recent security activity.
- Profile editor for personal, academic, contact, interests and activities fields.
- Add/edit/delete and publish/hide controls for skills and projects.
- New Journey and Achievements MySQL tables, public read-only endpoints, and protected admin CRUD endpoints.
- Public Journey and Achievements sections that read published records from the API.
- Responsive dashboard styling consistent with the portfolio's dark cosmic theme.

## Apply the database changes
Run from the `backend` folder after confirming the `.env` database settings:

```powershell
.\venv\Scripts\Activate.ps1
python init_db.py
```

The schema uses `CREATE TABLE IF NOT EXISTS`, so this is safe to run again. It creates the `journey` and `achievements` tables without deleting existing portfolio data.

## Create or confirm an admin account
If you have not already created one, run:

```powershell
python create_admin.py
```

Follow its prompts. The password is stored as a bcrypt hash, not plaintext.

## Start the backend
```powershell
python app.py
```

The API runs at `http://127.0.0.1:5000`.

## Start the frontend
Open a second terminal:

```powershell
cd ..\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Select the lock icon in the navigation or visit `http://localhost:5173/admin` to sign in.

## Admin API additions
- `GET /api/journey` — published Journey records
- `GET /api/achievements` — published Achievements records
- `GET/POST /api/admin/journey`
- `PUT/DELETE /api/admin/journey/<id>`
- `GET/POST /api/admin/achievements`
- `PUT/DELETE /api/admin/achievements/<id>`

All `/api/admin/*` content-management endpoints require an authenticated admin session. Mutating requests require the CSRF token returned by `GET /api/admin/csrf` in the `X-CSRFToken` header.

## Notes
- No fake GitHub links, credential links, awards, or journey events are added. Enter real details through the dashboard.
- Keep `.env` private and do not commit it.


## Certificate uploads (Achievements)

The Achievements editor now accepts certificate files in PDF, PNG, JPG/JPEG, and WEBP formats (maximum request size: 8 MB). On the public portfolio, a **View certificate** button opens an in-page viewer; PDFs are displayed in an embedded document viewer and images are displayed as images. A credential URL can still be used when you do not have a local certificate file.

### Apply the database update

From the `backend` folder, activate your existing virtual environment and run:

```powershell
python init_db.py
```

This is safe to rerun. It creates any missing tables and adds `certificate_file_url` to an existing `achievements` table without deleting existing achievement records.

### Upload a certificate

1. Open `/admin` and sign in.
2. Choose **Achievements** and click **Add Achievement** (or edit an existing entry).
3. Complete the title and other details.
4. Choose a PDF or image in **Upload certificate**.
5. Save. The uploaded file is stored under `backend/uploads/certificates/` and its URL is saved in MySQL.
6. Visit the public Achievements section and click **View certificate**.

Keep the `backend/uploads/certificates/` folder when backing up or moving the project; the database stores the file URL, while the actual certificate bytes are stored in that folder.


## Contact section and message inbox

The public portfolio now has a Contact section with a contact form and optional email, phone, WhatsApp, GitHub, LinkedIn, and location details. The admin dashboard has two new pages: **Contact details** (edit the public links) and **Messages** (read, mark read/unread, delete, or reply to submissions using your email app).

Every valid contact form submission is saved in MySQL, even when SMTP is not configured. To also receive an email notification, copy `backend/.env.example` to `backend/.env` (or update your existing `.env`) and configure: `CONTACT_NOTIFY_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`. For Gmail, use `smtp.gmail.com`, port `587`, your Gmail address as `SMTP_USER` and `SMTP_FROM`, and a Google App Password as `SMTP_PASSWORD` (not your normal Gmail password). Keep `.env` private and never commit it.

After updating the project, run `python init_db.py` from `backend` to create the contact tables. Restart Flask and Vite. Open `/admin`, then set your public details under **Contact details**. Contact form submissions appear under **Messages**.
