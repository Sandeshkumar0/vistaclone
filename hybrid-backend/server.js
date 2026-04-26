require('dotenv').config();

const app = require('./src/app');
const { connectMongo } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectMongo();

  app.listen(PORT, () => {
    const useDb = String(process.env.USE_DB).toLowerCase() === 'true';
    console.log(`Hybrid backend listening on port ${PORT}`);
    console.log(useDb ? 'Mongo mode enabled if connection succeeds.' : 'File mode enabled.');
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
