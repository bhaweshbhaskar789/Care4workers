const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const {
  getWorkerHealth,
  addPrescription,
  addTestReport,
  addVaccination,
} = require("../controllers/healthController");

// doctor-only guard
function doctorOnly(req, res, next) {
  if (req.user?.role !== "doctor") return res.status(403).json({ message: "Access denied" });
  next();
}

router.get("/records/:healthId/health", auth, doctorOnly, getWorkerHealth);
router.post("/records/:healthId/prescription", auth, doctorOnly, addPrescription);
router.post("/records/:healthId/test", auth, doctorOnly, addTestReport);
router.post("/records/:healthId/vaccination", auth, doctorOnly, addVaccination);

module.exports = router;

