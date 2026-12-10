-- SUSAADHANA portfolio schema (MySQL 8 / MariaDB 10.6+)
-- Run with: python backend/init_db.py  (idempotent: uses IF NOT EXISTS)

CREATE TABLE IF NOT EXISTS profile (
  id                  TINYINT UNSIGNED PRIMARY KEY,           -- single-row table, always id = 1
  full_name           VARCHAR(120)  NOT NULL,
  headline            VARCHAR(160)  NOT NULL DEFAULT '',
  tagline             VARCHAR(160)  NOT NULL DEFAULT '',
  intro               TEXT          NOT NULL,
  about_text          TEXT          NOT NULL,
  college             VARCHAR(200)  NOT NULL DEFAULT '',
  location            VARCHAR(160)  NOT NULL DEFAULT '',
  degree              VARCHAR(160)  NOT NULL DEFAULT '',
  branch              VARCHAR(160)  NOT NULL DEFAULT '',
  year_of_study       VARCHAR(40)   NOT NULL DEFAULT '',
  semester            VARCHAR(40)   NOT NULL DEFAULT '',
  current_cgpa        VARCHAR(10)   NOT NULL DEFAULT '',
  expected_graduation VARCHAR(10)   NOT NULL DEFAULT '',
  tenth_score         VARCHAR(10)   NOT NULL DEFAULT '',
  twelfth_score       VARCHAR(10)   NOT NULL DEFAULT '',
  interests           JSON          NULL,                     -- list of strings
  activities          JSON          NULL,                     -- list of strings
  career_goal         TEXT          NOT NULL,
  email               VARCHAR(190)  NOT NULL DEFAULT '',
  github_url          VARCHAR(255)  NOT NULL DEFAULT '',
  linkedin_url        VARCHAR(255)  NOT NULL DEFAULT '',
  updated_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skills (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category    VARCHAR(80)  NOT NULL,
  name        VARCHAR(80)  NOT NULL,
  note        VARCHAR(160) NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0,
  is_visible  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_skills_category (category, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(120) NOT NULL,
  description   TEXT         NOT NULL,
  technologies  JSON         NULL,                              -- list of strings
  status        VARCHAR(60)  NOT NULL DEFAULT '',
  github_url    VARCHAR(255) NOT NULL DEFAULT '',              -- empty = not provided yet
  live_url      VARCHAR(255) NOT NULL DEFAULT '',              -- empty = no live demo
  image_url     VARCHAR(255) NOT NULL DEFAULT '',
  sort_order    INT          NOT NULL DEFAULT 0,
  is_visible    TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_projects_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admins (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username       VARCHAR(64)  NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,                          -- bcrypt, never plaintext
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at  TIMESTAMP    NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS security_events (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_type  VARCHAR(40)  NOT NULL,                             -- e.g. login_failed, login_success, logout
  username    VARCHAR(64)  NOT NULL DEFAULT '',
  ip_address  VARCHAR(45)  NOT NULL DEFAULT '',
  user_agent  VARCHAR(255) NOT NULL DEFAULT '',
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_security_created (created_at),
  INDEX idx_security_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS journey (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  organization VARCHAR(160) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  event_date VARCHAR(40) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_journey_order (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS achievements (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  issuer VARCHAR(160) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  achievement_date VARCHAR(40) NOT NULL DEFAULT '',
  credential_url VARCHAR(255) NOT NULL DEFAULT '',
  certificate_file_url VARCHAR(255) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_achievements_order (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS contact_info (
  id TINYINT UNSIGNED PRIMARY KEY,
  email VARCHAR(190) NOT NULL DEFAULT '',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  whatsapp_url VARCHAR(255) NOT NULL DEFAULT '',
  github_url VARCHAR(255) NOT NULL DEFAULT '',
  linkedin_url VARCHAR(255) NOT NULL DEFAULT '',
  location VARCHAR(160) NOT NULL DEFAULT '',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO contact_info (id, email, github_url, linkedin_url, location)
VALUES (1, '', '', '', '');

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status ENUM('unread','read') NOT NULL DEFAULT 'unread',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_messages_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
