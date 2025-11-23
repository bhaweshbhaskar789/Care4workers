const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const {
  getProfile,
  updateProfile,
  getRecords,
  getQRCode,
} = require("../controllers/workerController");

router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.get("/records", auth, getRecords);
router.get("/qr", auth, getQRCode);

module.exports = router;

