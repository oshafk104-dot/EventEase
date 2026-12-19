-- ============================================================================
-- Event Operations Portal - Database Schema (MySQL 8 / MariaDB 11, InnoDB)
-- LNT Construction - Internal Use
-- ============================================================================
USE event_ops;

-- ---------------------------------------------------------------------------
-- Drop existing objects (safe re-init during development)
-- ---------------------------------------------------------------------------
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS attendee_registration;
DROP TABLE IF EXISTS registration;
DROP TABLE IF EXISTS session;
DROP TABLE IF EXISTS speaker;
DROP TABLE IF EXISTS event;
DROP TABLE IF EXISTS venue;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- Venue: a place that can host many sessions at different times
-- ---------------------------------------------------------------------------
CREATE TABLE venue (
    venue_id     BIGINT       NOT NULL AUTO_INCREMENT,
    venue_code   VARCHAR(20)  NOT NULL,
    venue_name   VARCHAR(120) NOT NULL,
    address      VARCHAR(200),
    city         VARCHAR(80),
    capacity     INT          NOT NULL,
    facilities   VARCHAR(300),
    PRIMARY KEY (venue_id),
    UNIQUE KEY uk_venue_code (venue_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Event: contains multiple sessions and registrations
-- ---------------------------------------------------------------------------
CREATE TABLE event (
    event_id       BIGINT       NOT NULL AUTO_INCREMENT,
    event_code     VARCHAR(20)  NOT NULL,
    event_name     VARCHAR(150) NOT NULL,
    event_type     VARCHAR(60),
    start_date     DATE         NOT NULL,
    end_date       DATE         NOT NULL,
    description    VARCHAR(500),
    event_status   VARCHAR(20)  NOT NULL DEFAULT 'DRAFT',
    event_capacity INT          NOT NULL,
    PRIMARY KEY (event_id),
    UNIQUE KEY uk_event_code (event_code),
    CONSTRAINT chk_event_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_event_capacity CHECK (event_capacity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Speaker: can be assigned to many sessions
-- ---------------------------------------------------------------------------
CREATE TABLE speaker (
    speaker_id   BIGINT       NOT NULL AUTO_INCREMENT,
    speaker_name VARCHAR(120) NOT NULL,
    organisation VARCHAR(150),
    email        VARCHAR(120),
    phone        VARCHAR(20),
    expertise    VARCHAR(200),
    PRIMARY KEY (speaker_id),
    UNIQUE KEY uk_speaker_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Session: belongs to one event, scheduled at one venue with one speaker
-- ---------------------------------------------------------------------------
CREATE TABLE session (
    session_id      BIGINT       NOT NULL AUTO_INCREMENT,
    event_id        BIGINT       NOT NULL,
    venue_id        BIGINT       NOT NULL,
    speaker_id      BIGINT       NOT NULL,
    session_title   VARCHAR(150) NOT NULL,
    start_date_time DATETIME     NOT NULL,
    end_date_time   DATETIME     NOT NULL,
    session_capacity INT         NOT NULL,
    PRIMARY KEY (session_id),
    CONSTRAINT fk_session_event FOREIGN KEY (event_id)
        REFERENCES event (event_id) ON DELETE RESTRICT,
    CONSTRAINT fk_session_venue FOREIGN KEY (venue_id)
        REFERENCES venue (venue_id) ON DELETE RESTRICT,
    CONSTRAINT fk_session_speaker FOREIGN KEY (speaker_id)
        REFERENCES speaker (speaker_id) ON DELETE RESTRICT,
    CONSTRAINT chk_session_times CHECK (end_date_time > start_date_time),
    CONSTRAINT chk_session_capacity CHECK (session_capacity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Registration: for one event; session selection stored as text
-- ---------------------------------------------------------------------------
CREATE TABLE registration (
    registration_id    BIGINT       NOT NULL AUTO_INCREMENT,
    event_id           BIGINT       NOT NULL,
    attendee_name      VARCHAR(120) NOT NULL,
    attendee_email     VARCHAR(120),
    phone              VARCHAR(20),
    registration_date  DATE,
    registration_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    session_selection  VARCHAR(300),
    PRIMARY KEY (registration_id),
    CONSTRAINT fk_registration_event FOREIGN KEY (event_id)
        REFERENCES event (event_id) ON DELETE RESTRICT,
    CONSTRAINT chk_registration_status
        CHECK (registration_status IN ('ACTIVE','CANCELLED','WAITLIST'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Indexes to support lookups / timetable / capacity counts
-- ---------------------------------------------------------------------------
CREATE INDEX idx_session_event   ON session (event_id);
CREATE INDEX idx_session_venue   ON session (venue_id);
CREATE INDEX idx_session_speaker ON session (speaker_id);
CREATE INDEX idx_registration_event ON registration (event_id);
CREATE INDEX idx_event_status    ON event (event_status);
