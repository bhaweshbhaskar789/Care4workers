const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, enum: ["worker", "doctor", "ngo"], required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  aadhar: String,
  dob: Date,
  address: String,
  district: String,
  isActive: { type: Boolean, default: true },
  healthId: { type: String, unique: true },
});

module.exports = mongoose.model("User", userSchema);
