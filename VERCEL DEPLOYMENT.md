# Deploy EventEase on Vercel

EventEase includes an Angular frontend and a Java Spring Boot API. The Vercel configuration builds both in one container and serves the website and API from the same HTTPS origin. A hosted MySQL database is required. MySQL on your laptop is not reachable from Vercel.

## Prepare the database

1. Create a hosted MySQL database with a provider you trust. Check its pricing and enable TLS.
2. Connect to it using MySQL Workbench. For a **new, empty** database, create the `event_ops` database, then run `db/schema.sql`, `db/sample-data.sql` and `db/bmsce-demo-data.sql` in order. The schema script drops existing project tables, so never run it against a database containing records you need.
3. Create a dedicated database user with access to the project database. The application creates a `portal_session` table on startup, so this user needs permission to create that table as well as read and modify records.

One option for a student demo is [TiDB Cloud Starter](https://docs.pingcap.com/tidbcloud/create-tidb-cluster-serverless/). Choose MySQL Compatible and keep the spending limit at zero if you only want the free quota. In the connection panel, select the Java/JDBC or MySQL connection details and enable TLS. Follow the provider's instructions for the exact host, port, username and certificate configuration. TiDB is MySQL-compatible, so check that the project schema imports successfully before deploying.

For a JDBC URL, use the provider's host and port, for example

    jdbc:mysql://HOST:4000/event_ops?sslMode=VERIFY_IDENTITY&serverTimezone=UTC

Use the credentials shown by the provider. Set the password directly in Vercel's environment settings.

## Deploy

1. Sign in to Vercel and import the project root, or run `npx vercel` from that root. Select the Container framework if prompted. The container runtime is a Vercel beta feature.
2. Add these environment variables in the Vercel project settings for the intended deployment environment.
   - `DB_URL` — the provider's JDBC MySQL URL with TLS enabled
   - `DB_USERNAME` and `DB_PASSWORD` — the dedicated database credentials
   - `PORTAL_USERNAME` — a unique administrator username
   - `PORTAL_PASSWORD` — a unique password of at least 12 characters
3. Redeploy after saving the variables. Open the deployment URL and sign in with the configured account.

Do not commit credentials or paste them into chat. The container requires configured credentials and enables secure cookies. The account is a single shared administrator for this demo. Use a managed identity provider and role-based authorization before handling real student records.

## References

- https://vercel.com/changelog/deploy-a-container-from-a-plain-dockerfile
- https://vercel.com/docs/environment-variables
