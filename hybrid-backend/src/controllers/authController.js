const { asyncHandler } = require('../utils/asyncHandler');
const userService = require('../services/userService');

const register = asyncHandler(async (req, res) => {
  const result = await userService.registerUser(req.body);
  res.status(201).json({
    message: 'Registration successful.',
    ...result,
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await userService.loginUser(req.body);
  res.json({
    message: 'Login successful.',
    ...result,
  });
});

module.exports = {
  register,
  login,
};
