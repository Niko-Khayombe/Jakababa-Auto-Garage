# Jakababa Auto Garage

A full-stack automotive garage website and management platform built with React, TypeScript, NestJS, Prisma and PostgreSQL.

## Features

- Public website with Home, About, Services, Gallery and Contact pages
- Appointment requests and customer enquiries
- WhatsApp contact integration
- Admin dashboard for managing appointments, enquiries, services, gallery and settings
- AI-powered customer assistant with a rules-based fallback
- Secure admin authentication
- PostgreSQL database with Prisma migrations

## Technology Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS

**Backend:** NestJS, TypeScript, Prisma

**Database:** PostgreSQL

## Local Development

### Requirements

- Node.js
- npm
- Docker

### 1. Start the database

From the project root:

    docker compose up -d

### 2. Configure the backend

    cd server
    cp .env.example .env

Update the local environment settings. Generate a secure JWT secret and configure the database connection.

### 3. Install dependencies and prepare the database

    npm install
    npx prisma migrate deploy
    npx prisma generate

### 4. Start the backend

    npm run start:dev

The API runs on port 4000. Swagger documentation is available at `/docs`.

### 5. Configure and start the frontend

In another terminal:

    cd client
    cp .env.example .env
    npm install
    npm run dev

The frontend runs at `http://localhost:5173`.

## Environment Variables

Backend configuration is stored in `server/.env`. Frontend configuration is stored in `client/.env`.

Never commit real environment files, passwords, API keys or JWT secrets.

## Production Notes

- Use a managed PostgreSQL database.
- Set strong production secrets.
- Configure the frontend origin in the backend CORS settings.
- Run Prisma migrations before serving production traffic.
- Configure `VITE_API_URL` with the deployed API URL.

## Gallery

Gallery images marked as illustrative are reference images, not verified customer projects.

## Appointment Requests

Submitting an appointment form sends a request. It does not mean the appointment is confirmed.
