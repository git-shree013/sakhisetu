# SakhiSetu

SakhiSetu is a premium, production-ready Self Help Group Management System designed for NGOs, banks, government agencies, and rural community organizations.

## Stack
- Frontend: React + Vite + Framer Motion + Lucide Icons
- Backend: Express + MongoDB + JWT + Mongoose

## Run locally
1. Install dependencies: `npm run install:all`
2. Start the application on Windows: `npm run dev` (starts the local MongoDB process, API, and frontend together)
3. Frontend: http://localhost:5173
4. Backend: http://localhost:5000

The local MongoDB database is stored in `%LOCALAPPDATA%\SakhiSetu\data\db`. On Windows, the development command uses MongoDB 8.0.23 from `%LOCALAPPDATA%\SakhiSetu\mongodb-win32-x86_64-windows-8.0.23\bin\mongod.exe` or `mongod.exe` on `PATH`; the portable server binary is not included in this repository. To use a hosted or separately managed database instead, set `MONGO_URI` in `backend/.env`; the development command will skip starting local MongoDB.

## Leader and member access
- New accounts created from **Create account** are leaders. Leaders sign in through the leader option and can create records and generate one-time member invitation links.
- Members join using a leader's invitation link, create their own credentials, and select member sign-in. Invitations expire after 7 days and can only be used once.
- Group records are stored in MongoDB and shared with invited accounts in the same group. Members have read-only access; write permissions are enforced by the API.
- Set a strong `JWT_SECRET` in `backend/.env` for deployed environments. Production startup fails if it is missing.

## Included experience
- Premium landing page
- Dashboard overview
- Members, savings, loans, meetings, reports, and analytics modules
- Authentication screens and secure API infrastructure
