const mongoose = require("mongoose");

const healthRecordSchema = new mongoose.Schema({
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  prescriptions: [
    { doctor: String, details: String, date: Date, file: String, parsedSummary: String, suggestions: [String] }
  ],
  tests: [
    { doctor: String, details: String, date: Date, file: String, parsedSummary: String, suggestions: [String] }
  ],
  vaccinations: [
    { doctor: String, vaccine: String, date: Date, file: String, parsedSummary: String, suggestions: [String] }
  ],
  analyses: [
    { type: String, summary: String, suggestions: [String], date: Date }
  ],
  alerts: [
    { level: { type: String, enum: ["info", "warn", "critical"], default: "info" }, message: String, date: Date }
  ],
  assistantChats: [
    { role: String, text: String, date: Date }
  ],
});

module.exports = mongoose.model("HealthRecord", healthRecordSchema);
