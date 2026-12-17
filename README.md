# FoodBridge

FoodBridge connects food donors with local NGOs to redistribute surplus food. The project includes a React dashboard and a Node.js/Express API backed by MongoDB and Mongoose.

## Technology

- Frontend: React and Vite (`client/`)
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- JWT bearer-token authentication
- bcrypt password hashing

## Setup

1. Install Node.js 20 or newer and start MongoDB locally, or create a MongoDB connection string.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` and replace `JWT_SECRET` with a long random secret.
4. From the repository root, run `npm install`.
5. Start the API with `npm run dev`.
6. In a second terminal, start the frontend with `npm run dev:client` and open `http://localhost:5173`.

The API listens on port 5000 by default. The Vite development server proxies `/api` requests to it. `GET /api/health` checks API availability. Never commit `.env` files.

For deployments where the frontend and API are hosted separately, set the frontend build variable `VITE_API_URL` to the backend's base URL (for example, `https://foodbridge-api.example.com`). Leave it unset for local development. Do not put `MONGODB_URI` or `JWT_SECRET` in frontend environment variables; those belong only in the backend environment.

## API

All authenticated endpoints use `Authorization: Bearer <token>`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create a Donor or NGO account |
| `POST` | `/api/auth/login` | Public | Sign in and receive a token |
| `GET` | `/api/auth/me` | Signed in | Get the current account |
| `POST` | `/api/donations` | Donor | Post surplus food |
| `GET` | `/api/donations?city=...` | Signed in | Find available, unexpired food in a city |
| `GET` | `/api/donations/mine` | Signed in | View posted (Donor) or claimed (NGO) donations |
| `POST` | `/api/donations/:id/claim` | NGO | Claim an available donation |
| `PATCH` | `/api/donations/:id/status` | Donor or NGO | Cancel own available post or complete own claim |
| `GET` | `/api/health` | Public | Check API availability |

Claims are conditional MongoDB updates, so only one NGO can claim a donation. Expiry is enforced by the API when searching and claiming; a browser countdown, when added later, should remain informational.

## Tests

Run the API and frontend tests and build the frontend with:

```sh
npm test
npm run test --workspace client
npm run build --prefix client
```

The API tests cover health, validation, authentication, and model constraints. Client tests cover API requests, credentials, and error handling. End-to-end dashboard use requires a running/configured MongoDB instance.
