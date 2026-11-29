# Sitecraft AI Backend

Express and MongoDB backend for Sitecraft AI, an AI-powered website builder. It handles authentication, project storage, and AI-driven React code generation through the Groq API.

**Live API:** https://sitecraft-backend-1.onrender.com

## Features

- JWT authentication with HTTP-only cookies (cross-site ready for Vercel frontend)
- User registration, login, logout, and session check
- Project management: create, list, fetch, save files, and delete
- Background AI generation: plans the project, then generates each React file with retries
- Chat-based revisions that apply search/replace and create operations
- Code validation and auto-fixing (JSX repairs, import path correction, syntax checks)
- Publish projects and fetch them through a public endpoint

## Tech Stack

- Node.js and Express 5
- MongoDB with Mongoose
- Vercel AI SDK (`ai`, `@ai-sdk/openai`) with Groq as the model provider
- Zod for structured output schemas
- bcrypt for password hashing, jsonwebtoken for sessions
- Babel parser for syntax checks on generated code

## Project Structure

```
├── server.js              # App entry point, middleware, routes
├── config/db.js           # MongoDB connection
├── controllers/           # Auth, project, and chat request handlers
├── middleware/            # JWT auth middleware
├── models/                # User and Project schemas
├── routes/                # Auth and project routers
└── services/              # AI generation, prompts, schemas, validators, diff engine
```

## Getting Started

### Prerequisites

- Node.js 20.19 or newer
- A MongoDB database (MongoDB Atlas works)
- A Groq API key

### Installation

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your own values, then run:

```bash
npm run dev     # development, with nodemon
npm start       # production
```

The server runs on `http://localhost:3000` by default.

## Environment Variables

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign session tokens |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | Model name, for example `openai/gpt-oss-20b` |
| `AI_MAX_CONCURRENCY` | Parallel file generations (use `1` on free tiers) |
| `ORIGINS` | Comma-separated list of allowed frontend origins |
| `CLIENT_URL` | Frontend URL, used in links |
| `NODE_ENV` | Set to `production` on deployment |
| `PORT` | Optional, defaults to `3000` (Render sets its own) |

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Get the current user |
| POST | `/api/projects` | Create a project from a prompt (generation runs in background) |
| GET | `/api/projects` | List your projects |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id/files` | Save manual file edits |
| POST | `/api/projects/:id/chat` | Request an AI revision |
| POST | `/api/projects/:id/publish` | Publish a project |
| GET | `/api/projects/public/:id` | Get a published project (no auth) |
| DELETE | `/api/projects/:id` | Delete a project |

## Deployment

Deployed on Render as a Node web service:

- Build command: `npm install`
- Start command: `npm start`
- Set all variables from the table above in the Render dashboard.
- Set `NODE_ENV=production` so cookies use secure cross-site settings.

## Author

Parth Awasthi
[GitHub](https://github.com/parthawasthi-30)
