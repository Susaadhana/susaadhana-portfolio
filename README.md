# ✨ Susaadhana — A Universe of Ideas

<p align="center">
  <strong>A personal portfolio showcasing creativity, technology, projects, achievements and professional growth.</strong>
</p>

<p align="center">
  Built with React, Flask and MySQL.
</p>

---

## 🌌 About the Project

**Susaadhana — A Universe of Ideas** is a full-stack personal portfolio designed to present my technical skills, projects, experiences, achievements and learning journey.

The application includes a public portfolio website and a secure administration dashboard (CMS) that allows the owner to manage website content without modifying the source code.

### Key Highlights

- Modern, responsive portfolio design.
- Cosmic-inspired visual theme.
- Secure administrator authentication.
- Dynamic content management.
- Certificate upload and viewing.
- Contact form with message management.
- Journey and achievement tracking.
- Email notifications through SMTP.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Python, Flask |
| Database | MySQL |
| ORM | SQLAlchemy |
| Authentication | Password hashing, sessions |
| Security | CSRF protection, rate limiting, server-side authorization |
| Email | SMTP |
| Version Control | Git, GitHub |

---

## 🚀 Features

### 1. Public Portfolio

- Introduction and personal profile.
- About Me section.
- Technical skills.
- Projects and project descriptions.
- Education and experience.
- Personal journey and milestones.
- Achievements and certifications.
- Contact information and social links.
- Contact form.

### 2. Admin Dashboard

A protected administration panel for managing portfolio content.

| Module | Functionality |
|---|---|
| Dashboard | Overview of portfolio content |
| Profile | Update personal information |
| Skills | Add, edit and delete skills |
| Projects | Manage project details and links |
| Experience | Manage professional experience |
| Journey | Update personal milestones |
| Achievements | Manage achievements and certificates |
| Contact Details | Update email, phone and social links |
| Messages | View and manage visitor messages |

### 3. Certificate Management

- Upload certificates.
- Support PDF and image certificates.
- View certificates through the public portfolio.
- Replace or manage existing certificates.

### 4. Contact Management

- Collect visitor messages.
- Store messages in MySQL.
- View messages through the admin dashboard.
- Mark messages as read or unread.
- Delete unwanted messages.
- Send email notifications when SMTP is configured.

### 5. Security

- Password hashing.
- Server-side authorization.
- Secure session cookies.
- CSRF protection.
- Login rate limiting.
- Security event logging.

---

## 💻 Requirements

Install the following before running the project:

- Node.js 20 or later.
- Python 3.11 or later.
- MySQL 8 or later.
- Git.
- VS Code or another suitable IDE.

XAMPP can be used for local MySQL development.

---

## ⚙️ Installation and Setup

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd susaadhana-portfolio
```

### Step 2: Configure the Database

Open phpMyAdmin or MySQL and execute:

```sql
CREATE DATABASE susaadhana_portfolio
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### Step 3: Configure the Backend

Open a terminal inside the `backend` directory.

Create a virtual environment:

```powershell
py -m venv .venv
```

Activate it:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Create the environment configuration file:

```powershell
copy .env.example .env
```

Open `backend/.env` and configure your database credentials and a strong random secret key.

Example database URL:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@127.0.0.1:3306/susaadhana_portfolio
```

Replace the example credentials with your actual MySQL credentials.

### Step 4: Create the Admin Account

Run:

```powershell
py create_admin.py
```

Follow the instructions to create your administrator username and password.

### Step 5: Start the Backend

Run:

```powershell
py run.py
```

Backend development server:

```text
http://127.0.0.1:5000
```

### Step 6: Configure the Frontend

Open another terminal inside the `frontend` directory.

Install dependencies:

```powershell
npm install
```

Create the frontend environment file:

```powershell
copy .env.example .env
```

Start the development server:

```powershell
npm run dev
```

Frontend development server:

```text
http://localhost:5173
```

---

## 🔐 Admin Access

Open:

```text
http://localhost:5173/admin
```

Sign in using the administrator credentials created during setup.

The administration dashboard allows the owner to manage portfolio content.

**Security note:** Hiding the admin URL does not provide security. All administrative operations must be protected through backend authentication and authorization.

---

## 📧 Email Configuration

Email notifications are optional.

Configure the following variables inside `backend/.env`:

```env
MAIL_SERVER=
MAIL_PORT=
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_DEFAULT_SENDER=
ALERT_EMAIL=
```

Use valid SMTP credentials.

For Gmail, use a Google App Password rather than your regular account password.

If SMTP is not configured, security events are still stored in the database and can be viewed through the administration dashboard.

---

## 🌍 Deployment

The application is designed to support online deployment.

### Planned Hosting Architecture

| Component | Hosting Platform |
|---|---|
| React Frontend | Vercel |
| Flask Backend | Railway |
| MySQL Database | Managed MySQL hosting |
| Certificate Storage | Persistent object storage |

### Production Requirements

Before deploying:

- Use a managed MySQL database.
- Use Gunicorn or another production WSGI server.
- Set `FLASK_DEBUG=0`.
- Enable secure session cookies.
- Use HTTPS.
- Configure `FRONTEND_ORIGIN`.
- Generate a strong, unique `SECRET_KEY`.
- Never upload `.env` files to GitHub.
- Configure persistent certificate storage.
- Configure and test SMTP delivery.
- Enable database backups and monitoring.

**Important:** The local Flask development server must not be used in production.

Deployment configuration and environment variables must be completed before the application is published.

---

## 📁 Project Structure

```text
susaadhana-portfolio/
│
├── backend/
│   ├── app/
│   │   ├── models.py
│   │   ├── routes/
│   │   ├── security/
│   │   └── services/
│   │
│   ├── uploads/
│   ├── app.py
│   ├── config.py
│   ├── create_admin.py
│   ├── db.py
│   ├── init_db.py
│   ├── requirements.txt
│   └── run.py
│
├── database/
│   └── schema.sql
│
├── frontend/
│   ├── src/
│   │   ├── admin/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── README.md
└── STEP3-ADMIN-README.md
```

---

## 🌱 Initial Portfolio Content

The database includes starter content based on the portfolio brief:

- Personal profile information.
- Technical skill groups.
- Project placeholders.
- Journey entries.
- Achievement records.

Review and update all names, descriptions, dates, links, images and contact information through the admin dashboard before publishing.

---

## 🔒 Environment and Security

Never commit the following files or information:

- `.env` files.
- Database passwords.
- SMTP passwords.
- Secret keys.
- Private administrator credentials.
- Private certificate files.

Use `.env.example` files containing placeholder values to document the required configuration.

---

## 🎯 Project Goal

The goal of this project is to build a professional digital identity that brings together technical knowledge, creativity, personal growth and achievements in one accessible platform.

It is designed to grow alongside my learning journey and future professional experiences.

---

<p align="center">
  <strong>Made with passion, creativity and curiosity by Susaadhana Adigopula.</strong>
</p>

<p align="center">
  ✨ Turning ideas into experiences. Building one milestone at a time. ✨
</p>
