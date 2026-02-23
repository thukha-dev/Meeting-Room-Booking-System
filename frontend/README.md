# Meeting Room Booking System - Frontend

React + TypeScript frontend for the Meeting Room Booking System.

## Overview

This app provides role-based access to:
- meeting room bookings
- user administration
- usage reports
- account password management

It is built with Vite, Tailwind CSS, and shadcn-style UI components.

## Tech Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS
- TanStack Query (server state + cache invalidation)
- React Router (role-protected routes)
- React Hook Form + Zod (validation where applicable)
- date-fns
- Radix Popover + Day Picker (date/time UI)
- Lucide icons

## Implemented Features

### Authentication
- Login with name + password (`/login`)
- Session restore on app boot (`/auth/me`)
- Logout from navbar
- Top toast feedback for success/error actions

### Role-Based Access
- `user`: bookings only
- `owner`: bookings + reports
- `admin`: users + reports (cannot create bookings)

Route protection is enforced in frontend and backed by server-side authorization.

### Bookings (`/bookings`)
- View bookings list
- Create booking (owner/user only)
- Delete booking with confirmation dialog
- Date and exact-time pickers for start/end
- Local timezone display for booking times

### Users (`/users`, admin only)
- Create user with role + initial password
- Inline segmented role controls (desktop) and mobile-safe role controls
- Reset user password
- Delete user with confirmation dialog
- Colored role badges (`admin`, `owner`, `user`)

### Reports
- Bookings by user (`/reports/bookings-by-user`)
- Usage summary (`/reports/usage-summary`)
- Role badges and responsive card/table presentation

### Account
- My Password (`/account/password`)
- Change own password
- Password visibility toggle (eye icon) on password fields

### UI/UX
- Responsive mobile + desktop layout
- Glassmorphism visual style
- Light and dark theme support
- Icon-based navigation items
- Solid top toast notifications with icons
- Consistent bordered inputs for visibility in light mode

## Environment Variables

Create `frontend/.env` from `frontend/.env.example`.

```bash
cp frontend/.env.example frontend/.env
```

Available variables:
- `VITE_API_BASE_URL` (default: `http://localhost:4000/api/v1`)
- `VITE_LOGIN_USER_NAMES` (comma-separated names for login quick select)

Example:

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_LOGIN_USER_NAMES=Admin User,Owner User,User One,User Two
```

## Local Development

1. Start backend API (from `backend/`):

```bash
npm install
npm run dev
```

2. (Optional) Seed backend demo data (from `backend/`):

```bash
npm run seed
```

Seeded sample users:
- `Admin User` / `admin123`
- `Owner User` / `owner123`
- `User One` / `userone123`
- `User Two` / `usertwo123`

3. Start frontend (from `frontend/`):

```bash
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

## Scripts

From `frontend/`:

- `npm run dev` - start Vite dev server
- `npm run build` - type-check and production build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint
- `npm run test` - run Vitest tests

## Project Structure

```text
frontend/src/
  components/
    layout/        # app shell, navbar, sidebar/drawer
    ui/            # reusable shadcn-style UI primitives
  lib/             # api client, auth, permissions, theme, helpers
  pages/           # route pages (login, bookings, users, reports, account)
  types/           # shared API and domain types
```

## Notes

- Frontend assumes backend API contract under `/api/v1`.
- Final authorization is enforced by backend; frontend route guards improve UX.
