# AI Meeting Summarizer & Action Tracker

## Overview
This application provides AI-powered meeting transcription, summarization, and action item tracking. It features secure authentication, a dashboard for meeting history, and a modern UI built with Next.js, Prisma, and MySQL.

---

## Features
- **User Authentication:** Signup/Login with JWT-based session management and MySQL storage.
- **Protected Routes:** Only authenticated users can access the dashboard, meeting analysis, and profile pages. Unauthenticated users are redirected to `/login`.
- **Meeting Analysis:** Upload or transcribe meeting audio, or paste transcripts to generate AI-powered summaries and action items.
- **Action Item Management:** View, edit, assign, and track action items for each meeting.
- **Profile Management:** View and update your user profile. Logout securely.
- **PDF Export:** Download meeting summaries and action items as PDF reports.

---

## Authentication & Security
- **JWT Authentication:**
  - On login, a JWT is set as an HTTP-only cookie (`token`).
  - All protected routes (including `/`, `/dashboard`, `/profile`, etc.) require a valid JWT.
  - Middleware automatically redirects unauthenticated users to `/login`.
- **Logout:**
  - Clears the JWT cookie and redirects to `/login`.

---

## Setup & Running

### 1. Clone the Repository
```
git clone <repo-url>
cd ai_meeting_summarizer
```

### 2. Install Dependencies
```
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the project root:
```
DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your_super_secret_key"
```

### 4. Set Up the Database
```
npx prisma migrate dev --name init-user-auth
```

### 5. Start the Development Servers
- **Next.js frontend:**
  ```
  npm run dev
  ```
- **Genkit backend (if used):**
  ```
  npm run genkit:dev
  ```

### 6. Access the App
- Open [http://localhost:3000](http://localhost:3000) (or your configured port).

---

## Usage
- **Sign up** for a new account or log in with existing credentials.
- **Analyze a new meeting** from the dashboard or sidebar.
- **View and manage action items** and meeting history.
- **Edit your profile** or logout from the profile page.

---

## Roadmap & Contribution
- See `requirements.txt` for the project roadmap and TODOs.
- Contributions are welcome! Please open issues or pull requests for improvements.

---

## License
MIT
