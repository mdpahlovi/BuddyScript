# BuddyScript

A full-stack social feed application built **React + NestJS** application with a **session-based authentication system** and a full-featured **feed** (posts, comments, replies, likes, and visibility controls).

---

## Live Demo & Video

- **GitHub Repository:** <https://github.com/mdpahlovi/BuddyScript.git>
- **Live URL:** <http://169.58.7.232:3020>

### Test Users

For testing, you can use these users:

| Name         | Email                 | Password |
| ------------ | --------------------- | -------- |
| MD Pahlovi   | mdpahlovi@gmail.com   | `123456` |
| Nida Abrar   | nidaabrar@gmail.com   | `123456` |
| Sofia Rahman | sofiarahman@gmail.com | `123456` |
| Noah Ibrahim | noahibrahim@gmail.com | `123456` |
| Nabiha Jahan | nabihajahan@gmail.com | `123456` |
| Yusuf Khan   | yusufkhan@gmail.com   | `123456` |

---

## Tech Stack

| Layer    | Technology                                            |
| -------- | ----------------------------------------------------- |
| Frontend | React, TanStack Router, TanStack Query, TanStack Form |
| Backend  | NestJS, Prisma, PostgreSQL, Redis, Cloudinary         |

---

### Auth Page

- Users can create an account using first name, last name, email, and password.
- Users can log in using their email and password.
- Session key is stored in the browser cookie and will be sent along with every request.

### Feed Page (Protected Route)

- Only authenticated users can access the feed page and create posts with text, images, or both.
- Posts are displayed in newest-first order with pagination.
- Users can make posts **Public** or **Private**.
- Users can react to posts using reactions such as **Like, Love, Haha, Wow, Sad,** and **Angry**.
- Users can add comments and nested replies and react to any comment or reply.
- Users can view reaction counts and see who reacted to a post.
- Users can edit or delete their own posts and comments.

---

## Project Structure

```
BuddyScript/
├─ client/
│  ├─ src/
│  │  ├─ components/
│  │  │  ├─ feed/               # feed components
│  │  │  └─ form/               # TanStack Form components
│  │  ├─ constant/
│  │  ├─ lib/
│  │  ├─ routes/                # file-based routes
│  │  └─ main.tsx
│  ├─ public/assets/            # original HTML/CSS assets provided
│  └─ package.json
│
├─ server/
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  └─ migrations/
│  └─ src/
│     ├─ common/services/       # common services (prisma, redis, cloudinary)
│     ├─ config/                # environment variables
│     ├─ modules/
│     │  ├─ auth/               # authentication module (session guard + auth routes)
│     │  ├─ post/               # post module
│     │  ├─ post-like/          # post like module
│     │  └─ comment/            # comment module
│     └─ main.ts
│
└─ README.md
```

---

## Getting Started

### 1. Clone

```bash
git clone https://github.com/mdpahlovi/BuddyScript.git
cd BuddyScript
```

### 2. Run with Docker Compose

1. Create a root `.env` file.

```env
AUTH_SECRET=yzSVCqb3KO7MXf8Nzcruqcf3MKxgvx9u
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

2. Build and start all services:

```bash
docker compose up --d
```

To seed test data:

```bash
docker compose exec -T postgres psql -U postgres -d buddy-script < server/prisma/seed.sql
```

### 3. Backend (`server/`) — local development

```bash
cd server
npm install
# Please create .env file (check in `server/.env`)
npx prisma generate
npm run start:dev
```

### 4. Frontend (`client/`) — local development

```bash
cd ../client
npm install
# Please create .env file (check in `client/.env`)
npm run dev
```

### Build

```bash
cd client && npm run build && npm run preview

cd server && npm run build && npm run start:prod
```

---

## Environment Variables

### `server/.env`

```env
NODE_ENV=development
PORT=5000
API_PREFIX=api
ORIGINS=*
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/buddy-script
REDIS_URL=redis://localhost:6379
AUTH_SECRET=yzSVCqb3KO7MXf8Nzcruqcf3MKxgvx9u
AUTH_COOKIE_NAME=app_session
AUTH_COOKIE_SECURE=true
AUTH_COOKIE_SAMESITE=none
SESSION_SHORT_TTL=86400
SESSION_LONG_TTL=2592000
SESSION_SLIDING_WINDOW=86400
SESSION_REFRESH_THRESHOLD=43200
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### `client/.env`

```env
VITE_APP_SERVER=http://localhost:5000
```

---

## API Reference

All routes are prefixed with `/api/v1`.

### Auth

| Method | Endpoint         |
| ------ | ---------------- |
| `POST` | `/auth/sign-up`  |
| `POST` | `/auth/sign-in`  |
| `POST` | `/auth/sign-out` |
| `GET`  | `/auth/session`  |

### Posts

| Method   | Endpoint    |
| -------- | ----------- |
| `POST`   | `/post`     |
| `GET`    | `/post`     |
| `PATCH`  | `/post/:id` |
| `DELETE` | `/post/:id` |

### Post Likes

| Method   | Endpoint              |
| -------- | --------------------- |
| `POST`   | `/post/:postId/like`  |
| `DELETE` | `/post/:postId/like`  |
| `GET`    | `/post/:postId/likes` |

### Comments & Replies

| Method   | Endpoint                        |
| -------- | ------------------------------- |
| `GET`    | `/post/:postId/comment`         |
| `POST`   | `/post/:postId/comment`         |
| `PATCH`  | `/post/comment/:commentId`      |
| `DELETE` | `/post/comment/:commentId`      |
| `POST`   | `/post/comment/:commentId/like` |
| `DELETE` | `/post/comment/:commentId/like` |
