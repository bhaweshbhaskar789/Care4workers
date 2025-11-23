const express = require("express");
const {
  getWorkerStats,
  getDiseaseTrends,
  getVaccinationCoverage,
  getDistrictReports,
} = require("../controllers/ngoController");

const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

// Only NGO/Gov role can access
const ngoOnly = (req, res, next) => {
  if (req.user.role !== "ngo") return res.status(403).json({ message: "Access denied" });
  next();
};

router.get("/workers/stats", authMiddleware, ngoOnly, getWorkerStats);
router.get("/disease/trends", authMiddleware, ngoOnly, getDiseaseTrends);
router.get("/vaccination/coverage", authMiddleware, ngoOnly, getVaccinationCoverage);
router.get("/district/reports", authMiddleware, ngoOnly, getDistrictReports);

module.exports = router;
