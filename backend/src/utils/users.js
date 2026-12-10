// The fields of a user row that are safe to send to the client.
function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isVerified: u.is_verified,
    twoFactorEnabled: u.twofa_enabled,
    createdAt: u.created_at,
  };
}

module.exports = { publicUser };
