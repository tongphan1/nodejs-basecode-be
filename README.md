# Familiar Backend API

A modern backend service built with Express, TypeScript, Prisma (MySQL), and BullMQ for background processing.

## 🛠️ Technologies

- **Node.js & Express**: API framework
- **TypeScript**: Type safety and better developer experience
- **Prisma ORM**: Database access and migrations
- **MySQL**: Primary database
- **Redis**: Caching and queue management
- **BullMQ**: Background job processing
- **Docker & Docker Compose**: Container management for local development

## 🚀 Getting Started

### Prerequisites

- Node.js
- Docker and Docker Compose
- Git

### Setup Local Environment

```bash
npm install
```

Generate Prisma Client:

```bash
npx prisma generate
```

```bash
npx prisma migrate dev
```

```bash
npm run dev
```

## Job Queue System

The project uses BullMQ with Redis for processing background jobs. Each job type can be scaled independently.

### Worker Structure

```
src/workers/
  ├── runners/                 <- Entry point scripts
  │   ├── email-worker.ts      <- Email worker runner 
  │   └── all-workers.ts       <- Run all workers
  │
  └── processors/              <- Job processor implementations
      └── email/
          ├── email.processor.ts  <- Configuration
          └── email.handler.ts    <- Processing logic
```

### Available Jobs

- Email sending

### Running Workers

To run all job workers together:

```bash
npm run workers
```

To run specific worker types:

```bash
# Run email worker only
npm run email-worker

# Run with custom concurrency
EMAIL_WORKER_CONCURRENCY=10 npm run email-worker
```

### Testing Job Queue

```bash
# Send test email through queue
npm run test-email
```

### Production Deployment

For production, you can use:

1. PM2 process manager:

```bash
# Start with PM2
pm2 start dist/workers/runners/all-workers.js --name "all-workers"

# Or run specific workers with multiple instances
pm2 start dist/workers/runners/email-worker.js --name "email-workers" -i 3
```

2. Docker Compose:

```bash
# Start Redis and workers
docker-compose up -d
```

See docker-compose.yml for worker configuration.

## 🤝 Contributing

Please follow our [Development Rules](./.cursor/rules/deployment-guide.mdc) when contributing to this project.
