# Backend

Express + TypeScript + MongoDB backend scaffold for the Meeting Room Booking System.

## Run

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`

## Scripts

- `npm run dev` - run with hot reload
- `npm run build` - compile TypeScript
- `npm run start` - run compiled server
- `npm run seed` - seed default users and sample bookings
- `npm run test` - run tests
- `npm run test:integration` - run integration tests (requires `TEST_MONGODB_URI`)

## Endpoints

- Health: `GET /health`
- API base: `/api/v1`
- Login: `POST /api/v1/auth/login` with `{ "name": "...", "password": "..." }`
- User password change: `PATCH /api/v1/users/me/password`
- Admin password reset: `PATCH /api/v1/users/:id/password`

## Integration Test Setup

Set a transaction-capable MongoDB URI before running integration tests:

```bash
export TEST_MONGODB_URI='mongodb+srv://...'
export TEST_MONGODB_DB_NAME='meeting_room_booking_test'
npm run test:integration
```
