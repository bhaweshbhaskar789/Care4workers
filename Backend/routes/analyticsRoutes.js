const express = require("express");
const { getMedicineStats, getTopDiseases, getPatientsPerMonth } = require("../controllers/analyticsController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Only doctor can view analytics
const doctorOnly = (req, res, next) => {
  if (req.user.role !== "doctor") return res.status(403).json({ message: "Access denied" });
  next();
};

router.get("/medicines", authMiddleware, doctorOnly, getMedicineStats);
router.get("/top-diseases", authMiddleware, doctorOnly, getTopDiseases);
router.get("/patients-per-month", authMiddleware, doctorOnly, getPatientsPerMonth);

module.exports = router;
