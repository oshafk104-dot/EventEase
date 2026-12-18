# Event Operations Portal — quick start

This project has three pieces: MySQL stores the records, Spring Boot serves them through an API, and Angular shows the portal in your browser. Starting the Angular page alone does not start the database or API.

## 1. Load the demo records

The refreshed `db/sample-data.sql` contains fictional demo records: 4 venues, 4 events, 5 speakers, 6 sessions, and 13 registrations. The events are dated in 2027 so published events appear as upcoming.

In MySQL Workbench:

1. Connect to your local MySQL Server. Workbench is the client; the MySQL Server service must also be installed and running.
2. Open `db/init.sql` and run it with the lightning-bolt button. This creates the `event_ops` database and demo database user.
3. Open `db/schema.sql` and run it to create the tables.
4. Open `db/sample-data.sql` and run it to insert the demo records.

**Important:** `schema.sql` drops and recreates the portal tables. Run it only on a new/empty demo database. Do not run it on a database containing records you need to keep.

## 2. Start the API

The portal calls the Spring Boot API at `http://localhost:8080/api`. MySQL must be running before the API can start. The backend also requires Java and Maven. From a terminal in the `backend` folder, run:

```text
mvn spring-boot:run
```

Keep that terminal open. If Windows says `mvn` is not recognized, install Apache Maven or use the Java/Maven setup provided by your course.

## 3. Start the portal

Double-click `START PORTAL.bat` in this project folder. It starts Angular and opens `http://localhost:4200/`. Keep its server window open. After the API is running, refresh the dashboard; the counts and upcoming events should appear.

## Two-hour demo checklist

1. Load the database records and confirm the row counts in Workbench.
2. Start the API and open the portal.
3. Show the dashboard, then Events, Venues, Speakers, Sessions, and Registrations.
4. Create one event or attendee from the UI to demonstrate that records can be added through the app.
5. Capture screenshots and explain the flow: Angular UI → Spring Boot API → MySQL database.
