# LUCIYO (X-Tube)

**LUCIYO** is a full-stack video-sharing platform inspired by YouTube, built with an Express 5 + MongoDB + Cloudinary REST backend and a React + Vite + Tailwind CSS frontend.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Database Models](#database-models)
- [Frontend Routes](#frontend-routes)
- [Environment Variables](#environment-variables)
- [Installation & Running Locally](#installation--running-locally)
- [API Endpoints (`/api/v1`)](#api-endpoints-apiv1)
- [Known Backend Constraints](#known-backend-constraints)

---

## Features

- **Authentication & Security**
  - Register with required `avatar` and optional `coverImage` (uploaded via Multer to Cloudinary)
  - Sign in using either `email` or `username`
  - JWT access and refresh tokens via HTTP-only cookies plus in-memory `Authorization: Bearer` header fallback
  - Automatic concurrent-safe token refresh interceptor on `401` responses
  - Profile management: update `fullName` / `email`, change password, replace avatar and cover image
- **Video Streaming & Publishing**
  - Upload videos (`videoFile` + `thumbnail`) with real-time upload progress bar
  - Browse published videos with pagination and sorting (`Latest`, `Most Viewed`, `Oldest`)
  - Search videos by keyword across `title` and `description`
  - Watch page with HTML5 video player, automatic view increment, watch history tracking, expandable description, and Up Next sidebar
- **Social Engagement**
  - Like/unlike videos, comments, and community posts
  - Paginated comments on watch pages (add, edit, and delete own comments)
  - Subscribe/unsubscribe to creator channels with live subscriber counts
  - Channel profiles with Cover/Avatar banner and **Videos**, **Playlists**, **Community**, and **Subscribers** tabs
- **Playlists & Library**
  - Create, edit, and delete playlists
  - Add or remove videos from playlists directly on the Watch page or Playlist Details page
  - Dedicated **Watch History**, **Liked Videos**, and **Subscriptions** pages
- **Community Posts**
  - Create, edit, delete, and like text posts
  - View your own posts or an aggregated feed of your posts + subscribed creators' posts
- **Creator Studio Dashboard**
  - Real-time channel totals (`totalSubscribers`, `totalLikes`, `totalViews`, `totalVideos`)
  - Top-videos view comparison bar chart
  - Video management table to edit title/description/thumbnail, toggle `Published` / `Unpublished` status, or delete videos
- **Server Health Monitoring**
  - Automatic backend healthcheck (`GET /api/v1/healthcheck/`) with an offline retry banner when the Express server is unreachable

---

## Tech Stack

### Backend (`/src`)
- **Node.js** (ES Modules) & **Express** `^5.2.1`
- **MongoDB** & **Mongoose** `^9.10.0` (`mongoose-aggregate-paginate-v2` `^1.1.5`)
- **Authentication:** `jsonwebtoken` `^9.0.3`, `bcrypt` `^6.0.0`, `cookie-parser` `^1.4.7`, `cors` `^2.8.6`
- **Media Upload & Storage:** `multer` `^2.4.0`, `cloudinary` `^2.11.0`
- **Tooling:** `dotenv` `^17.4.2`, `nodemon` `^3.1.14`, `prettier` `^3.9.6`

### Frontend (`/frontend`)
- **React** `^19.1.0` & **React DOM** `^19.1.0`
- **Vite** `^6.2.5` & **@vitejs/plugin-react** `^4.3.4`
- **Tailwind CSS** `^4.1.3` (`@tailwindcss/vite`)
- **Routing:** `react-router-dom` `^7.4.1`
- **HTTP Client:** `axios` `^1.8.4`
- **Icons:** `lucide-react` `^0.487.0`

---

## Folder Structure

```text
LUCIYO/
├── src/
│   ├── controllers/
│   │   ├── comment.controller.js
│   │   ├── dashboard.controller.js
│   │   ├── healthcheck.controller.js
│   │   ├── like.controller.js
│   │   ├── playlist.controller.js
│   │   ├── subscription.controller.js
│   │   ├── tweet.controller.js
│   │   ├── user.controller.js
│   │   └── video.controller.js
│   ├── db/
│   │   └── index.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   └── multer.middleware.js
│   ├── models/
│   │   ├── comment.model.js
│   │   ├── like.model.js
│   │   ├── playlist.model.js
│   │   ├── subscription.model.js
│   │   ├── tweet.model.js
│   │   ├── user.model.js
│   │   └── video.model.js
│   ├── routes/
│   │   ├── comment.routes.js
│   │   ├── dashboard.routes.js
│   │   ├── healthcheck.routes.js
│   │   ├── like.routes.js
│   │   ├── playlist.routes.js
│   │   ├── subscription.routes.js
│   │   ├── tweet.routes.js
│   │   ├── user.routes.js
│   │   └── video.routes.js
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── asyncHandler.js
│   │   └── cloudinary.js
│   ├── app.js
│   ├── constants.js
│   └── index.js
├── frontend/
│   ├── public/
│   │   └── logo.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── channel/         # ChannelHeader, ChannelVideos
│   │   │   ├── comments/        # CommentForm, CommentList
│   │   │   ├── common/          # Loader, ErrorMessage, EmptyState, Modal, ProtectedRoute, Pagination
│   │   │   ├── community/       # TweetCard, TweetForm
│   │   │   ├── layout/          # Navbar, Sidebar, MobileSidebar, MainLayout, Footer
│   │   │   ├── playlist/        # PlaylistCard, PlaylistForm
│   │   │   └── video/           # VideoCard, VideoGrid, VideoPlayer, VideoActions, VideoDescription, VideoUploadForm
│   │   ├── context/             # AuthContext
│   │   ├── hooks/               # useAuth, useDebounce
│   │   ├── pages/               # Home, Login, Register, Watch, Search, Channel, Upload, Profile,
│   │   │                        # History, LikedVideos, Subscriptions, Playlists, PlaylistDetails,
│   │   │                        # Tweets, Dashboard, NotFound
│   │   ├── routes/              # AppRoutes
│   │   ├── services/            # api.js + 8 domain service modules
│   │   ├── utils/               # formatters.js, validators.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── .env.sample
└── package.json
```

---

## Database Models

Database name configured in `src/constants.js`: `Xtube`

| Model | Key Fields |
| :--- | :--- |
| **User** | `username`, `email`, `fullName`, `avatar`, `coverImage`, `watchHistory` (`[Video]`), `password`, `refreshToken` |
| **Video** | `videoFile`, `thumbnail`, `title`, `description`, `duration`, `views`, `isPublished`, `owner` (`User`) |
| **Comment** | `content`, `video` (`Video`), `owner` (`User`) |
| **Like** | `video` (`Video`), `comment` (`Comment`), `tweet` (`Tweet`), `likedBy` (`User`) |
| **Subscription** | `subscriber` (`User`), `channel` (`User`) |
| **Playlist** | `name`, `description`, `videos` (`[Video]`), `owner` (`User`) |
| **Tweet** | `content`, `owner` (`User`) |

---

## Frontend Routes

| Path | Page | Access |
| :--- | :--- | :--- |
| `/` | Home (Explore feed when signed in, welcome gate when signed out) | Public |
| `/login` | Sign In | Guest only |
| `/register` | Create Account | Guest only |
| `/watch/:videoId` | Video Player, Actions & Comments | Protected |
| `/search` | Search & Sort Results | Protected |
| `/channel/:username` | Channel Profile (Videos, Playlists, Community, Subscribers) | Protected |
| `/upload` | Upload Video & Thumbnail | Protected |
| `/profile` | Edit Account, Avatar, Cover Image & Password | Protected |
| `/history` | Watch History | Protected |
| `/liked-videos` | Liked Videos | Protected |
| `/subscriptions` | Subscribed Channels & Latest Uploads | Protected |
| `/playlists` | Manage Playlists | Protected |
| `/playlist/:id` | Playlist Details & Video List | Protected |
| `/community` | Community Posts (Tweets) | Protected |
| `/dashboard` | Creator Studio Analytics & Video Management | Protected |
| `*` | 404 Not Found | Public |

---

## Environment Variables

### Backend (`.env` in repository root)
Based on `.env.sample`:

```env
PORT=8000
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend (`frontend/.env`)
Based on `frontend/.env.example`:

```env
VITE_API_BASE_URL=/api/v1
```

> **Proxy & CORS Note:** `frontend/vite.config.js` proxies `/api` to `http://localhost:8000` so HTTP-only auth cookies work same-origin in local development even when backend `CORS_ORIGIN=*`. In production without the Vite proxy, set backend `CORS_ORIGIN` to the exact frontend URL (browsers reject `Access-Control-Allow-Origin: *` when `withCredentials: true`).

---

## Installation & Running Locally

### Prerequisites
- Node.js (v18+ recommended; tested on Node v24.18.0)
- MongoDB Atlas or local MongoDB URI
- Cloudinary account credentials

### 1. Start the Backend
From the project root:

```bash
npm install
npm run dev
```

Runs `nodemon -r dotenv/config src/index.js` on port `8000`.

### 2. Start the Frontend
In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite runs at `http://localhost:5173`.

### 3. Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## API Endpoints (`/api/v1`)

| Module | Method & Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| **Healthcheck** | `GET /healthcheck/` | No | Returns `{ status: "ok" }` |
| **Users** | `POST /users/register` | No | `multipart/form-data`: `fullName, email, username, password, avatar`, optional `coverImage` |
| **Users** | `POST /users/login` | No | `{ email \| username, password }` |
| **Users** | `POST /users/logout` | JWT | Clears auth cookies and DB refresh token |
| **Users** | `POST /users/refresh-token` | Cookie/Body | Refreshes access & refresh tokens |
| **Users** | `POST /users/change-password` | JWT | `{ oldPassword, newPassword }` |
| **Users** | `GET /users/current-user` | JWT | Returns authenticated user |
| **Users** | `PATCH /users/update-account` | JWT | `{ fullName, email }` |
| **Users** | `PATCH /users/avatar` | JWT | `multipart/form-data`: `avatar` |
| **Users** | `PATCH /users/cover-image` | JWT | `multipart/form-data`: `coverImage` |
| **Users** | `GET /users/c/:username` | JWT | Channel profile + subscription counts |
| **Users** | `GET /users/history` | JWT | User watch history |
| **Videos** | `GET /videos/` | JWT | Query: `page, limit, query, sortBy, sortType, userId` |
| **Videos** | `POST /videos/` | JWT | `multipart/form-data`: `title, description, videoFile, thumbnail` |
| **Videos** | `GET /videos/:videoId` | JWT | Increments `views` and updates `watchHistory` |
| **Videos** | `PATCH /videos/:videoId` | JWT | Owner only; `title, description`, optional `thumbnail` |
| **Videos** | `DELETE /videos/:videoId` | JWT | Owner only |
| **Videos** | `PATCH /videos/toggle/publish/:videoId` | JWT | Owner only; toggles `isPublished` |
| **Comments** | `GET /comments/:videoId` | JWT | Query: `page, limit` |
| **Comments** | `POST /comments/:videoId` | JWT | `{ content }` |
| **Comments** | `PATCH /comments/c/:commentId` | JWT | Owner only; `{ content }` |
| **Comments** | `DELETE /comments/c/:commentId` | JWT | Owner only |
| **Likes** | `POST /likes/toggle/v/:videoId` | JWT | Toggles video like |
| **Likes** | `POST /likes/toggle/c/:commentId` | JWT | Toggles comment like |
| **Likes** | `POST /likes/toggle/t/:tweetId` | JWT | Toggles tweet like |
| **Likes** | `GET /likes/videos` | JWT | Returns array of `{ video }` |
| **Subscriptions** | `GET /subscriptions/c/:channelId` | JWT | Subscribers of a channel |
| **Subscriptions** | `POST /subscriptions/c/:channelId` | JWT | Toggle subscribe/unsubscribe |
| **Subscriptions** | `GET /subscriptions/u/:subscriberId` | JWT | Subscribed channels + `latestVideo` |
| **Playlist** | `POST /playlist/` | JWT | `{ name, description }` |
| **Playlist** | `GET /playlist/user/:userId` | JWT | User's playlists |
| **Playlist** | `GET /playlist/:playlistId` | JWT | Playlist details + populated videos |
| **Playlist** | `PATCH /playlist/:playlistId` | JWT | Owner only; `{ name, description }` |
| **Playlist** | `DELETE /playlist/:playlistId` | JWT | Owner only |
| **Playlist** | `PATCH /playlist/add/:videoId/:playlistId` | JWT | Owner only |
| **Playlist** | `PATCH /playlist/remove/:videoId/:playlistId` | JWT | Owner only |
| **Tweets** | `POST /tweets/` | JWT | `{ content }` (text only) |
| **Tweets** | `GET /tweets/user/:userId` | JWT | Posts for a specific user |
| **Tweets** | `PATCH /tweets/:tweetId` | JWT | Owner only; `{ content }` |
| **Tweets** | `DELETE /tweets/:tweetId` | JWT | Owner only |
| **Dashboard** | `GET /dashboard/stats` | JWT | Returns `totalSubscribers`, `totalLikes`, `totalViews`, `totalVideos` |
| **Dashboard** | `GET /dashboard/videos` | JWT | Returns all creator videos (published & unpublished) |

---

## Known Backend Constraints

- All video, comment, like, subscription, playlist, tweet, and dashboard endpoints apply `verifyJWT`, so users must sign in before browsing videos.
- There is no notifications system, no nested comment replies, no tweet image attachment support, and no clear-history endpoint in the backend.
- `GET /tweets/` (global feed) does not exist; `/community` aggregates posts using `GET /tweets/user/:userId` for the signed-in user and their subscribed channels.
