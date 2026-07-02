# Event-Driven Notification Dispatcher

A simple, asynchronous notification dispatch system using Node.js, Express.js, and SQLite.

## Project Overview

This project implements an event-driven design pattern where a client can post business events (e.g., `order_placed`). The server validates the request, records the event and a corresponding notification task in the SQLite database with a `pending` status, adds it to an in-memory queue, and returns an immediate response (`HTTP 202 Accepted`) to the user. A background worker runs concurrently, processing the enqueued tasks independently of the request-response lifecycle.

## Features

- **Asynchronous Processing**: Immediately offloads notification delivery to a background worker to minimize client wait time.
- **Persistent Log**: Every event and notification state change is logged in SQLite.
- **Simulation**: Background worker simulates network delay and random failure rates to mimic real-world distributed notification services.
- **Strict Validations**: Input payloads are sanitized and validated to block corrupt data.

## Folder Structure

```text
project-root/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── controllers/
│   │   └── eventController.js
│   ├── services/
│   │   ├── eventService.js
│   │   ├── notificationService.js
│   │   └── queueWorker.js
│   ├── routes/
│   │   └── eventRoutes.js
│   └── db/
│       ├── database.js
│       └── schema.sql
├── architecture-diagram.md
├── README.md
├── package.json
├── .env.example
├── .env
└── .gitignore
```

## Technologies Used

- **Node.js**: Asynchronous JavaScript runtime environment.
- **Express.js**: Minimal and flexible Node.js web application framework.
- **SQLite & better-sqlite3**: Light-weight, self-contained SQL database engine with synchronous, performant JS bindings.
- **dotenv**: Module that loads environment variables from a `.env` file.
- **nodemon** (dev dependency): Tool that restarts the node application when file changes are detected.

## Installation

1. Clone or download this project.
2. Install dependencies:
   ```bash
   npm install
   ```

## Environment Variables

Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
Inside the `.env` file:
- `PORT`: Port on which the Express server will listen (default: `3000`).
- `DB_PATH`: Path to the SQLite database file (default: `database.sqlite`).

## Database Initialization

The database initializes automatically when the application starts. The system reads `src/db/schema.sql` and creates the `events` and `notifications` tables if they do not exist.

## Running the Application

### Production Mode
To run the server in standard production mode:
```bash
npm start
```

### Development Mode
To run with auto-reload (using nodemon):
```bash
npm run dev
```

## API Documentation

### POST `/api/v1/events`

Receives business events for processing.

#### Request Body
```json
{
  "event_type": "order_placed",
  "recipient": "user@example.com",
  "data": {
    "order_id": 101
  }
}
```

#### Validations
- `event_type`: Required (string)
- `recipient`: Required (string)

If either field is missing, the response is `HTTP 400 Bad Request`.

#### Sample Success Response (`HTTP 202 Accepted`)
```json
{
  "message": "Event accepted for processing",
  "tracking_id": 1,
  "notification_id": 1,
  "status": "pending"
}
```

#### Sample Validation Error Response (`HTTP 400 Bad Request`)
```json
{
  "error": "event_type and recipient are required"
}
```

#### Sample Invalid JSON Error Response (`HTTP 400 Bad Request`)
```json
{
  "error": "Invalid JSON"
}
```

#### Sample Server Error Response (`HTTP 500 Internal Server Error`)
```json
{
  "error": "Internal server error"
}
```

## Queue Explanation

The queue is implemented inside `src/services/queueWorker.js` using a plain JavaScript array (`[]`).
- **Enqueueing**: When an event is accepted, the controller inserts a database record and calls `enqueueNotification()`, which pushes the notification object onto the array (`queue.push(notification)`).
- **Processing**: The worker retrieves elements from the front of the queue using `queue.shift()` and runs them.
- **Independence**: The background worker is started at server launch. It uses a recursive scheduling pattern powered by `setTimeout()` to continually run separately from Express HTTP requests.

## Background Worker Details

- **Delay**: Each notification is delayed by a random duration between 500 ms and 1000 ms before simulation, representing typical API/network request latency.
- **Simulation**: The worker simulates a 10% failure rate:
  - **90% Success Rate**: The notification status is updated in the database to `completed`.
  - **10% Failure Rate**: The notification status is updated to `failed` and `retry_count` is incremented.

## Error Handling

- **Missing `event_type` / `recipient`**: Catches missing properties and replies immediately with a `400 Bad Request` code and specific explanation payload.
- **Invalid JSON**: An Express middleware catches malformed JSON syntaxes and responds with a formatted `400` response.
- **Database Failures**: Connection or execution failures throw errors that are caught by controller/middleware blocks and returned as an `Internal server error` (`HTTP 500`).
- **Queue Processing Failures**: The worker wraps execution steps in a try/catch block to prevent crash-loops if database updates fail during queue processing.

## Assumptions

- The default channel for every notification is `email`.
- An in-memory queue array is acceptable because this is a simplified, non-distributed notification system.
- Standard CommonJS module syntax is used.

## Limitations

- **In-Memory Volatility**: If the server restarts, any uncompleted notifications remaining in the in-memory array will be lost. To recover them in production, a process reboot recovery function would need to read `pending` rows from the database.
- **Single Instance**: Because the queue is in-memory, it cannot be shared across multiple horizontal instances (servers).
