# EventEase BMSCE portal guide

## Start the portal

1. Start MySQL Server.
2. Run `START BACKEND.bat` and keep its window open.
3. Run `START PORTAL.bat` and open http://localhost:4200.
4. Sign in with `admin` and `BmsceDemo2027!` for management, or
   `student` and `StudentDemo2027!` for the attendee workspace.

The attendee can explore published events, view timetables, register, review
their own bookings and cancel them. Sign out before switching accounts.

The sun or moon button switches themes. Your choice is saved in this browser. Select the account button to sign out.

## Demo data

The local database has been populated with fictional BMSCE-inspired events, venues, speakers, sessions and attendees. These records are examples and do not represent verified college schedules or real student information.

For another database that already has the project schema, open `db/bmsce-demo-data.sql` in MySQL Workbench using File > Open SQL Script, then execute the script with the lightning button. It preserves existing records and can be rerun. Do not rerun `schema.sql` on a database you want to keep, because it drops the project tables.

## Authentication configuration

The default account is for local demonstrations only. Sessions are stored in MySQL and expire after 30 minutes. To change the account, set `PORTAL_USERNAME` and `PORTAL_PASSWORD` in the terminal before starting the backend. For example in PowerShell

    $env:PORTAL_USERNAME = "myadmin"
    $env:PORTAL_PASSWORD = "choose-a-long-unique-password"
    .\'START BACKEND.bat'

The API binds to the loopback address by default. The session cookie is HttpOnly
and expires after 30 minutes. The demo has one configured administrator and one
configured attendee account. Attendee bookings are scoped to that account.
Use `PORTAL_STUDENT_USERNAME`, `PORTAL_STUDENT_PASSWORD`,
`PORTAL_STUDENT_NAME` and `PORTAL_STUDENT_EMAIL` to change the attendee
identity before starting the backend.

Before any deployment beyond local development, replace the demo account with an identity provider or managed user store, configure HTTPS and `PORTAL_SECURE_COOKIE=true`, set explicit `PORTAL_ORIGINS`, and review security and deployment settings. Do not expose the default demo credentials to a network.
