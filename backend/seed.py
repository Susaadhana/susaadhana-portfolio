"""Load the initial portfolio content. Only inserts into empty tables, so later admin edits are never overwritten.

Usage (from the backend folder):  python seed.py
Contains only details the owner supplied. Anything not supplied is left empty for the admin dashboard.
"""
import json

import pymysql

from config import Config

PROFILE = {
    "full_name": "Susaadhana Adigopula",
    "headline": "Aspiring Software Engineer",
    "tagline": "CSE Student | Creative Thinker",
    "intro": "Exploring technology, creating meaningful experiences and transforming ideas into practical solutions.",
    "about_text": (
        "I'm a second-year Computer Science and Engineering (Information Technology) student at "
        "SRM Institute of Science and Technology, Kattankulathur, Chennai. I enjoy turning ideas into "
        "working software, and I'm especially interested in generative AI development and cybersecurity."
    ),
    "college": "SRM Institute of Science and Technology (SRMIST)",
    "location": "Kattankulathur, Tamil Nadu",
    "degree": "Bachelor of Technology",
    "branch": "Computer Science and Engineering – Information Technology",
    "year_of_study": "2nd Year",
    "semester": "3rd Semester",
    "current_cgpa": "9.28",
    "expected_graduation": "2029",
    "tenth_score": "8.67",
    "twelfth_score": "9.54",
    "interests": ["GenAI development", "Cyber security", "Software development"],
    "activities": [
        "NSS Member",
        "Director of Student Affairs Discipline Committee",
        "German Language Learning",
        "Google Skills",
        "AutoCAD",
    ],
    "career_goal": "Software Engineer, with interests in Artificial Intelligence and Cybersecurity.",
    "email": "susaadhana7117@gmail.com",
    "github_url": "https://github.com/Susaadhana",
    "linkedin_url": "https://www.linkedin.com/in/susaadhana-adigopula-324102374/",
}

SKILLS = [
    ("Programming Languages", "C++", "", 1),
    ("Programming Languages", "Java", "", 2),
    ("Programming Languages", "Python", "Basics", 3),
    ("Frontend Development", "HTML", "", 1),
    ("Databases", "MySQL", "", 1),
    ("Development Tools", "Git and GitHub", "", 1),
]

PROJECTS = [
    {
        "title": "ACHIEVO",
        "description": "University Awards & Achievements Portal.",
        "technologies": ["Java", "Swing", "MySQL"],
        "status": "Academic project",
        "sort_order": 1,
    },
    {
        "title": "JOURNEO",
        "description": "Smart Travel Planning and Itinerary Management System.",
        "technologies": ["React", "Node.js", "Express"],
        "status": "Academic project",
        "sort_order": 2,
    },
    {
        "title": "Digital Pet Care System",
        "description": "An OOP-based project built in C++.",
        "technologies": ["C++"],
        "status": "Academic project",
        "sort_order": 3,
    },
    {
        "title": "Nyx",
        "description": "Personal AI Assistant.",
        "technologies": ["Python"],
        "status": "Academic project",
        "sort_order": 4,
    },
]


def _count(cur, table):
    cur.execute(f"SELECT COUNT(*) AS n FROM {table}")
    return cur.fetchone()["n"]


def main():
    conn = pymysql.connect(
        host=Config.DB_HOST, port=Config.DB_PORT, user=Config.DB_USER, password=Config.DB_PASSWORD,
        database=Config.DB_NAME, charset="utf8mb4", autocommit=True, cursorclass=pymysql.cursors.DictCursor,
    )
    try:
        with conn.cursor() as cur:
            if _count(cur, "profile") == 0:
                cols = ", ".join(["id"] + list(PROFILE))
                marks = ", ".join(["%s"] * (len(PROFILE) + 1))
                vals = [1] + [json.dumps(v) if isinstance(v, list) else v for v in PROFILE.values()]
                cur.execute(f"INSERT INTO profile ({cols}) VALUES ({marks})", vals)
                print("Profile seeded.")
            else:
                print("Profile already exists; skipped.")

            if _count(cur, "skills") == 0:
                cur.executemany(
                    "INSERT INTO skills (category, name, note, sort_order) VALUES (%s, %s, %s, %s)", SKILLS
                )
                print(f"{len(SKILLS)} skills seeded.")
            else:
                print("Skills already exist; skipped.")

            if _count(cur, "projects") == 0:
                cur.executemany(
                    "INSERT INTO projects (title, description, technologies, status, sort_order) "
                    "VALUES (%s, %s, %s, %s, %s)",
                    [(p["title"], p["description"], json.dumps(p["technologies"]), p["status"], p["sort_order"]) for p in PROJECTS],
                )
                print(f"{len(PROJECTS)} projects seeded (no GitHub or live links were invented).")
            else:
                print("Projects already exist; skipped.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
