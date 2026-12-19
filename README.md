# EventEase — Campus Event Operations Portal

## Local demo accounts

Sign in at the portal with either account.

| Workspace | Username | Password |
|---|---|---|
| Management | `admin` | `BmsceDemo2027!` |
| Attendee | `student` | `StudentDemo2027!` |

The attendee workspace shows published events and their timetables. The attendee
can register, view their own bookings and cancel or rebook them. Management
retains access to event, venue, speaker, session and registration administration.
The API enforces these permissions.

The student account is one shared local demo identity. Its bookings belong to
that account. Separate student accounts and self-service account creation are
not included. Configure the demo profile and credentials before starting the
backend using `PORTAL_STUDENT_USERNAME`, `PORTAL_STUDENT_PASSWORD`,
`PORTAL_STUDENT_NAME` and `PORTAL_STUDENT_EMAIL`. Administrator credentials
use `PORTAL_USERNAME` and `PORTAL_PASSWORD`.

Restart the backend and frontend after updating the source. The backend creates
the attendee ownership table and adds the session role column on startup.
The database account needs permission to create and alter these tables.
Back up existing data before a production migration.

For hosted use, set `PORTAL_REQUIRE_CONFIGURED_AUTH=true`, provide unique
administrator credentials and a unique student password of at least 12
characters, use HTTPS with secure cookies, and configure the allowed origins.
The attendee login is disabled in this mode until a non-demo password is set.
Use a managed identity system for real individual student accounts.

A full-stack web application to manage **venues, events, speakers, sessions and
attendee registrations** for conferences, workshops and internal events. Event
coordinators can schedule sessions, assign speakers and venues, register
attendees and monitor capacity — with automatic validation of venue/speaker
time clashes and event capacity.

> Sensitivity: **LNT Construction – Internal Use**

> New to this project? Start with [START HERE.md](START%20HERE.md) for the Windows setup, demo data, and presentation checklist.

---

## 1. Problem, Objective & Scope

| Item | Description |
|------|-------------|
| **Problem** | Coordinators juggle venues, sessions, speakers and registrations across tools, risking double-booked venues, speaker clashes and over-subscribed events. |
| **Objective** | A working Angular app that persists validated data in MySQL through Spring Boot REST APIs, demonstrating the full workflow end-to-end. |
| **Target users** | Event coordinators, venue administrators, speakers and attendees (represented as records). |
| **In scope** | Scheduling, capacity validation, CRUD for all entities, dashboard reporting. |
| **Out of scope** | Ticket payments, QR scanning, email campaigns and individual account provisioning. |

### Workflow
1. Create **Venues** (capacity, facilities) and **Speakers**.
2. Create an **Event** (code, dates, status, capacity policy).
3. **Schedule Sessions** against an event, a venue and a speaker → system rejects
   venue/speaker time overlaps and sessions outside the event date range.
4. **Register Attendees** → system enforces the event capacity policy; cancelled
   registrations stop counting toward active capacity.
5. Monitor everything from the **Dashboard** (counts, upcoming events, status mix).

---

## 2. Tech Stack

- **Frontend:** Angular 18 (standalone components, Reactive Forms, Angular Router, Angular HttpClient, Bootstrap 5)
- **Backend:** Spring Boot 2.7 (REST controllers → services → repositories), Spring Data JPA, Bean Validation
- **Database:** MySQL 8 / MariaDB 11 (InnoDB, foreign keys, unique & NOT NULL constraints)
- **Build/Test:** Maven, npm/Angular CLI, Postman, MySQL client

---

## 3. Project Structure

```
event-ops-portal/
├── backend/                 # Spring Boot Maven project
│   ├── pom.xml
│   └── src/main/java/com/lnt/eventops/
│       ├── entity/          # Venue, Event, Speaker, Session, Registration
│       ├── repository/      # Spring Data JPA repositories
│       ├── service/         # business rules (overlap, capacity, dates)
│       ├── controller/      # REST controllers (/api/*)
│       ├── payload/         # request DTOs + DashboardSummary
│       ├── exception/       # 404/409/400 handlers
│       └── config/          # CORS
├── frontend/                # Angular project
│   ├── src/app/
│   │   ├── models.ts, api-config.ts
│   │   ├── services/         # typed HttpClient services
│   │   ├── http-error.interceptor.ts
│   │   └── components/       # dashboard, venues, events, speakers, sessions, registrations, navbar, shared
│   └── package.json, angular.json, tsconfig*.json
├── db/
│   ├── init.sql            # create database + app user
│   ├── schema.sql          # DDL (tables, FKs, constraints)
│   └── sample-data.sql     # demo rows
├── postman/
│   └── EventOps-Portal.postman_collection.json
├── docs/
│   └── er-diagram.(svg|md) # ER diagram
└── scripts/
    └── api-test.sh         # end-to-end CRUD + business-rule checks
```

---

## 4. Database Setup (MySQL / MariaDB)

```bash
# 1. Start MySQL/MariaDB and create DB + user
mysql -u root -p < db/init.sql

# 2. Create schema (tables, FKs, constraints)
mysql -u eventuser -peventpass event_ops < db/schema.sql

# 3. (Optional) load demo data into a clean database
mysql -u eventuser -peventpass event_ops < db/sample-data.sql
```

The schema uses InnoDB, `AUTO_INCREMENT` primary keys, foreign keys
(`ON DELETE RESTRICT`), unique constraints on business identifiers
(`venue_code`, `event_code`, `speaker_email`), `NOT NULL` on mandatory columns,
`DECIMAL/DATE/DATETIME` types and `CHECK` constraints (enforced on MariaDB 11 / MySQL 8).

See `docs/er-diagram.svg` for the one-to-many relationships:
**Event 1—\* Session**, **Venue 1—\* Session**, **Speaker 1—\* Session**,
**Event 1—\* Registration**.

---

## 5. Backend (Spring Boot)

```bash
cd backend
export JAVA_HOME=/path/to/jdk-11     # Java 11+ required
mvn clean package -DskipTests
java -jar target/event-ops-portal-1.0.0.jar
# API available at http://localhost:8080/api
```

`application.properties` connects to `jdbc:mysql://localhost:3306/event_ops`
(user `eventuser` / `eventpass`). Adjust for your environment. The credentials
are environment-overridable (`DB_USERNAME` / `DB_PASSWORD` / `DB_URL`) and are
local demo values only — real secrets must never be committed (see `.gitignore`,
which also excludes an untracked `application-local.properties`).

### Business rules enforced in the service layer
- **Venue overlap** — a venue cannot host two sessions whose time ranges overlap (HTTP 409).
- **Speaker overlap** — a speaker cannot be in two overlapping sessions (HTTP 409).
- **Session within event** — session dates must fall inside the event's start/end (HTTP 409).
- **Event date change** — updating an event's dates is rejected if any existing session would fall outside the new range (HTTP 409).
- **Capacity policy** — active registrations per event cannot exceed `event_capacity` (HTTP 409).
- **Cancellation** — `PATCH /registrations/{id}/cancel` sets status `CANCELLED`; cancelled rows are excluded from the active count.
- **Deletion guards** — Venue/Speaker/Event deletes are rejected (HTTP 409) when referenced by sessions/registrations; status-based cancellation/deactivation is the supported alternative.

---

## 6. Frontend (Angular)

```bash
cd frontend
npm install
npm start                 # dev server on http://localhost:4200
# production build:
npm run build             # outputs to dist/event-ops-portal
```

`src/app/api-config.ts` holds `API_URL` (default `http://localhost:8080/api`).
Pages: Dashboard, Venue directory, Events (create/edit/**detail**), Speakers,
Session timetable (scheduling), Registrations (search + CSV export). Forms use
reactive validation with field-level messages; a reusable confirmation dialog
guards deletes.

---

## 7. REST API Resources

Base URL: `http://localhost:8080/api`

| Resource | GET all | GET id | POST | PUT | DELETE |
|----------|:--:|:--:|:--:|:--:|:--:|
| `/venues` | ✅ | ✅ | ✅ | ✅ | ✅ (guarded) |
| `/events` | ✅ | ✅ | ✅ | ✅ | ✅ (guarded) |
| `/speakers` | ✅ | ✅ | ✅ | ✅ | ✅ (guarded) |
| `/sessions` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/registrations` | ✅ | ✅ | ✅ | ✅ | ✅ |

Extras:
- `GET /api/dashboard/summary` — counts + upcoming events
- `GET /api/registrations/event/{eventId}/active-count` — active registration count
- `PATCH /api/registrations/{id}/cancel` — status-based cancellation
- Search via query params: `?city=`, `?code=`, `?status=`, `?type=`, `?name=`, `?eventId=`

All endpoints return JSON; errors use a consistent body:
`{ "timestamp", "status", "error", "message", "fieldErrors": [...] }`.

A ready-to-import **Postman collection** is in `postman/EventOps-Portal.postman_collection.json`.

---

## 8. Testing

```bash
# Backend end-to-end checks (requires running backend + DB):
bash scripts/api-test.sh      # prints pass/fail evidence to /tmp/api-evidence.txt
```

The script exercises: create venue/event/speaker → schedule valid session →
attempt venue & speaker overlap (expect 409) → register attendees up to capacity
→ attempt over-capacity (409) → invalid input (400) → cancel a registration
(active count drops) → change event dates (409 when a session falls outside) →
delete guarded venue (409) → delete permitted session (204).

### Test-case matrix (summary)

| Test | Input | Expected | Result |
|------|-------|----------|--------|
| Create / Read | valid record | persists & displays | Pass |
| Update | existing record | value persists | Pass |
| Delete / status | permitted delete or cancel | removed / status changed | Pass |
| Invalid input | missing / malformed | 400, no invalid row | Pass |
| Business rule | overlap / capacity | rejected correctly (409) | Pass |

---

## 9. Screenshots & Evidence

Captured screenshots live in `docs/screenshots/` (taken from the live Angular UI
on `:4200` and the live Spring Boot API on `:8080` via headless Chromium):

| # | Requirement | File(s) |
|---|-------------|---------|
| 1 | Project setup / structure | `01-project-setup.png` (plus this repo tree, `pom.xml`, `package.json`) |
| 2 | Home / dashboard | `02-dashboard.png` |
| 3 | Create form + saved record | `03-venue-create.png`, `04b-venue-after-create.png` |
| 4 | Read / list / detail | `04-venue-list.png`, `04c-event-list.png`, `04d-event-detail.png` |
| 5 | Update | `05-event-edit.png` |
| 6 | Delete / status change | `06-registration-list.png`, `06b-registration-cancel-confirm.png`, `06c-registration-after-cancel.png`, `06d-delete-confirm.png` |
| 7 | API / backend | `07-api-dashboard.png`, `07b-api-sessions.png` (Postman collection also included) |
| 8 | Database | re-run `scripts/api-test.sh` + MySQL queries on `event_ops` (schema: `db/schema.sql`, FK evidence via `SHOW CREATE TABLE`) |

Additional evidence artifacts:
- `scripts/api-test.sh` → `/tmp/api-evidence.txt` (Postman-equivalent curl calls incl. 409 business-rule rejections)
- `postman/EventOps-Portal.postman_collection.json` → importable Postman collection
- `docs/er-diagram.svg` / `docs/er-diagram.md` → ER diagram

---

## 10. Notes / Security

- Database credentials in `application.properties` are for **local development only**.
  Do not commit real secrets. Use environment variables / a secrets manager in production.
- Local authentication and role-based authorization are implemented. Configure HTTPS and unique credentials for any hosted deployment.

### Java rubric features

- `EventFeed` has two implementations. `TodayJdbcEventFeed` uses
  `DriverManager` and a parameterized `PreparedStatement`, while
  `UpcomingJpaEventFeed` uses Spring Data JPA.
- Students can browse Today and Upcoming, inspect timetables, register and
  cancel their own bookings. Administrators can export filtered registrations
  through the Java CSV file I/O service.
- To populate the optional fictional Today event, run
  `db/rubric-demo-data.sql` in MySQL Workbench after the existing seed scripts.
  The script refreshes the date for its reserved demo event when rerun.
- Start the Spring Boot backend, then run the Java Swing companion from the
  repository root with `java desktop/TodayEventsViewer.java` using Java 11 or
  later. Sign in with the local student or administrator demo account.
- Run `mvn test` in `backend` for the JUnit rule and CSV tests. Build the web
  client with `npm run build` in `frontend`.
- Revised submission materials are in `deliverables/`. Replace the faculty
  guide placeholder in the report and presentation before submission.
