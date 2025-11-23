const User = require("../models/User");
const HealthRecord = require("../models/HealthRecord");

// Worker stats
exports.getWorkerStats = async (req, res) => {
  const total = await User.countDocuments({ role: "worker" });
  const active = await User.countDocuments({ role: "worker", isActive: true });
  res.json({ total, active, inactive: total - active });
};

// Disease trends
exports.getDiseaseTrends = async (req, res) => {
  const records = await HealthRecord.find();
  const trendData = {};
  const allDates = [];
  records.forEach(rec => {
    rec.prescriptions.forEach(p => {
      const disease = p.details.split(":")[0];
      const date = new Date(p.date).toISOString().slice(0,10);
      if (!trendData[disease]) trendData[disease] = {};
      trendData[disease][date] = (trendData[disease][date] || 0) + 1;
      if (!allDates.includes(date)) allDates.push(date);
    });
  });
  allDates.sort();
  const datasets = Object.keys(trendData).map((disease, i) => ({
    label: disease,
    data: allDates.map(date => trendData[disease][date] || 0),
    borderColor: ["#FF6384","#36A2EB","#FFCE56","#4BC0C0","#9966FF"][i%5],
    fill:false
  }));
  res.json({ dates: allDates, datasets });
};

// Vaccination coverage
exports.getVaccinationCoverage = async (req,res)=>{
  const records = await HealthRecord.find();
  const coverage = {};
  records.forEach(r => r.vaccinations.forEach(v => coverage[v.vaccine]=(coverage[v.vaccine]||0)+1));
  res.json(coverage);
};

// District reports
exports.getDistrictReports = async (req,res)=>{
  const workers = await User.find({ role:"worker" });
  const reports = workers.map(w=>({
    name: w.name,
    district: w.district,
    healthId: w.healthId,
    isActive: w.isActive?"Active":"Inactive"
  }));
  res.json(reports);
};
