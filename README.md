# KindMeal — Share a Meal. Spread Kindness.

A responsive food donation and redistribution platform for restaurants, NGOs and volunteers, initially serving Indore, Madhya Pradesh. Built with React, Vite, Tailwind CSS, Express-compatible Vercel Functions, MongoDB Atlas, Mongoose, JWT and bcrypt.

## What is included

- Public landing page, registration, login and role-protected routes.
- Exactly **three dashboards**: Restaurant, NGO and Volunteer. There is no admin dashboard or admin login.
- Restaurant donation creation, food-safety checklist, quantity, category, veg/non-veg, preparation/consume-before times, storage, PIN code and pickup address.
- NGO donation browsing and filters, quantity requests, restaurant approval/rejection, and receipt confirmation.
- Volunteer task acceptance and pickup/delivery status changes.
- Database-backed dashboard statistics, notifications and profile editing.
- Mongoose models for users, organizations, volunteer profiles, donations, requests, assignments, notifications, reviews, complaints and cities.
- Serverless API entry point at `api/index.js`, Vercel configuration, MongoDB connection caching and environment-variable template.
- Responsive desktop/mobile layouts, loading, empty, validation, success and error states.

## Requirements

- Node.js 20 or newer recommended
- npm
- MongoDB Atlas database
- Vercel account for deployment
- Optional Cloudinary account for managed image hosting

## Run locally

1. Install dependencies from the project root:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and a strong `JWT_SECRET` (32+ random characters). Keep `.env` private and never commit it.

3. In MongoDB Atlas, create a database user, allow your development IP in Network Access, and copy the application connection string into `MONGODB_URI`.

4. Seed clearly labelled demo accounts (optional): set `SEED_DEMO_DATA=true` in `.env`, then run:

   ```bash
   npm run seed
   ```

   Set `SEED_DEMO_DATA=false` again after seeding. Seed is intended for a development/demo database only.

5. Start the Vite frontend:

   ```bash
   npm run dev
   ```

   Open the URL printed by Vite (normally `http://localhost:5173`). For API calls locally, run the serverless function using Vercel CLI in a second terminal:

   ```bash
   npx vercel dev
   ```

   `vercel dev` serves both the frontend and `/api`. If using Vite's standalone dev server, its `/api` proxy expects a local API at `http://localhost:3000`; start `vercel dev` on port 3000 or adjust the proxy in `client/vite.config.js` to match your local API host.

## Demo credentials

After running the seed script, all three demo accounts use this password:

`KindMealDemo!2026`

| Dashboard | Email |
|---|---|
| Restaurant | `restaurant@kindmeal.demo` |
| NGO | `ngo@kindmeal.demo` |
| Volunteer | `volunteer@kindmeal.demo` |

These are seeded demo credentials, not production accounts. Do not use the demo password for real users. Seed data is inserted only when the seed script is explicitly enabled and run.

## Vercel deployment

1. Push this project to a private or public Git repository (do not include `.env`).
2. In Vercel, import the repository.
3. Use the repository root as the project root. Build command: `npm run build`; output directory: `dist`; install command: `npm install`. The included `vercel.json` configures the build and routes `/api/*` to the serverless API and other paths to the SPA.
4. Add these Environment Variables in Vercel Project Settings → Environment Variables:
   - `MONGODB_URI` — MongoDB Atlas connection string
   - `JWT_SECRET` — long, random, private signing secret
   - `JWT_EXPIRES_IN` — optional, defaults to `7d`
   - `CLIENT_URL` — deployed URL if you need to restrict CORS, e.g. `https://your-project.vercel.app`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — optional until managed image uploads are configured
5. In MongoDB Atlas, add Vercel's database connectivity as appropriate for your security requirements. For a college demo, Atlas network access may be configured broadly, but a production deployment should use the narrowest supported access policy and strong credentials.
6. Deploy. Test `https://your-project.vercel.app/api/health` and then sign in with a seeded account.
7. Seed the database from a trusted local environment using the same Atlas URI and `SEED_DEMO_DATA=true`; do not expose seed credentials in the client.

### Serverless design

`api/index.js` exports the Express app for Vercel's Node.js runtime; it does not call `listen()` or require a persistent server. MongoDB connections are cached between warm invocations. Vercel's `/api/*` rewrite sends API paths to the serverless entry point. The API entry point uses environment variables for all secrets.

## API outline

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/donations`, `GET /api/donations/:id`
- `GET /api/requests`, `POST /api/requests`, `PATCH /api/requests/:id`
- `GET /api/assignments`, `PATCH /api/assignments/:id/accept`, `PATCH /api/assignments/:id/status`, `POST /api/assignments/:id/confirm`
- `GET /api/dashboard/stats`
- `GET/PATCH /api/users/profile`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`

All protected API routes use bearer-token JWT authentication and role checks. Request creation uses a MongoDB transaction to avoid duplicate request creation and quantity over-allocation; Atlas must be a replica set (Atlas clusters support transactions). A unique index prevents duplicate requests by the same NGO for the same donation.

## Food safety & trust notes

KindMeal records preparation time, consume-before time, storage details and an explicit safety checklist. It does **not** automatically certify food as safe. Donors and recipient organizations remain responsible for applicable food-safety requirements, temperature control, allergens and safe transport. Restaurant/NGO accounts are marked pending verification at registration; a trusted backend process or operator must verify organizations before real-world use. There is intentionally no admin dashboard.

## Current limitations to know before presenting

- Cloudinary credentials are documented, and the donation form accepts an optional image URL, but direct file upload and signed Cloudinary upload endpoints are not wired in this build.
- Map filtering is currently PIN-code based; a live Leaflet map and geocoding are not implemented yet.
- The backend includes review, complaint and city schemas, but their management APIs/UI are not implemented.
- The current workflow creates a volunteer assignment after restaurant approval and prevents competing accepts using an atomic conditional update. The approval transaction requires MongoDB Atlas transactions.
- Organization verification is backend-controlled by database records; the project intentionally omits any admin dashboard or admin login.
- External services cannot be validated without your MongoDB Atlas/Vercel credentials. Run the local checks below and test the live deployment with the supplied workflow.

## Testing checklist

1. `npm install`
2. `npm run build`
3. `npm run seed` with `SEED_DEMO_DATA=true` and working Atlas URI.
4. `GET /api/health` returns `{ "ok": true, ... }`.
5. Log in as the restaurant, create a donation with the safety checklist checked.
6. Log in as the NGO, filter by PIN code, request a quantity.
7. Log in as restaurant, approve the request.
8. Log in as volunteer, accept the task, mark picked up and delivered.
9. Log in as NGO, confirm receipt.
10. Confirm task/request statuses and dashboard counts persist after refresh.

## Folder structure

```text
KindMeal/
  client/src/          React app, pages, dashboards, components, styles
  api/index.js         Express app adapted for Vercel serverless functions
  server/config/       MongoDB connection cache
  server/middleware/   JWT authentication and role access
  server/models/       Mongoose models
  server/seed.js       Explicit opt-in demo data seeder
  vercel.json          Vercel build and routing configuration
  .env.example         Environment variable template (no secrets)
  README.md            Setup, demo and deployment guide
```
