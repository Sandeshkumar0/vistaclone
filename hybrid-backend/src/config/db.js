let mongoose = null;

try {
  // Optional dependency: file mode works even if mongoose is not installed yet.
  // eslint-disable-next-line global-require
  mongoose = require('mongoose');
} catch {
  mongoose = null;
}

function isDbEnabled() {
  return String(process.env.USE_DB).toLowerCase() === 'true';
}

function isMongoConnected() {
  return Boolean(mongoose && mongoose.connection && mongoose.connection.readyState === 1);
}

function canUseMongo() {
  return isDbEnabled() && isMongoConnected();
}

async function connectMongo() {
  if (!isDbEnabled()) {
    return { mode: 'file', connected: false };
  }

  if (!mongoose) {
    console.warn('Mongoose is not installed. Falling back to JSON file storage.');
    return { mode: 'file', connected: false };
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    return { mode: 'mongo', connected: true };
  } catch (error) {
    console.warn(`MongoDB connection failed. Falling back to JSON storage. ${error.message}`);
    return { mode: 'file', connected: false };
  }
}

module.exports = {
  mongoose,
  connectMongo,
  isDbEnabled,
  isMongoConnected,
  canUseMongo,
};
