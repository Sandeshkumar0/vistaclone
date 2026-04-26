# Custom Print Platform

Week 1 MVP for a modern custom printing platform inspired by the workflow of platforms like Vistaprint, but with a distinct, minimal UI and a clean scalable codebase.

## Week 1 Scope

- User authentication
- Product listing
- Product details with customize placeholder
- Protected dashboard
- Prisma-ready backend structure
- Responsive frontend with a unique visual identity

## Folder Structure

- `client/`
- `client/src/components`
- `client/src/common`
- `client/src/pages`
- `client/src/layouts`
- `client/src/services`
- `client/src/context`
- `client/src/routes`
- `client/src/utils`
- `client/src/hooks`
- `server/`
- `server/prisma`
- `server/src/controllers`
- `server/src/services`
- `server/src/routes`
- `server/src/middlewares`
- `server/src/utils`
- `server/src/config`

## Setup

1. Install dependencies from the workspace root:

```bash
npm install
```

2. Copy the environment files:

```bash
copy server\.env.example server\.env
copy client\.env.example client\.env
```

3. Create the database, then run Prisma:

```bash
npm run prisma --workspace server -- generate
npm run prisma --workspace server -- migrate dev --name init
npm run seed
```

4. Start the backend and frontend in two terminals:

```bash
npm run dev:server
npm run dev:client
```

## Environment Variables

Server:

- `PORT`
- `DATABASE_URL`
- `JWT_SECRET`
- `CLIENT_URL`
- `CANVA_CLIENT_ID`
- `CANVA_CLIENT_SECRET`

Client:

- `VITE_API_URL`
- Canva settings are fetched from `GET /api/integrations/canva`.

## Week 2 Notes

- The customize page is intentionally a placeholder bridge for the editor.
- Seller, subseller, admin, inventory, CSV automation, WhatsApp, and offline sync are reserved for later modules.
- The code is organized so those features can slot into services and controllers without rewiring the whole app.
