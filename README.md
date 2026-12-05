# Unijio

Unijio is a responsive student support website for college counselling, education loan assistance, hostel and PG enquiries, and room rental enquiries. Students can browse and contact the team without creating an account. Staff use the private admin workspace at `/admin`.

## Stack

- **Frontend:** JavaScript, React 18, Vite, Tailwind CSS 4, React Router, React Hook Form, Zod, Axios and Lucide icons.
- **Backend:** JavaScript ES modules, Node.js, Express, Mongoose, MongoDB, Helmet, cookie based authentication and Resend email delivery.
- **Shared:** Zod enquiry contracts in `shared/contracts`.

## Project structure

```text
client/
  public/
  src/
    assets/
    components/{common,layout,forms,cards}/
    pages/{public,admin}/
    features/{college,loans,hostel,rooms}/
    hooks/ lib/ services/ schemas/ routes/ data/
server/
  server.js
  src/
    config/ modules/ middleware/ validators/ utils/ routes/
shared/contracts/
```

## Local setup

1. Install Node.js 20 or newer and npm 10 or newer.
2. Install dependencies from this directory:

   ```bash
   npm install
   ```

3. Copy `server/.env.example` to `server/.env` and add your MongoDB URI and a private JWT secret. Email values can be added when ready. Copy `client/.env.example` to `client/.env.local` only when you need to change the API URL; local development defaults to `/api`.
4. Start the API and client together from the project root:

   ```bash
   npm run dev
   ```

   This starts the API on port 4000 and Vite on port 5173. You can also run `npm run dev:server` and `npm run dev:client` in separate terminals.

5. Open `http://localhost:5173`. The Vite development server proxies `/api` to `http://127.0.0.1:4000`. Set `VITE_API_PROXY_TARGET` in `client/.env.local` if the API runs on another host or port.

The API validates `MONGODB_URI` and a `JWT_SECRET` of at least 32 characters before it starts. It opens its port while application modules load, then returns a retryable `503` until MongoDB is ready. The client retries transient startup and connection failures. If requests keep failing, confirm both development commands are running and that `VITE_API_PROXY_TARGET` points to the API port. The admin account is created using `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` when you run:

```bash
npm run seed:admin
```

Use a unique admin password of at least 12 characters. Never put database credentials, JWT secrets, Resend keys or admin passwords in a `VITE_` variable.

## Environment values

`server/.env.example` documents the server variables:

- `MONGODB_URI`, `JWT_SECRET`, and optionally `PORT`.
- `WEB_ORIGIN` and `PUBLIC_URL` for the deployed site.
- `COOKIE_SAME_SITE` (`lax` for same-site deployments; `none` requires HTTPS for cross-site hosting).
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` for first admin setup.
- `RESEND_API_KEY`, `SENDER_EMAIL`, and `BUSINESS_EMAIL` for email delivery.

`client/.env.example` documents `VITE_API_BASE_URL` and the optional local `VITE_API_PROXY_TARGET`. Leave the API base as `/api` when your host or reverse proxy routes `/api` to Express. If the API is hosted separately, set the full API URL ending in `/api` before building. Cross-site deployments need HTTPS, the exact `WEB_ORIGIN`, and cookies configured for that deployment.

## Features

- Separate public pages for home, services, about, colleges, college details, FAQs, contact, privacy and terms.
- Four reusable, multi-step enquiry forms with shared contact capture, Zod validation, confirmation IDs and duplicate submission protection.
- Common MongoDB enquiry storage with staff assignment, status updates, notes and follow-up reminders.
- Private admin and counsellor login, role-aware dashboard, staff management and editable website contact settings.
- Admin managed institution listings. Only published listings appear to visitors.
- Queued student and staff email notifications through Resend, with retry controls.
- Responsive layouts, accessible labels and errors, reduced motion support and a custom Unijio hero illustration.

No college listings, partner relationships, testimonials, awards or contact details are invented. Add verified data from the admin workspace. Privacy and terms pages are starter copy; the business owner should complete the retention, legal entity, jurisdiction and service terms before launch.

## Build and deployment

Run the production client build and JavaScript syntax check for the API:

```bash
npm run build
```

Start the API with `npm run start:server`. Build output is in `client/dist`. Deploy that directory to a static host with SPA fallback enabled, run the Node API as a separate service or behind a reverse proxy, and route `/api` to the API. Set production server values in the hosting provider's secret environment settings.

Database persistence, authentication, and live email delivery require your provider credentials and deployment configuration. After adding those values, create the admin user and verify the deployed API connection and email sender.
