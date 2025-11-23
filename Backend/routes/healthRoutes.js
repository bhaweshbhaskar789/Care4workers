const express = require("express");
const {
  getWorkerHealth,
  addPrescription,
  addTestReport,
  addVaccination,
  uploadRecordFile,
  uploadMultipleFiles,
  scanForAlerts,
  aiChat,
  analyzeRecordFile,
  updateRecordItem,
  deleteRecordItem,
  getRecommendations,
} = require("../controllers/healthController");
const authMiddleware = require("../middleware/authMiddleware");
const { upload, uploadMultiple } = require("../middleware/upload");

const router = express.Router();

// Only doctor role can add/update records
const doctorOnly = (req, res, next) => {
  if (req.user.role !== "doctor") return res.status(403).json({ message: "Access denied" });
  next();
};

// Routes
router.get("/:healthId/health", authMiddleware, getWorkerHealth);
router.post("/:healthId/prescription", authMiddleware, doctorOnly, addPrescription);
router.post("/:healthId/test", authMiddleware, doctorOnly, addTestReport);
router.post("/:healthId/vaccination", authMiddleware, doctorOnly, addVaccination);
router.post("/:healthId/upload", authMiddleware, doctorOnly, upload.single("file"), uploadRecordFile);
router.post("/:healthId/:category/upload", authMiddleware, doctorOnly, upload.single("file"), uploadRecordFile);
router.post("/:healthId/:category/upload-multiple", authMiddleware, doctorOnly, uploadMultiple.array("files", 10), uploadMultipleFiles);
router.post("/:healthId/analyze-file", authMiddleware, doctorOnly, upload.single("file"), analyzeRecordFile);
router.get("/alerts/scan", authMiddleware, scanForAlerts);
router.post("/:healthId/chat", authMiddleware, doctorOnly, aiChat);
router.put("/:healthId/:category/:index", authMiddleware, doctorOnly, updateRecordItem);
router.delete("/:healthId/:category/:index", authMiddleware, doctorOnly, deleteRecordItem);
router.get("/:healthId/recommendations", authMiddleware, doctorOnly, getRecommendations);

module.exports = router;
