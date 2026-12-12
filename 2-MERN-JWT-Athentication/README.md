# MERN FSD - JWT Authentication with Secure Cookies

REST API for user authentication and role-based user management using Express, Mongoose, MongoDB, bcryptjs, and HTTP-only JWT cookies.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` with `PORT`, `MONGO_URI`, `NODE_ENV`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and admin seed variables (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_AGE`).
3. Create the initial `ADMIN` user:
   ```bash
   node scripts/createAdmin.js
   ```
4. Start the server:
   ```bash
   npm start
   ```

## Endpoints

| Operation | Method | Route | Access |
| --- | --- | --- | --- |
| Health check | `GET` | `/health` | Public |
| Register | `POST` | `/api/auth/register` | Public |
| Login | `POST` | `/api/auth/login` | Public |
| Logout | `POST` | `/api/auth/logout` | Logged in |
| Current user | `GET` | `/api/auth/me` | Logged in |
| Get all users | `GET` | `/api/users` | `ADMIN` only |
| Get one user | `GET` | `/api/users/:id` | Own profile or `ADMIN` |
| Update user | `PATCH` | `/api/users/:id` | Own profile or `ADMIN` |
| Delete user | `DELETE` | `/api/users/:id` | `ADMIN` only |
