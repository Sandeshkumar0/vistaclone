require('dotenv').config();

const app = require('./app');
const { prisma } = require('./config/db');
const runtime = require('./config/runtime');

const PORT = process.env.PORT || 4000;

async function startServer() {
  try {
    if (runtime.useDb) {
      await prisma.$connect();
      console.log('Database connected, running in Prisma mode.');
    } else {
      console.log('USE_DB is false, running in demo mode.');
    }
  } catch (error) {
    console.error(`Database connection failed while USE_DB=true: ${error.message}`);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
