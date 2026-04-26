const runtime = {
  useDb: String(process.env.USE_DB || '').toLowerCase() === 'true',
};

module.exports = runtime;
