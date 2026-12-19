function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || "");
}

function register(req) {
  const errors = [];
  const { name, email, password, role } = req.body;
  if (!name || !name.trim()) errors.push("name is required");
  if (!email || !isEmail(email)) errors.push("a valid email is required");
  if (!password || password.length < 6)
    errors.push("password must be at least 6 characters");
  if (role && !["admin", "staff"].includes(role))
    errors.push("role must be admin or staff");
  return errors;
}

function login(req) {
  const errors = [];
  const { email, password } = req.body;
  if (!email || !isEmail(email)) errors.push("a valid email is required");
  if (!password) errors.push("password is required");
  return errors;
}

module.exports = { register, login };
