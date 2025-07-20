# AI Meeting Summarizer & Action Tracker

## Overview
A Next.js application that provides AI-powered meeting transcription, summarization, and action item tracking. Integrates with Genkit AI framework for intelligent processing of meeting content.

## Features
- **Real-time Meeting Transcription**
- **AI-powered Summarization**
- **Action Item Extraction**
- **User Authentication**
- **Dashboard Analytics**
- **PDF Report Generation**

## Tech Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **UI Components**: Shadcn UI
- **Backend**: Next.js API Routes
- **Database**: Prisma ORM with SQL
- **AI Integration**: Genkit AI Framework
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS + CSS Modules

## Installation
1. Clone repository
2. Install dependencies:
```bash
npm install
```
3. Set up environment variables:
```env
DATABASE_URL="your_database_url"
NEXTAUTH_SECRET="your_secret_key"
# Add AI service keys if required
```
4. Database setup:
```bash
npx prisma migrate dev
```

## Usage
1. Start development server:
```bash
npm run dev
```
2. Access the dashboard at `http://localhost:3000`
3. Create new meetings through the web interface
4. View AI-generated summaries and action items
5. Export reports as PDF

## Configuration
Modify `prisma/schema.prisma` for database changes. Update AI flows in `src/ai/genkit.ts` for custom processing logic.

```
npx prisma migrate dev --name init-user-auth
```
