const HealthRecord = require("../models/HealthRecord");

// Medicines distribution (from prescriptions parsed suggestions/details)
exports.getMedicineStats = async (req, res) => {
  try {
    const records = await HealthRecord.find();
    const map = {};
    for (const rec of records) {
      for (const p of rec.prescriptions || []) {
        // Extract medicine tokens from details (naive) and suggestions if available
        const base = (p.details || "").split(":")[1] || p.details || "";
        const tokens = base.split(/[,;] +|\s+/).filter((t) => t.length > 2);
        for (const t of tokens.slice(0, 3)) map[t] = (map[t] || 0) + 1;
        for (const s of p.suggestions || []) {
          const words = (s || "").split(/\s+/).filter((w) => w.length > 3);
          for (const w of words.slice(0, 2)) map[w] = (map[w] || 0) + 1;
        }
      }
    }
    res.json(map);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Top diseases (from prescription details prefix before ':')
exports.getTopDiseases = async (req, res) => {
  try {
    const records = await HealthRecord.find();
    const diseaseCounts = {};
    records.forEach((rec) => {
      (rec.prescriptions || []).forEach((p) => {
        const disease = (p.details || "").split(":")[0].trim();
        if (!disease) return;
        diseaseCounts[disease] = (diseaseCounts[disease] || 0) + 1;
      });
    });
    res.json(diseaseCounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Patients per month (any activity)
exports.getPatientsPerMonth = async (req, res) => {
  try {
    const records = await HealthRecord.find();
    const monthMap = {}; // yyyy-mm -> count
    const touch = (d) => {
      const dt = new Date(d || Date.now());
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      monthMap[key] = (monthMap[key] || 0) + 1;
    };
    for (const rec of records) {
      for (const p of rec.prescriptions || []) touch(p.date);
      for (const t of rec.tests || []) touch(t.date);
      for (const v of rec.vaccinations || []) touch(v.date);
    }
    res.json(monthMap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
