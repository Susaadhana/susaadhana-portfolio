# Susaadhana — A Universe of Ideas

A full-stack personal portfolio starter with a public read-only website and a protected admin CMS.

## Stack
- Frontend: React + Vite + CSS
- Backend: Python Flask + SQLAlchemy
- Database: MySQL
- Security: password hashing, server-side authorization, session cookies, CSRF token, login rate limiting, security event logging
- Optional email alerts: SMTP

## Requirements
- Node.js 20+
- Python 3.11+
- MySQL 8+ (XAMPP is fine)

## 1. Database
Create a database in phpMyAdmin or MySQL:
```sql
CREATE DATABASE susaadhana_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
The backend creates tables automatically on first start.

## 2. Backend
Open a terminal in `backend/`:
```powershell
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Edit `backend/.env` with your MySQL username/password and a long random `SECRET_KEY`.
Set `DATABASE_URL` like:
`mysql+pymysql://root:YOUR_PASSWORD@127.0.0.1:3306/susaadhana_portfolio`

Create your first admin:
```powershell
py create_admin.py
```
Then start Flask:
```powershell
py run.py
```
Backend runs at `http://127.0.0.1:5000`.

## 3. Frontend
Open another terminal in `frontend/`:
```powershell
npm.cmd install
copy .env.example .env
npm.cmd run dev
```
Frontend runs at `http://localhost:5173`.

## First login
Use the admin username and password you created with `create_admin.py`.
The private admin route is `/admin`. A hidden URL is not security by itself: the backend enforces authentication on every admin operation.

## Email alerts
Configure `MAIL_SERVER`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_DEFAULT_SENDER`, and `ALERT_EMAIL` in `backend/.env`. If SMTP is not configured, login/security events are still stored in the database and visible in the admin dashboard.

## Before deploying online
- Use a managed MySQL database and a production WSGI server such as Gunicorn.
- Set `FLASK_DEBUG=0`, `SESSION_COOKIE_SECURE=1`, and HTTPS.
- Set `FRONTEND_ORIGIN` to the deployed frontend origin.
- Use a strong unique `SECRET_KEY`; never commit `.env`.
- Store uploads in persistent object storage for production.
- Configure SMTP and test delivery.
- Add backups, monitoring, and a custom domain.
- Do not use Flask's development server in production.

## Included starter content
The database seeds a starter profile, skill groups and project placeholders based on the portfolio brief. Review and update all text, dates, links, images and contact details from the admin CMS before publishing.
