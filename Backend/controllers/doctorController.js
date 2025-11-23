const HealthRecord = require("../models/HealthRecord");
const User = require("../models/User");

// Get health record by healthId
exports.getRecordsByHealthId = async (req, res) => {
  const worker = await User.findOne({ healthId: req.params.healthId });
  if (!worker) return res.status(404).json({ message: "Worker not found" });
  const records = await HealthRecord.findOne({ workerId: worker._id });
  res.json({ worker, records });
};

// Add prescription/test/vaccine
exports.addRecord = async (req, res) => {
  const { type } = req.params; // prescription/test/vaccination
  const worker = await User.findOne({ healthId: req.params.healthId });
  if (!worker) return res.status(404).json({ message: "Worker not found" });

  let record = await HealthRecord.findOne({ workerId: worker._id });
  if (!record) record = await HealthRecord.create({ workerId: worker._id, prescriptions: [], tests: [], vaccinations: [] });

  record[type].push({ ...req.body, doctor: req.user.name, date: new Date() });
  await record.save();
  res.json(record);
};
