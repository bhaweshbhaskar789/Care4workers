const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role }, // payload
    process.env.JWT_SECRET, // secret key from .env
    { expiresIn: "30d" }    // token validity
  );
};

module.exports = generateToken;
