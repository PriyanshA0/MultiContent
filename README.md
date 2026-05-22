# MultiContent

MultiContent is a Next.js App Router platform for social media cross-posting. Users sign in with Clerk, connect social accounts, compose one post (text + image), and publish to multiple networks in one action.

## Stack

- Next.js 16 (App Router, TypeScript)
- Clerk authentication
- MongoDB with Mongoose
- Cloudinary image uploads (`next-cloudinary`)
- Tailwind CSS + shadcn/ui style primitives
- Platform publishers for Twitter, LinkedIn, Instagram, and Facebook

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.local.example .env.local
```

3. Fill in required values in `.env.local`.

4. Start development server:

```bash
npm run dev
```

App runs at `http://localhost:3000`.

## Implemented Features

- Clerk sign-in/sign-up routes and protected dashboard sections
- MongoDB user/profile/post models
- Clerk webhook sync route: `POST /api/webhooks/clerk`
- Profile update API and UI
- Connections page with OAuth connect/disconnect actions
- Compose screen with:
	- content editor
	- Cloudinary upload widget
	- per-platform selectors
	- live preview tabs
	- publish action + toast feedback
	- recent post history
- Publish orchestration route: `POST /api/publish`

## API Endpoints

- `GET/PATCH /api/user`
- `POST /api/upload`
- `GET /api/social/connect/[platform]`
- `GET /api/social/callback/[platform]`
- `DELETE /api/social/disconnect/[platform]`
- `POST /api/publish`
- `POST /api/webhooks/clerk`

## Notes

- Pinterest and Threads are shown as coming-soon placeholders.
- Video upload is intentionally disabled as a future Pro feature.
- OAuth provider app settings and callback URLs must match your `.env.local` values.
