# EasySalon Backend

## Setup

1. Install dependencies:
   `npm install`
2. Copy environment variables:
   `cp .env.example .env`
3. Update `.env` with your MongoDB URI and JWT secret.
4. Run the server:
   `npm run dev`

## Scripts

- `npm run dev` starts the backend with nodemon.
- `npm start` starts the backend in normal mode.

## API Base URL

`http://localhost:5050/api`

## Swagger Docs

- Swagger UI: `http://localhost:5050/api-docs`
- OpenAPI JSON: `http://localhost:5050/api-docs.json`

## Main Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /salons`
- `GET /salons/me`
- `PUT /salons/me`
- `POST /services`
- `GET /services`
- `PUT /services/:serviceId`
- `DELETE /services/:serviceId`
- `POST /queues`
- `GET /queues/:salonId`
- `PATCH /queues/:queueId/start`
- `PATCH /queues/:queueId/complete`
