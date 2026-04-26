# Server

Express + Prisma-ready backend for the Week 1 MVP.

## Install

```bash
npm install
```

If you are using the workspace root:

```bash
npm install
```

## Run

```bash
npm run dev --workspace server
```

## Prisma

```bash
npm run prisma --workspace server -- generate
npm run prisma --workspace server -- migrate dev --name init
npm run seed --workspace server
```

## Environment

Copy `.env.example` to `.env` and set your Postgres connection and JWT secret.

## Future hooks

- Seller/subseller/admin flows can extend the `UserRole` enum.
- Inventory, CSV automation, WhatsApp, and pricing logic should live in services, not routes.
