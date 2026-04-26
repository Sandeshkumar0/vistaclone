function validateSignupPayload(body) {
  const { name, email, password, role } = body || {};

  if (!name || !email || !password) {
    return 'Name, email, and password are required.';
  }

  if (String(password).length < 8) {
    return 'Password must be at least 8 characters long.';
  }

  if (role && !['CUSTOMER', 'SELLER'].includes(String(role).toUpperCase())) {
    return 'Role must be either CUSTOMER or SELLER.';
  }

  return null;
}

function validateLoginPayload(body) {
  const { email, password } = body || {};

  if (!email || !password) {
    return 'Email and password are required.';
  }

  return null;
}

module.exports = {
  validateSignupPayload,
  validateLoginPayload,
};
