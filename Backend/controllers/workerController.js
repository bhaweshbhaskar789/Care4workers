const User = require("../models/User");
const HealthRecord = require("../models/HealthRecord");
const QRCode = require("qrcode");

// Get Worker Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update Worker Profile
exports.updateProfile = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      req.body,
      { new: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Error updating profile", error: error.message });
  }
};

// Get Worker Health Records
exports.getRecords = async (req, res) => {
  try {
    const records = await HealthRecord.findOne({ workerId: req.user._id });
    if (!records) {
      return res.json({
        prescriptions: [],
        tests: [],
        vaccinations: [],
      });
    }
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Error fetching records", error: error.message });
  }
};

// Generate & Get QR Code (Health ID encoded)
exports.getQRCode = async (req, res) => {
  try {
    if (!req.user.healthId) {
      return res.status(400).json({ message: "Health ID not found for user" });
    }

    const qr = await QRCode.toDataURL(req.user.healthId);
    res.json({ healthId: req.user.healthId, qr });
  } catch (error) {
    res.status(500).json({ message: "Error generating QR", error: error.message });
  }
};
