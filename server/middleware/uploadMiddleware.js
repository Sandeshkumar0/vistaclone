const multer = require('multer');
// Memory storage for cloudinary upload
const storage = multer.memoryStorage();
exports.upload = multer({ storage });
// TODO: Implement cloudinary integration