# Task Manager

A MERN stack task manager — MongoDB, Express, React (Redux Toolkit), Node.js — with JWT authentication.

## Structure

- `client/` — Vite + React frontend
- `server/` — Express API, Mongoose models, JWT auth middleware

## Prerequisites

- Node.js 18+
- MongoDB running locally at `mongodb://127.0.0.1:27017`

## Setup

Install dependencies for the root (dev tools), the server, and the client:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

Create your environment files:

```bash
cp .env.example .env
cp client/.env.example client/.env
```

Edit `.env` and set a real `JWT_SECRET` (any long random string).

## Run (development)

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000

Run them separately if you prefer:

```bash
npm run server   # Express API on :4000
npm run client   # Vite dev server on :5173
```

## API

| Method | Endpoint        | Body / Notes                                   |
| ------ | --------------- | ---------------------------------------------- |
| POST   | `/auth/register`| `{ username, email, password }`                |
| POST   | `/auth/signin`  | `{ email, password }`                          |
| GET    | `/task/tasks`   | Requires `Authorization: Bearer <token>`       |
| POST   | `/task/add`     | `{ task }`                                     |
| PUT    | `/task/edit/:id`| `{ task }`                                     |
| PUT    | `/task/:id`     | `{ direction: 'left' | 'right' }` (status move)|
| DELETE | `/task/:id`     | Delete a task                                  |

## Notes

- The client talks to the API through a Vite proxy in development (no hardcoded URLs).
- All task routes are protected with JWT; the token is attached automatically by the axios interceptor.
- The app updates state in Redux after each action instead of doing a full page reload.
