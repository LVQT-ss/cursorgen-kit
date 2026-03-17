# Neo Blog - Tutorial Blog with Neo-Brutalism Design

A full-stack tutorial blog application built with **Next.js** (frontend), **NestJS** (backend), **PostgreSQL** (database), and **Firebase Storage** (image upload). Features a bold **neo-brutalism** design style with a **shadcn-style** admin panel.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, Tailwind CSS 4, shadcn/ui-style components |
| Backend | NestJS 11, TypeORM, Passport JWT |
| Database | PostgreSQL |
| Image Storage | Firebase Storage |
| Design | Neo-Brutalism |

## Features

- **Public Blog** - Tutorial-style blog with neo-brutalism design
- **Admin Dashboard** - Post management with shadcn-style UI components
- **Markdown Editor** - Write tutorials in Markdown with live preview
- **Image Upload** - Upload images to Firebase Storage
- **JWT Authentication** - Secure admin access
- **Categories & Tags** - Organize tutorials
- **Responsive Design** - Mobile-first approach

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL
- Firebase project (optional, for image upload)

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb neo_blog
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run start:dev
```

The backend runs on `http://localhost:4000`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000`.

### 4. Create Admin Account

Visit `http://localhost:3000/admin/login` and click "Create Default Admin" to seed the database with:
- **Email:** admin@neoblog.com
- **Password:** admin123

## Environment Variables

### Backend (`backend/.env`)

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=neo_blog
JWT_SECRET=your-secret-key
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FRONTEND_URL=http://localhost:3000
PORT=4000
```

### Frontend

Set `NEXT_PUBLIC_API_URL` environment variable to point to the backend API (defaults to `http://localhost:4000/api`).

## Firebase Setup (Optional)

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firebase Storage
3. Generate a service account key (Project Settings > Service Accounts > Generate new private key)
4. Set the `FIREBASE_SERVICE_ACCOUNT` env var to the JSON content of the key file
5. Set `FIREBASE_STORAGE_BUCKET` to your bucket name

If Firebase is not configured, the upload service will return placeholder URLs.

## Project Structure

```
├── backend/              # NestJS API
│   ├── src/
│   │   ├── auth/         # JWT authentication
│   │   ├── blog/         # Blog post CRUD
│   │   ├── upload/       # Firebase image upload
│   │   ├── config/       # Database configuration
│   │   └── entities/     # TypeORM entities
│   └── .env.example
├── frontend/             # Next.js App
│   ├── src/
│   │   ├── app/          # App Router pages
│   │   │   ├── admin/    # Admin dashboard
│   │   │   └── blog/     # Public blog pages
│   │   ├── components/
│   │   │   ├── ui/       # shadcn-style components
│   │   │   ├── blog/     # Blog layout components
│   │   │   └── admin/    # Admin components
│   │   └── lib/          # Utilities and API client
│   └── next.config.ts
└── docker-compose.yml    # PostgreSQL setup
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Login |
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/seed` | No | Create default admin |
| GET | `/api/auth/profile` | Yes | Get current user |
| GET | `/api/posts` | No | List published posts |
| GET | `/api/posts/slug/:slug` | No | Get post by slug |
| GET | `/api/posts/categories` | No | Get all categories |
| GET | `/api/posts/admin/all` | Yes | List all posts (admin) |
| GET | `/api/posts/:id` | Yes | Get post by ID |
| POST | `/api/posts` | Yes | Create post |
| PATCH | `/api/posts/:id` | Yes | Update post |
| DELETE | `/api/posts/:id` | Yes | Delete post |
| POST | `/api/upload/image` | Yes | Upload image |
