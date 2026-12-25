# Blog API

A TypeScript/Express REST API for a social blogging application. It provides account registration and authentication, profiles, posts, comments, likes, bookmarks, following, notifications, password recovery, image uploads, Swagger documentation, and resilient background email/notification processing.

## Features

- User registration with six-digit OTP email verification
- Login, logout, access-token refresh, and HTTP-only authentication cookies
- Secure password reset requests and one-hour reset tokens
- User profiles with Cloudinary profile images
- Post creation, retrieval, updates, deletion, and optional Cloudinary banners
- Post and comment likes
- Threaded post comments and comment updates/deletion
- Profile bookmarks and public profile lookups
- Following and follower/following lists
- Paginated notifications with read/unread state
- Outbox-based email and notification delivery
- BullMQ/Redis background workers with retries and graceful shutdown
- OpenAPI/Swagger UI documentation
- CORS allowlists, rate limiting, Helmet, request compression, and validation
- PostgreSQL health and database readiness checks

## Technology Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Language | TypeScript |
| HTTP framework | Express 5 |
| Database | PostgreSQL |
| Database toolkit | Drizzle ORM and Drizzle Kit |
| Cache/queue broker | Redis |
| Background jobs | BullMQ |
| Authentication | JWT and HTTP-only cookies |
| Password hashing | bcrypt |
| Image storage | Cloudinary |
| Email | Nodemailer with Zoho SMTP |
| API documentation | Swagger UI and swagger-jsdoc |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit |

## Project Structure

```text
src/
  app.ts                     Express application and route registration
  server.ts                  API HTTP server and Redis lifecycle
  worker.ts                  Background worker process
  config/                    Environment, CORS, Redis, BullMQ, email, and Cloudinary
  db/
    client.ts                PostgreSQL pool and Drizzle initialization
    data/                    Shared database instance
    schema/                  Drizzle table definitions and relations
  modules/
    auth/                    Registration, login, logout, password reset, OTP
    profiles/                User profile management
    posts/                   Post CRUD
    comments/                Comment CRUD
    likes/                   Post likes
    comment-likes/           Comment likes
    bookmarks/               Profile bookmarks
    follows/                 Following and followers
    notifications/           Notification retrieval and read state
    health/                  Liveness and readiness checks
    middleware/              Authentication, profile, validation, and error handling
  queues/                    BullMQ queue definitions
  workers/                   Outbox publishers and email/notification workers
  utils/                     JWT, cookies, hashing, reset tokens, and payload encryption
drizzle/                     Generated database migrations and snapshots
swaggerConfig.js             OpenAPI specification
```

## Architecture

The API uses separate processes for HTTP traffic and asynchronous work:

1. The API process receives requests and writes application data to PostgreSQL.
2. Email and notification events are stored in transactional outbox tables.
3. Outbox publisher loops poll for unpublished events every second.
4. BullMQ publishes the events to Redis-backed queues.
5. The worker process sends email or inserts notifications, retrying failed jobs up to five times.

Run both processes in production or in a multi-process development setup.

## Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL
- Redis
- A Cloudinary account for image features
- SMTP credentials for email delivery

## Installation

```powershell
npm install
Copy-Item .env.example .env
```

Create the databases and external services required by `.env`, then generate and apply the Drizzle migrations:

```powershell
npm run db:generate
npm run db:migrate
```

Optional database tools:

```powershell
npm run db:studio
```

## Environment Variables

Copy `.env.example` and replace placeholder values. The application does not start if critical values such as `DATABASE_URL`, `REDIS_URL`, or `EMAIL_PAYLOAD_ENCRYPTION_KEY` are invalid or missing.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | Yes | API HTTP port. Defaults to `3000` in code. |
| `DOMAINS` | Yes | Comma-separated CORS origins, for example `http://localhost:3000,http://localhost:8080`. |
| `RATE_LIMIT_MS` | Yes | General rate-limit time window in milliseconds. |
| `RATE_LIMIT_MAX` | Yes | Maximum general requests per time window. |
| `PASSWORD_RATE_LIMIT` | Yes | Maximum password-reset requests per time window. |
| `JSON_LIMIT` | Yes | Express JSON body limit, for example `10mb`. |
| `URLENCODE_LIMIT` | Yes | URL-encoded body limit, for example `10mb`. |
| `DATABASE_URL` | Yes | PostgreSQL connection URL. |
| `SALT_ROUNDS` | Yes | bcrypt password cost. |
| `REFRESH_TOKEN_SECRET` | Yes | Secret used to sign refresh JWTs. |
| `ACCESS_TOKEN_SECRET` | Yes | Secret used to sign access JWTs. |
| `REFRESH_TOKEN_TTL` | Yes | Refresh-cookie lifetime, for example `7d`. |
| `ACCESS_TOKEN_TTL` | Yes | Access-cookie lifetime, for example `15m`. |
| `ACCESS_TOKEN_NAME` | Yes | Access-token cookie name. |
| `REFRESH_TOKEN_NAME` | Yes | Refresh-token cookie name. |
| `REDIS_URL` | Yes | Redis URL for Redis operations and BullMQ. |
| `CLOUDINARY_CLOUD_NAME` | For images | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For images | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For images | Cloudinary API secret. |
| `CLOUDINARY_ASSET_FOLDER` | For images | Upload folder for new images. |
| `SMTP_USER` | For email | Zoho SMTP username. |
| `SMTP_PASS` | For email | Zoho SMTP password or app password. |
| `PASSWORD_RESET_URL` | For recovery | Frontend or API reset-page URL; the reset token is appended as `token`. |
| `EMAIL_PAYLOAD_ENCRYPTION_KEY` | Yes | Base64-encoded 32-byte AES-256-GCM key. |
| `NODE_ENV` | Recommended | Set to `production` to secure authentication cookies. |

Generate the email payload encryption key in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Use long, independently generated values for the JWT secrets and never commit `.env`.

## Running the Application

Start the API with hot reload:

```powershell
npm run dev
```

Start the background worker in another terminal:

```powershell
npm run dev:worker
```

Production build and start:

```powershell
npm run build
npm start
```

The default API URL is `http://localhost:3000`, or `http://localhost:<PORT>` if `PORT` is set. The Swagger UI is available at `/api-docs`, and the machine-readable specification at `/api-docs.json`.

## Authentication

The API accepts the access token from:

1. `Authorization: Bearer <access-token>`
2. The configured access-token cookie

Login and refresh set HTTP-only cookies. `secure` is enabled automatically when `NODE_ENV=production`; `sameSite` is `lax` and cookies use `/` as their path.

### Authentication Flow

1. `POST /auth/register`
2. `GET /otp/request-otp?userId=<uuid>&purpose=registration`
3. `POST /auth/verify-otp?userId=<uuid>&purpose=registration`
4. `POST /auth/login`
5. `GET /refresh-token` to refresh access credentials
6. `POST /auth/logout`

Passwords must contain at least eight characters, one lowercase letter, one uppercase letter, one number, and one symbol.

OTP codes expire after 10 minutes. Password reset tokens are 43-character, high-entropy base64url values that expire after one hour and are stored only as hashes.

## API Reference

The Swagger UI contains request and response schemas. The endpoint summary below reflects the implemented routes.

### Authentication and Recovery

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register and queue a verification OTP |
| `POST` | `/auth/verify-otp` | No | Verify a registration OTP |
| `GET` | `/otp/request-otp` | No | Request a registration OTP |
| `POST` | `/auth/login` | No | Authenticate and set auth cookies |
| `POST` | `/auth/logout` | No | Validate and clear auth cookies |
| `GET` | `/refresh-token` | Refresh cookie | Issue a refreshed access token |
| `POST` | `/auth/forgot-password` | No | Queue a reset email without revealing account existence |
| `POST` | `/auth/reset-password` | No | Consume a reset token and change the password |

### Profiles

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/profile/create` | Yes | Create a profile |
| `PATCH` | `/profile/update` | Yes | Update first name, last name, username, or profile image |
| `GET` | `/profile/me` | Yes | Get the logged-in user's profile |
| `GET` | `/profile/:username/info` | Yes | Get a profile by username |
| `DELETE` | `/profile/me` | Yes | Delete the current user profile |

Profile image field: `profile_img` (`multipart/form-data`).

### Posts

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/posts/create` | Yes | Create a post with optional `banner` image |
| `GET` | `/posts` | Yes | Get all posts |
| `GET` | `/posts/:id` | Yes | Get a post by UUID |
| `PUT` | `/posts/:id/update` | Yes | Update post content or banner |
| `DELETE` | `/posts/:id` | Yes | Delete a post |

Post banner field: `banner` (`multipart/form-data`). Post content is sent as text/form or JSON fields according to the client request.

### Comments

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/comments/:postId/all` | Yes | Get comments for a post |
| `GET` | `/comments/:commentId/info` | Yes | Get a comment by UUID |
| `POST` | `/comments/:id/create-comment` | Yes | Create a comment on a post |
| `PUT` | `/comments/:id/update-comment` | Yes | Update comment content and optional image URL |
| `DELETE` | `/comments/:commentId/delete-comment` | Yes | Delete a comment |

### Likes and Bookmarks

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/likes/:id/like-post` | Yes | Like a post |
| `DELETE` | `/likes/:id/unlike-post` | Yes | Remove a post like |
| `POST` | `/comment-likes/:postId/like` | Yes | Like a comment |
| `DELETE` | `/comment-likes/:postId/unlike` | Yes | Unlike a comment |
| `GET` | `/bookmarks` | Yes | Get the profile's bookmarks |
| `POST` | `/bookmarks/:postId/add` | Yes | Bookmark a post |
| `DELETE` | `/bookmarks/:postId/remove` | Yes | Remove a bookmark |
| `GET` | `/bookmarks/:postId` | Yes | Get bookmark state/details for a post |

### Follows

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/follow/:username/add` | Yes | Follow a user |
| `GET` | `/follow/all/followers` | Yes | Get followers |
| `GET` | `/follow/all/following` | Yes | Get following |
| `DELETE` | `/follow/:username/remove` | Yes | Unfollow a user |

### Notifications and Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/notifications?limit=20&offset=0` | Yes | List notifications (limit 1-100, offset 0-1,000,000) |
| `PATCH` | `/notifications/:notificationId/read` | Yes | Mark a notification as read |
| `GET` | `/health` | No | API liveness check |
| `GET` | `/health/ready` | No | PostgreSQL readiness check |
| `GET` | `/api-docs.json` | No | OpenAPI JSON |

## Example Requests

Register:

```powershell
curl.exe -X POST "http://localhost:8080/auth/register" `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"reader@example.com\",\"password\":\"StrongPass1!\"}'
```

Verify a six-digit OTP:

```powershell
curl.exe -X POST "http://localhost:8080/auth/verify-otp?userId=<uuid>&purpose=registration" `
  -H "Content-Type: application/json" `
  -d '{\"otp\":\"123456\"}'
```

Create a post with an optional banner:

```powershell
curl.exe -X POST "http://localhost:8080/posts/create" `
  -H "Authorization: Bearer <access-token>" `
  -F "content=My first post" `
  -F "banner=@C:\path\to\image.jpg"
```

Create or update profile data:

```powershell
curl.exe -X POST "http://localhost:8080/profile/create" `
  -H "Authorization: Bearer <access-token>" `
  -F "firstName=Jane" `
  -F "lastName=Doe" `
  -F "username=jane.doe" `
  -F "profile_img=@C:\path\to\avatar.jpg"
```

## Data Model

Main tables include:

- `users`
- `profiles`
- `posts`
- `comments`
- `comment_likes`
- `likes`
- `bookmarks`
- `follows`
- `notifications`
- `otp`
- `password_reset_tokens`
- `sessions`
- `refresh_tokens`
- `email_outbox`
- `notification_outbox`

Notification types are `follow`, `like`, and `comment`. Notification state is `read` or `unread`. Foreign keys use cascading profile/user/post deletion where appropriate, while notification post/comment references may be set to null.

## Security Behavior

- Password values are hashed with bcrypt.
- Access and refresh tokens are signed JWTs.
- Auth tokens are HTTP-only cookies and can also be supplied through bearer authorization.
- Password reset and OTP secrets are checked with password-reset or OTP hashing and expiration checks.
- Email outbox payloads are encrypted with AES-256-GCM before database storage.
- Registration, password reset, and authentication routes use express-validator input checks.
- CORS accepts only configured domains plus non-browser requests with no `Origin` header.
- All routes pass through Helmet and a general rate limiter.
- Password-reset endpoints have a separate configurable rate limit.
- Request bodies are limited using `JSON_LIMIT` and `URLENCODE_LIMIT`.

## Testing

Run the Node test runner:

```powershell
npm test
```

The existing tests cover password reset token generation, deterministic hashing, reset-link construction, and unsafe URL rejection.

## Database Changes

After editing a Drizzle schema:

```powershell
npm run db:generate
npm run db:migrate
```

Migration snapshots are stored in `drizzle/`. Review generated migrations before applying them to shared or production databases.

## Production Notes

- Run `src/server.ts` and `src/worker.ts` as separate services.
- Provide PostgreSQL, Redis, SMTP, Cloudinary, and all required environment variables.
- Set `NODE_ENV=production` and use HTTPS behind your reverse proxy.
- Configure CORS origins explicitly.
- Use secrets with high entropy and rotate leaked JWT/SMTP/Cloudinary credentials.
- Monitor BullMQ queues and failed jobs.
- Keep database migrations as part of the deployment process.
- Apply a timeout or reverse-proxy limit appropriate for uploaded images and JSON payloads.
