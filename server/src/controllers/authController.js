const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const authService = require('../services/authService');
const { validateSignupPayload, validateLoginPayload } = require('../validations/authValidation');

const signup = asyncHandler(async (req, res) => {
  const validationError = validateSignupPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const { name, email, password, role } = req.body;
  const result = await authService.createUser({
    name,
    email,
    password,
    role,
  });

  res.status(201).json({
    message: 'Signup successful.',
    ...result,
  });
});

const login = asyncHandler(async (req, res) => {
  const validationError = validateLoginPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const { email, password } = req.body;
  const result = await authService.loginUser({
    email,
    password,
  });

  res.json({
    message: 'Login successful.',
    ...result,
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user.id);

  if (!user) {
    throw httpError('User not found.', 404);
  }

  res.json({ user });
});

const logout = asyncHandler(async (req, res) => {
  res.json({ message: 'Logout successful.' });
});

module.exports = {
  signup,
  login,
  me,
  logout,
};
