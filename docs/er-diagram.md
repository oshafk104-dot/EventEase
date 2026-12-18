# ER Diagram — Event Operations Portal

```mermaid
erDiagram
    VENUE ||--o{ SESSION : "hosts (venue_id)"
    SPEAKER ||--o{ SESSION : "assigned (speaker_id)"
    EVENT ||--o{ SESSION : "contains (event_id)"
    EVENT ||--o{ REGISTRATION : "has (event_id)"

    VENUE {
        bigint venue_id PK "auto-increment"
        varchar venue_code UK "unique, not null"
        varchar venue_name "not null"
        varchar city
        int capacity "not null > 0"
        varchar facilities
    }
    EVENT {
        bigint event_id PK
        varchar event_code UK "unique, not null"
        varchar event_name "not null"
        date start_date "not null"
        date end_date "not null"
        varchar event_status "not null"
        int event_capacity "not null > 0"
    }
    SPEAKER {
        bigint speaker_id PK
        varchar speaker_name "not null"
        varchar email UK "unique"
        varchar organisation
        varchar expertise
        varchar phone
    }
    SESSION {
        bigint session_id PK
        bigint event_id FK "not null"
        bigint venue_id FK "not null"
        bigint speaker_id FK "not null"
        varchar session_title "not null"
        datetime start_date_time "not null"
        datetime end_date_time "not null"
        int session_capacity "not null > 0"
    }
    REGISTRATION {
        bigint registration_id PK
        bigint event_id FK "not null"
        varchar attendee_name "not null"
        varchar attendee_email
        varchar phone
        date registration_date
        varchar registration_status "ACTIVE/CANCELLED/WAITLIST"
        varchar session_selection
    }
```

## Relationships (one-to-many)
- **EVENT 1 — \* SESSION** (event_id)
- **VENUE 1 — \* SESSION** (venue_id)
- **SPEAKER 1 — \* SESSION** (speaker_id)
- **EVENT 1 — \* REGISTRATION** (event_id)

All foreign keys use `ON DELETE RESTRICT`, preventing orphan deletes. Unique
constraints protect business identifiers (`venue_code`, `event_code`,
`speaker_email`); NOT NULL enforces mandatory fields; CHECK constraints guard
positivity and date ordering (enforced on MariaDB 11 / MySQL 8).
