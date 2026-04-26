export function getPostLoginPath(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'SELLER') return '/seller';
  return '/dashboard';
}
