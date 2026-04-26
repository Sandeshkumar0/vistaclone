module.exports = function(io) {
  io.on('connection', (socket) => {
    console.log('Client connected for notifications');
  });
};