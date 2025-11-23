const HealthRecord = require("../models/HealthRecord");
const User = require("../models/User");
const path = require("path");
const fs = require("fs");

// Fetch health record by healthId
exports.getWorkerHealth = async (req, res) => {
  try {
    const { healthId } = req.params;
    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    let record = await HealthRecord.findOne({ workerId: worker._id });
    if (!record) {
      record = await HealthRecord.create({ workerId: worker._id });
    }

    // Return worker summary plus record arrays to match frontend expectations
    res.json({
      worker: {
        _id: worker._id,
        name: worker.name,
        healthId: worker.healthId,
      },
      prescriptions: record.prescriptions || [],
      tests: record.tests || [],
      vaccinations: record.vaccinations || [],
      analyses: record.analyses || [],
      alerts: record.alerts || [],
      assistantChats: record.assistantChats || [],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add prescription
exports.addPrescription = async (req, res) => {
  try {
    const { healthId } = req.params;
    const { doctor, details } = req.body;

    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOneAndUpdate(
      { workerId: worker._id },
      { $push: { prescriptions: { doctor: doctor || req.user?.name, details, date: new Date() } } },
      { new: true, upsert: true }
    );

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add test report
exports.addTestReport = async (req, res) => {
  try {
    const { healthId } = req.params;
    const { type, result } = req.body;

    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const details = `${type}: ${result}`;
    const record = await HealthRecord.findOneAndUpdate(
      { workerId: worker._id },
      { $push: { tests: { doctor: req.user?.name || "Unknown", details, date: new Date() } } },
      { new: true, upsert: true }
    );

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add vaccination
exports.addVaccination = async (req, res) => {
  try {
    const { healthId } = req.params;
    const { vaccine, date } = req.body;

    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOneAndUpdate(
      { workerId: worker._id },
      { $push: { vaccinations: { doctor: req.user?.name || "Unknown", vaccine, date: date || Date.now() } } },
      { new: true, upsert: true }
    );

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upload single file to record
exports.uploadRecordFile = async (req, res) => {
  try {
    const { healthId, category } = req.params;
    console.log("Upload request:", { healthId, category, file: req.file?.filename });
    
    if (!req.file) return res.status(400).json({ message: "File required" });

    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOne({ workerId: worker._id });
    if (!record) return res.status(404).json({ message: "Health record not found" });

    const fileUrl = `/${req.file.path.replace(/\\/g, "/")}`;
    
    // Create a new item with the file
    const newItem = {
      date: new Date(),
      file: fileUrl
    };
    
    if (category === "prescriptions") {
      newItem.doctor = req.user?.name || "Unknown";
      newItem.details = "Prescription uploaded";
    } else if (category === "tests") {
      newItem.doctor = req.user?.name || "Unknown";
      newItem.details = "Test report uploaded";
    } else if (category === "vaccinations") {
      newItem.vaccine = "Vaccination certificate uploaded";
    }
    
    record[category].push(newItem);
    console.log("Added new item to", category, ":", newItem);

    // Auto-parse the file
    const ext = path.extname(req.file.path).toLowerCase();
    let text = "";
    
      try {
        if (ext === ".pdf") {
          text = await extractTextFromPdf(req.file.path);
        } else if (["png", ".jpg", ".jpeg"].includes(ext)) {
          console.log("Attempting to extract text from image:", req.file.path);
          text = await extractTextFromImage(req.file.path);
          console.log("Image text extraction result:", text ? `Success (${text.length} chars)` : "Failed");
        }
      
        if (text) {
          const itemIndex = record[category].length - 1;
          console.log("Extracted text length:", text.length);
          const summary = await summarizeWithOpenAI(text);
          
          if (summary) {
            record[category][itemIndex].parsedSummary = summary.split('\n')[0];
            record[category][itemIndex].suggestions = summary.split('\n').filter(Boolean).slice(1);
            console.log("Parsed summary saved:", record[category][itemIndex].parsedSummary);
            console.log("Suggestions saved:", record[category][itemIndex].suggestions);
          } else {
            // Fallback to rule-based parsing if OpenAI fails
            console.log("OpenAI failed, using fallback parsing");
            const fallbackResult = parseReportText(text);
            record[category][itemIndex].parsedSummary = fallbackResult.summary;
            record[category][itemIndex].suggestions = fallbackResult.suggestions;
            console.log("Fallback summary saved:", fallbackResult.summary);
            console.log("Fallback suggestions saved:", fallbackResult.suggestions);
          }
    } else {
          console.log("No text extracted from file");
        }
    } catch (parseError) {
      console.error("Error parsing file:", parseError);
      // Continue without parsing
    }

    await record.save();
    console.log("Record saved successfully");
    res.json({ 
      message: "File uploaded successfully",
      record: record,
      newItem: newItem
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Upload multiple files to record
exports.uploadMultipleFiles = async (req, res) => {
  try {
    const { healthId, type } = req.params;
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: "Files required" });

    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOne({ workerId: worker._id });
    if (!record) return res.status(404).json({ message: "Health record not found" });

    const uploadedFiles = [];

    // Process each file
    for (const file of req.files) {
      const fileUrl = `/${file.path.replace(/\\/g, "/")}`;
      
      // Create a new item with the file
      const newItem = {
        date: new Date(),
        file: fileUrl
      };
      
      if (type === "prescriptions") {
        newItem.doctor = req.user?.name || "Unknown";
        newItem.details = "Prescription uploaded";
      } else if (type === "tests") {
        newItem.doctor = req.user?.name || "Unknown";
        newItem.details = "Test report uploaded";
      } else if (type === "vaccinations") {
        newItem.vaccine = "Vaccination certificate uploaded";
      }
      
      record[type].push(newItem);
      uploadedFiles.push(newItem);

    // Auto-parse the file
      const ext = path.extname(file.path).toLowerCase();
    let text = "";
    
    try {
      if (ext === ".pdf") {
          text = await extractTextFromPdf(file.path);
      } else if (["png", ".jpg", ".jpeg"].includes(ext)) {
          text = await extractTextFromImage(file.path);
      }
      
      if (text) {
          const itemIndex = record[type].length - 1;
        const summary = await summarizeWithOpenAI(text);
        
        if (summary) {
          record[type][itemIndex].parsedSummary = summary.split('\n')[0];
          record[type][itemIndex].suggestions = summary.split('\n').filter(Boolean).slice(1);
          } else {
            // Fallback to rule-based parsing if OpenAI fails
            const fallbackResult = parseReportText(text);
            record[type][itemIndex].parsedSummary = fallbackResult.summary;
            record[type][itemIndex].suggestions = fallbackResult.suggestions;
        }
      }
    } catch (parseError) {
      console.error("Error parsing file:", parseError);
      // Continue without parsing
      }
    }

    await record.save();
    res.json({ 
      message: `${uploadedFiles.length} files uploaded successfully`,
      files: uploadedFiles,
      record 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Comprehensive medical document parser
function parseReportText(text) {
  console.log("=== Starting Medical Document Parsing ===");
  console.log("Input text length:", text.length);
  
  const lower = (text || "").toLowerCase();
  const suggestions = [];
  const insights = [];
  const extractedData = {
    patientInfo: {},
    vitalSigns: {},
    medications: [],
    conditions: [],
    testResults: {},
    dates: [],
    doctorInfo: {}
  };
  
  // Extract patient information
  const patientPatterns = [
    /patient\s*name\s*:?\s*([^\n\r]+)/i,
    /name\s*:?\s*([^\n\r]+)/i,
    /age\s*:?\s*(\d+)/i,
    /gender\s*:?\s*([^\n\r]+)/i,
    /dob\s*:?\s*([^\n\r]+)/i
  ];
  
  patientPatterns.forEach(pattern => {
    const match = text.match(pattern);
    if (match) {
      const key = pattern.source.includes('name') ? 'name' : 
                  pattern.source.includes('age') ? 'age' :
                  pattern.source.includes('gender') ? 'gender' : 'dob';
      extractedData.patientInfo[key] = match[1].trim();
    }
  });
  
  // Extract vital signs with values
  const vitalSignsPatterns = [
    /(?:bp|blood pressure)\s*:?\s*(\d+\/\d+)/gi,
    /(?:temperature|temp)\s*:?\s*(\d+(?:\.\d+)?)\s*(?:°[cf]|celsius|fahrenheit)?/gi,
    /(?:pulse|heart rate)\s*:?\s*(\d+)/gi,
    /(?:weight)\s*:?\s*(\d+(?:\.\d+)?)\s*(?:kg|pounds?)?/gi,
    /(?:height)\s*:?\s*(\d+(?:\.\d+)?)\s*(?:cm|feet|inches?)?/gi
  ];
  
  vitalSignsPatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      const key = pattern.source.includes('bp') ? 'bloodPressure' :
                  pattern.source.includes('temp') ? 'temperature' :
                  pattern.source.includes('pulse') ? 'pulse' :
                  pattern.source.includes('weight') ? 'weight' : 'height';
      extractedData.vitalSigns[key] = match[1];
    });
  });
  
  // Extract medications with dosages
  const medicinePatterns = [
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+(?:\.\d+)?)\s*mg/gi,
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+tablet/gi,
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+syrup/gi,
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+capsule/gi,
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+injection/gi,
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)\s*ml/gi
  ];
  
  medicinePatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      const medicine = {
        name: match[1].trim(),
        dosage: match[2] || 'as prescribed',
        form: pattern.source.includes('tablet') ? 'tablet' :
              pattern.source.includes('syrup') ? 'syrup' :
              pattern.source.includes('capsule') ? 'capsule' :
              pattern.source.includes('injection') ? 'injection' : 'oral'
      };
      extractedData.medications.push(medicine);
    });
  });
  
  // Extract medical conditions
  const conditionPatterns = [
    /(?:diagnosis|condition|disease)\s*:?\s*([^\n\r]+)/gi,
    /(?:symptoms?)\s*:?\s*([^\n\r]+)/gi,
    /(?:complaint)\s*:?\s*([^\n\r]+)/gi
  ];
  
  conditionPatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      extractedData.conditions.push(match[1].trim());
    });
  });
  
  // Extract test results
  const testPatterns = [
    /([A-Za-z]+(?:\s+[A-Za-z]+)*)\s*:?\s*(\d+(?:\.\d+)?)\s*([^\n\r]*)/gi,
    /(?:result|finding)\s*:?\s*([^\n\r]+)/gi
  ];
  
  testPatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      if (match[1] && match[2]) {
        extractedData.testResults[match[1].trim()] = {
          value: match[2],
          unit: match[3] || ''
        };
      }
    });
  });
  
  // Extract dates
  const datePatterns = [
    /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g,
    /\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{2,4}/gi
  ];
  
  datePatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      extractedData.dates.push(...matches);
    }
  });
  
  // Extract doctor information
  const doctorPatterns = [
    /(?:dr\.?|doctor)\s+([A-Za-z]+(?:\s+[A-Za-z]+)*)/gi,
    /(?:physician|specialist)\s*:?\s*([^\n\r]+)/gi
  ];
  
  doctorPatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      extractedData.doctorInfo.name = match[1].trim();
    });
  });
  
  // Medical conditions detection with comprehensive patterns
  const medicalConditions = {
    fever: ['fever', 'temperature', 'pyrexia', 'hyperthermia'],
    hypertension: ['bp', 'blood pressure', 'hypertension', 'htn', 'high bp'],
    diabetes: ['diabetes', 'glucose', 'sugar', 'dm', 'diabetic'],
    respiratory: ['cough', 'cold', 'rhinitis', 'asthma', 'breathing', 'respiratory'],
    cardiovascular: ['chest pain', 'heart', 'cardiac', 'angina', 'mi'],
    gastrointestinal: ['stomach', 'abdominal', 'gastric', 'gi', 'nausea', 'vomiting'],
    neurological: ['headache', 'migraine', 'cephalgia', 'dizziness', 'seizure'],
    musculoskeletal: ['joint', 'arthritis', 'pain', 'rheumatoid', 'back pain'],
    dermatological: ['rash', 'skin', 'dermatitis', 'eczema', 'allergy']
  };
  
  Object.entries(medicalConditions).forEach(([condition, keywords]) => {
    const found = keywords.some(keyword => lower.includes(keyword));
    if (found) {
      extractedData.conditions.push(condition);
      
      // Add specific suggestions based on condition
      switch(condition) {
        case 'fever':
          suggestions.push("Paracetamol 500mg every 6 hours, rest, hydration");
          insights.push("Fever detected - monitor temperature regularly");
          break;
        case 'hypertension':
          suggestions.push("Monitor BP daily, reduce salt intake, consult cardiologist");
          insights.push("Blood pressure concerns noted");
          break;
        case 'diabetes':
          suggestions.push("Low sugar diet, regular exercise, metformin review");
          insights.push("Diabetes management required");
          break;
        case 'respiratory':
          suggestions.push("Warm fluids, steam inhalation, rest");
          insights.push("Respiratory symptoms present");
          break;
        case 'cardiovascular':
          suggestions.push("Immediate medical attention if chest pain persists");
          insights.push("Cardiovascular concerns identified");
          break;
        case 'gastrointestinal':
          suggestions.push("Light diet, avoid spicy food, consult gastroenterologist");
          insights.push("Gastrointestinal issues detected");
          break;
        case 'neurological':
          suggestions.push("Rest in dark room, avoid triggers, pain relief");
          insights.push("Neurological symptoms noted");
          break;
        case 'musculoskeletal':
          suggestions.push("Gentle exercise, warm compress, pain management");
          insights.push("Musculoskeletal issues present");
          break;
        case 'dermatological':
          suggestions.push("Avoid irritants, use gentle skincare, consult dermatologist");
          insights.push("Skin conditions detected");
          break;
      }
    }
  });
  
  // Add medication insights
  if (extractedData.medications.length > 0) {
    insights.push(`Medications found: ${extractedData.medications.map(m => `${m.name} ${m.dosage}`).join(', ')}`);
    suggestions.push("Follow prescribed medication schedule");
    suggestions.push("Monitor for any side effects");
  }
  
  // Add vital signs insights
  if (Object.keys(extractedData.vitalSigns).length > 0) {
    const vitalSignsText = Object.entries(extractedData.vitalSigns)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
    insights.push(`Vital signs recorded: ${vitalSignsText}`);
  }
  
  // Add patient info insights
  if (Object.keys(extractedData.patientInfo).length > 0) {
    const patientInfoText = Object.entries(extractedData.patientInfo)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
    insights.push(`Patient information: ${patientInfoText}`);
  }
  
  // Add test results insights
  if (Object.keys(extractedData.testResults).length > 0) {
    const testResultsText = Object.entries(extractedData.testResults)
      .map(([key, value]) => `${key}: ${value.value} ${value.unit}`)
      .join(', ');
    insights.push(`Test results: ${testResultsText}`);
  }
  
  // Create comprehensive summary
  let summary = "Medical document analyzed successfully";
  
  // Add key findings to summary
  const keyFindings = [];
  if (extractedData.conditions.length > 0) {
    keyFindings.push(`Conditions: ${extractedData.conditions.join(', ')}`);
  }
  if (extractedData.medications.length > 0) {
    keyFindings.push(`Medications: ${extractedData.medications.map(m => m.name).join(', ')}`);
  }
  if (Object.keys(extractedData.vitalSigns).length > 0) {
    keyFindings.push(`Vital signs: ${Object.keys(extractedData.vitalSigns).join(', ')}`);
  }
  
  if (keyFindings.length > 0) {
    summary = keyFindings.join(' | ');
  } else if (text.length > 50) {
    summary = text.slice(0, 300) + (text.length > 300 ? "..." : "");
  }
  
  // Add insights to summary
  if (insights.length > 0) {
    summary += "\n\nKey Insights:\n" + insights.join('\n');
  }
  
  // Add general suggestions if none specific
  if (suggestions.length === 0) {
    if (lower.includes("prescription") || lower.includes("medicine")) {
      suggestions.push("Follow prescribed medication schedule");
      suggestions.push("Monitor for any side effects");
    } else if (lower.includes("test") || lower.includes("report") || lower.includes("lab")) {
      suggestions.push("Review results with healthcare provider");
      suggestions.push("Schedule follow-up if needed");
    } else if (lower.includes("vaccination") || lower.includes("vaccine")) {
      suggestions.push("Monitor for any adverse reactions");
      suggestions.push("Keep vaccination record updated");
    } else {
      suggestions.push("Follow up with doctor if symptoms persist");
      suggestions.push("Maintain regular health checkups");
    }
  }
  
  console.log("Parsing completed - Conditions:", extractedData.conditions.length);
  console.log("Parsing completed - Medications:", extractedData.medications.length);
  console.log("Parsing completed - Suggestions:", suggestions.length);
  
  return { summary, suggestions, extractedData };
}

// remove standalone text analysis per new workflow

// AI alerting stub for NGO/doctor
exports.scanForAlerts = async (req, res) => {
  try {
    const recent = await HealthRecord.find({}).limit(100);
    let warnings = [];
    for (const r of recent) {
      const lastText = (r.tests?.[r.tests.length - 1]?.details || "") + " " + (r.prescriptions?.[r.prescriptions.length - 1]?.details || "");
      const { suggestions } = parseReportText(lastText);
      if (suggestions.length >= 2) {
        warnings.push({ recordId: r._id, level: "warn", message: "Potential multi-symptom case" });
      }
    }
    res.json({ warnings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Very simple AI chat stub (stateless). For production: use LLM service.
exports.aiChat = async (req, res) => {
  try {
    const { healthId } = req.params;
    const { message } = req.body;
    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });
    const record = await HealthRecord.findOne({ workerId: worker._id });

    const recentTests = (record?.tests || []).slice(-5);
    const recentPresc = (record?.prescriptions || []).slice(-5);
    const recentVacc = (record?.vaccinations || []).slice(-5);
    const parts = [];
    
    // Include parsed data and suggestions for better AI context
    for (const t of recentTests) {
      parts.push(t.details);
      if (t.parsedSummary) parts.push(`Parsed: ${t.parsedSummary}`);
      if (t.suggestions && t.suggestions.length > 0) parts.push(`Suggestions: ${t.suggestions.join(", ")}`);
    }
    for (const p of recentPresc) {
      parts.push(p.details);
      if (p.parsedSummary) parts.push(`Parsed: ${p.parsedSummary}`);
      if (p.suggestions && p.suggestions.length > 0) parts.push(`Suggestions: ${p.suggestions.join(", ")}`);
    }
    for (const v of recentVacc) {
      parts.push(v.vaccine);
      if (v.parsedSummary) parts.push(`Parsed: ${v.parsedSummary}`);
      if (v.suggestions && v.suggestions.length > 0) parts.push(`Suggestions: ${v.suggestions.join(", ")}`);
    }
    
    const context = (parts.filter(Boolean).join("; ") || "").toLowerCase();
    console.log("AI Chat Context:", context);

    const reply = [];
    if (context.includes("fever")) reply.push("Fever noted. Recommend paracetamol 500mg (as needed), fluids, and rest.");
    if (context.includes("cough")) reply.push("Persistent cough: advise warm fluids, evaluate for infection; consider chest exam.");
    if (context.includes("bp") || context.includes("blood pressure")) reply.push("Elevated BP: monitor daily, reduce salt, consider ACE inhibitor per protocol.");
    if (context.includes("diabetes") || context.includes("glucose")) reply.push("Diabetes: reinforce diet control, activity, and review metformin dosage.");
    if (context.includes("malaria")) reply.push("Malaria suspected: follow local ACT regimen and hydration.");
    if (message?.toLowerCase().includes("suggest")) reply.push("Order CBC/CRP if symptoms persist, and schedule follow-up in 3 days.");

    if (reply.length === 0) {
      // Provide a structured summary of what is known
      const summary = [];
      if (recentPresc.length) summary.push(`Recent prescriptions: ${recentPresc.map(p=>p.details).filter(Boolean).join(" | ")}`);
      if (recentTests.length) summary.push(`Recent tests: ${recentTests.map(t=>t.details).filter(Boolean).join(" | ")}`);
      if (recentVacc.length) summary.push(`Vaccinations: ${recentVacc.map(v=>v.vaccine).filter(Boolean).join(", ")}`);
      reply.push(summary.join("\n") || "No prior data available. Please upload a report or add notes.");
    }
    const finalReply = reply;
    // persist chat
    await HealthRecord.findOneAndUpdate(
      { workerId: worker._id },
      { $push: { assistantChats: { role: "user", text: message, date: new Date() } } },
      { new: true, upsert: true }
    );
    const updated = await HealthRecord.findOneAndUpdate(
      { workerId: worker._id },
      { $push: { assistantChats: { role: "ai", text: finalReply.join("\n"), date: new Date() } } },
      { new: true, upsert: true }
    );
    res.json({ reply: finalReply, history: updated.assistantChats || [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a specific record item by category and index
exports.updateRecordItem = async (req, res) => {
  try {
    const { healthId, category, index } = req.params; // category in [prescriptions, tests, vaccinations]
    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOne({ workerId: worker._id });
    if (!record) return res.status(404).json({ message: "Record not found" });

    const idx = parseInt(index, 10);
    if (!Array.isArray(record[category]) || !record[category][idx]) {
      return res.status(400).json({ message: "Invalid category or index" });
    }

    const item = record[category][idx];
    // Allowed updates
    if (category === "prescriptions" && typeof req.body.details === "string") {
      item.details = req.body.details;
    }
    if (category === "tests") {
      const { type, result } = req.body;
      if (typeof type === "string" && typeof result === "string") {
        item.details = `${type}: ${result}`;
      } else if (typeof req.body.details === "string") {
        item.details = req.body.details;
      }
    }
    if (category === "vaccinations" && typeof req.body.vaccine === "string") {
      item.vaccine = req.body.vaccine;
    }

    // Re-parse if details changed to refresh parsedSummary/suggestions
    const sourceText = item.details || item.vaccine || "";
    const { summary, suggestions } = parseReportText(sourceText);
    item.parsedSummary = summary;
    item.suggestions = suggestions;

    await record.save();
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a specific record item
exports.deleteRecordItem = async (req, res) => {
  try {
    const { healthId, category, index } = req.params;
    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOne({ workerId: worker._id });
    if (!record) return res.status(404).json({ message: "Record not found" });

    const idx = parseInt(index, 10);
    if (!Array.isArray(record[category]) || !record[category][idx]) {
      return res.status(400).json({ message: "Invalid category or index" });
    }

    record[category].splice(idx, 1);
    await record.save();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Generate treatment recommendations for a patient based on recent parsed data
exports.getRecommendations = async (req, res) => {
  try {
    const { healthId } = req.params;
    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const record = await HealthRecord.findOne({ workerId: worker._id });
    if (!record) return res.json({ recommendations: [] });

    const recentTests = (record.tests || []).slice(-8);
    const recentPresc = (record.prescriptions || []).slice(-8);
    const recentVacc = (record.vaccinations || []).slice(-8);
    const corpus = [];
    
    // Include parsed data and suggestions for better recommendations
    for (const t of recentTests) {
      corpus.push(t.details);
      if (t.parsedSummary) corpus.push(t.parsedSummary);
      if (t.suggestions && t.suggestions.length > 0) corpus.push(...t.suggestions);
    }
    for (const p of recentPresc) {
      corpus.push(p.details);
      if (p.parsedSummary) corpus.push(p.parsedSummary);
      if (p.suggestions && p.suggestions.length > 0) corpus.push(...p.suggestions);
    }
    for (const v of recentVacc) {
      corpus.push(v.vaccine);
      if (v.parsedSummary) corpus.push(v.parsedSummary);
      if (v.suggestions && v.suggestions.length > 0) corpus.push(...v.suggestions);
    }

    const text = (corpus.filter(Boolean).join("\n") || "").toLowerCase();
    const recs = [];
    if (text.includes("fever")) recs.push("Paracetamol 500mg (as needed), oral rehydration, rest");
    if (text.includes("malaria")) recs.push("Artemisinin-based combination therapy per local protocol");
    if (text.includes("bp") || text.includes("hypertension") || text.includes("blood pressure")) recs.push("Low-salt diet, daily BP log, consider ACE inhibitor if persistently high");
    if (text.includes("diabetes") || text.includes("glucose")) recs.push("Dietary counseling, physical activity, review metformin dosing");
    if (text.includes("cough")) recs.push("Steam inhalation, warm fluids; if persistent, consider chest exam and antibiotics per guideline");
    if (recs.length === 0) recs.push("Insufficient signal. Review latest test reports and clinical exam.");

    res.json({ recommendations: recs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helpers to extract text from files (PDF/Image)
async function extractTextFromPdf(filePath) {
  try {
    const pdfParse = require("pdf-parse");
    const fs = require('fs');
    
    console.log("=== Starting PDF parsing ===");
    console.log("File path:", filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error("PDF file does not exist:", filePath);
      return "";
    }
    
    // Get file stats
    const stats = fs.statSync(filePath);
    console.log("PDF file size:", stats.size, "bytes");
    
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer, {
      // Enhanced PDF parsing options
      max: 0, // Parse all pages
      version: 'v1.10.100' // Use specific version
    });
    
    const extractedText = data.text || "";
    console.log("PDF parsing completed:", extractedText.length, "characters");
    
    if (extractedText) {
      console.log("PDF text preview:", extractedText.substring(0, 300) + (extractedText.length > 300 ? "..." : ""));
    } else {
      console.log("No text extracted from PDF");
    }
    
    return extractedText;
  } catch (e) {
    console.error("PDF parsing error:", e.message);
    return "";
  }
}

async function extractTextFromImage(filePath) {
  try {
    const Tesseract = require("tesseract.js");
    const fs = require('fs');
    
    console.log("=== Starting OCR for image ===");
    console.log("File path:", filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error("File does not exist:", filePath);
      return "";
    }
    
    // Get file stats
    const stats = fs.statSync(filePath);
    console.log("File size:", stats.size, "bytes");
    
    // Try multiple OCR configurations for better results
    const configs = [
      {
        name: "Default Config",
        options: {
          logger: m => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress: ${Math.round((m.progress || 0) * 100)}%`);
            }
          }
        }
      },
      {
        name: "Medical Document Config",
        options: {
          logger: m => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress: ${Math.round((m.progress || 0) * 100)}%`);
            }
          },
          tessedit_pageseg_mode: '1',
          tessedit_ocr_engine_mode: '1',
          preserve_interword_spaces: '1'
        }
      },
      {
        name: "Simple Config",
        options: {
          logger: m => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress: ${Math.round((m.progress || 0) * 100)}%`);
            }
          },
          tessedit_pageseg_mode: '3',
          tessedit_ocr_engine_mode: '1'
        }
      }
    ];
    
    let bestResult = "";
    let bestConfig = "";
    
    for (const config of configs) {
      try {
        console.log(`Trying ${config.name}...`);
        const result = await Tesseract.recognize(filePath, 'eng', config.options);
        const text = result?.data?.text || "";
        
        console.log(`${config.name} result:`, text.length, "characters");
        
        if (text.length > bestResult.length) {
          bestResult = text;
          bestConfig = config.name;
        }
      } catch (configError) {
        console.log(`${config.name} failed:`, configError.message);
      }
    }
    
    console.log(`Best result from ${bestConfig}:`, bestResult.length, "characters");
    
    // Clean up the text
    let extractedText = bestResult
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\n\s*\n/g, '\n') // Remove empty lines
      .trim();
    
    console.log("Final extracted text length:", extractedText.length);
    if (extractedText) {
      console.log("Extracted text preview:", extractedText.substring(0, 300) + (extractedText.length > 300 ? "..." : ""));
    } else {
      console.log("No text extracted from image");
    }
    
    return extractedText;
  } catch (e) {
    console.error("OCR Error:", e.message);
    console.error("Error stack:", e.stack);
    return "";
  }
}

async function summarizeWithOpenAI(text) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return null;
    const OpenAI = require("openai");
    const client = new OpenAI({ apiKey });
    const prompt = `Summarize the following clinical report in <= 6 lines and extract actionable suggestions as a bullet list. Text:\n\n${text}`;
    const resp = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a medical assistant. Avoid diagnosis; suggest prudent next steps." },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    });
    const content = resp.choices?.[0]?.message?.content || "";
    return content;
  } catch (e) {
    return null;
  }
}

exports.analyzeRecordFile = async (req, res) => {
  try {
    const { healthId } = req.params;
    if (!req.file) return res.status(400).json({ message: "File required" });
    const worker = await User.findOne({ healthId });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const filePath = req.file.path;
    const ext = path.extname(filePath).toLowerCase();
    let text = "";
    if (ext === ".pdf") text = await extractTextFromPdf(filePath);
    else text = await extractTextFromImage(filePath);

    if (!text) return res.status(400).json({ message: "Failed to extract text from file" });

    const llmSummary = await summarizeWithOpenAI(text);
    const rule = parseReportText(text);
    const summary = llmSummary || rule.summary;
    const suggestions = llmSummary ? llmSummary.split(/\n|\r/).filter(Boolean).slice(-5) : rule.suggestions;

    const record = await HealthRecord.findOneAndUpdate(
      { workerId: worker._id },
      { $push: { analyses: { type: ext === ".pdf" ? "pdf" : "image", summary, suggestions, date: new Date() } } },
      { new: true, upsert: true }
    );

    res.json({ worker: { name: worker.name, healthId: worker.healthId }, analysis: { summary, suggestions }, record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
