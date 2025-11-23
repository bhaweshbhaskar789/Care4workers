import React, { useState } from "react";
import API from "../../services/api";

export default function HealthRecordsDoctor({ data }) {
  const [searchId, setSearchId] = useState("");
  const [records, setRecords] = useState(data || {});
  const [presc, setPresc] = useState("");
  const [testType, setTestType] = useState("");
  const [testResult, setTestResult] = useState("");
  const [vaccine, setVaccine] = useState("");
  const [uploadCategory, setUploadCategory] = useState("tests");
  const [uploadFile, setUploadFile] = useState(null);
  const [analyzeFile, setAnalyzeFile] = useState(null);
  const [recs, setRecs] = React.useState([]);
  const [expandedFiles, setExpandedFiles] = useState({
    // Initialize with empty object
  });

  React.useEffect(() => {
    setRecords(data || {});
  }, [data]);

  const searchByHealthId = async () => {
    if (!searchId) return;
    try {
      const res = await API.get(`/health/${searchId}/health`);
      setRecords(res.data);
    } catch (e) {
      alert("No records found");
    }
  };

  const loadRecs = async () => {
    if (!records?.worker?.healthId) return;
    try {
      const r = await API.get(`/health/${records.worker.healthId}/recommendations`);
      setRecs(r.data.recommendations || []);
    } catch {}
  };

  // Add functions
  const reload = async () => {
    if (!records?.worker?.healthId) return;
    const refreshed = await API.get(`/health/${records.worker.healthId}/health`);
    setRecords(refreshed.data);
    await loadRecs();
  };

  const addPrescription = async () => {
    if (!presc || !records.worker) return alert("Enter details & scan worker");
    try {
      await API.post(
        `/doctor/records/${records.worker.healthId}/prescription`,
        { details: presc }
      );
      setPresc("");
      await reload();
      alert("Added");
    } catch (err) {
      alert("Failed");
    }
  };

  const addTest = async () => {
    if (!testType || !testResult || !records.worker) return;
    try {
      await API.post(`/doctor/records/${records.worker.healthId}/test`, {
        details: `${testType}: ${testResult}`,
        type: testType,
        result: testResult,
      });
      setTestType("");
      setTestResult("");
      await reload();
      alert("Added");
    } catch (err) {
      alert("Failed");
    }
  };

  const addVacc = async () => {
    if (!vaccine || !records.worker) return;
    try {
      await API.post(`/doctor/records/${records.worker.healthId}/vaccination`, {
        vaccine,
      });
      setVaccine("");
      await reload();
      alert("Added");
    } catch (err) {
      alert("Failed");
    }
  };

  const attachFileToLast = async () => {
    if (!uploadFile || !records?.worker?.healthId) return alert("Select a file");
    try {
      const form = new FormData();
      form.append("file", uploadFile);
      form.append("category", uploadCategory);
      // For storage routing
      if (uploadCategory === "tests") form.append("type", "report");
      else if (uploadCategory === "prescriptions") form.append("type", "prescription");
      else form.append("type", "vaccination");
      
      // Use the correct endpoint for single file upload
      await API.post(`/health/${records.worker.healthId}/${uploadCategory}/upload`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      setUploadFile(null);
      // Reset file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';
      
      await reload();
      alert("File uploaded successfully!");
    } catch (e) {
      console.error("Upload error:", e);
      alert("Upload failed: " + (e.response?.data?.message || e.message));
    }
  };


  // Manual analyze removed; parsing auto-runs on upload

  if (!records || !records.worker)
    return (
      <div className="bg-white p-4 rounded shadow">
        <div className="flex items-center gap-2">
          <input
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Enter Health ID"
            className="p-2 border rounded w-64"
          />
          <button onClick={searchByHealthId} className="bg-teal-600 text-white px-3 py-1 rounded">
            Search
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-2">Scan QR or search by Health ID to see records.</p>
      </div>
    );

  return (
    <div>
      {/** Compute backend host for files */}
      {(() => { return null; })()}
      <div className="mb-4 bg-white p-4 rounded shadow flex items-center gap-2">
        <input
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          placeholder="Enter Health ID"
          className="p-2 border rounded w-64"
        />
        <button onClick={searchByHealthId} className="bg-teal-600 text-white px-3 py-1 rounded">
          Search
        </button>
        <span className="text-sm text-gray-600 ml-2">Current: {records.worker?.healthId}</span>
      </div>
      <h2 className="text-2xl mb-4">Health Records of {records.worker?.name}</h2>
      {recs.length > 0 && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded">
          <div className="font-semibold mb-1">Recommended Treatment</div>
          <ul className="list-disc ml-5 text-sm">
            {recs.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4 p-4 bg-white rounded shadow">
        <h3 className="font-semibold">Prescriptions</h3>
        <ul>
          {(records.prescriptions || []).map((p, i) => (
            <li key={i}>
              {new Date(p.date).toLocaleDateString()} - {p.doctor} - {p.details}
              {p.file && (
                <div className="ml-2 inline-block">
                  <button 
                    onClick={() => {
                      const newState = {...expandedFiles};
                      newState[`prescriptions-${i}`] = !newState[`prescriptions-${i}`];
                      setExpandedFiles(newState);
                    }}
                    className="text-blue-600 underline cursor-pointer bg-transparent border-none hover:text-blue-800"
                  >
                    📄 {p.file.split('/').pop()}
                  </button>
                  <a 
                    href={(API.defaults.baseURL || '').replace(/\/api$/, '') + p.file} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="ml-2 text-green-600 underline hover:text-green-800"
                  >
                    👁️ View
                  </a>
                </div>
              )}
              {p.parsedSummary && expandedFiles[`prescriptions-${i}`] && (
                <div className="text-sm bg-blue-50 p-3 border border-blue-200 rounded-md mt-2 mb-2">
                  <h4 className="font-medium text-blue-800 mb-2">📋 Parsed Data:</h4>
                  <div className="whitespace-pre-line bg-white p-2 rounded border border-blue-100 text-gray-700">
                    {p.parsedSummary}
                  </div>
                  {(p.suggestions || []).length > 0 && (
                    <div className="mt-3">
                      <h4 className="font-medium text-blue-800 mb-1">💡 AI Suggestions:</h4>
                      <ul className="list-disc ml-5 bg-white p-2 rounded border border-blue-100">
                        {p.suggestions.map((s, j) => (
                          <li key={j} className="mb-1">{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              <div className="mt-1 flex gap-2">
                <button onClick={async ()=>{
                  const details = prompt("Update prescription details", p.details);
                  if (!details) return;
                  await API.put(`/health/${records.worker.healthId}/prescriptions/${i}`, { details });
                  await reload();
                }} className="text-xs bg-yellow-500 text-white px-2 py-0.5 rounded">Edit</button>
                <button onClick={async ()=>{
                  if(!confirm("Delete this item?")) return;
                  await API.delete(`/health/${records.worker.healthId}/prescriptions/${i}`);
                  await reload();
                }} className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2">
          <input
            value={presc}
            onChange={(e) => setPresc(e.target.value)}
            placeholder="Prescription details (Disease: details)"
            className="p-2 border mr-2"
          />
          <button
            onClick={addPrescription}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Add
          </button>
        </div>
      </div>

      <div className="mb-4 p-4 bg-white rounded shadow">
        <h3 className="font-semibold">Test Reports</h3>
        <ul>
          {(records.tests || []).map((t, i) => (
            <li key={i}>
              {new Date(t.date).toLocaleDateString()} - {t.details}
              {t.file && (
                <div className="ml-2 inline-block">
                  <button 
                    onClick={() => {
                      const newState = {...expandedFiles};
                      newState[`tests-${i}`] = !newState[`tests-${i}`];
                      setExpandedFiles(newState);
                    }}
                    className="text-blue-600 underline cursor-pointer bg-transparent border-none hover:text-blue-800"
                  >
                    📄 {t.file.split('/').pop()}
                  </button>
                  <a 
                    href={(API.defaults.baseURL || '').replace(/\/api$/, '') + t.file} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="ml-2 text-green-600 underline hover:text-green-800"
                  >
                    👁️ View
                  </a>
                </div>
              )}
              {t.parsedSummary && expandedFiles[`tests-${i}`] && (
                <div className="text-sm bg-blue-50 p-3 border border-blue-200 rounded-md mt-2 mb-2">
                  <h4 className="font-medium text-blue-800 mb-2">📋 Parsed Data:</h4>
                  <div className="whitespace-pre-line bg-white p-2 rounded border border-blue-100 text-gray-700">
                    {t.parsedSummary}
                  </div>
                  {(t.suggestions || []).length > 0 && (
                    <div className="mt-3">
                      <h4 className="font-medium text-blue-800 mb-1">💡 AI Suggestions:</h4>
                      <ul className="list-disc ml-5 bg-white p-2 rounded border border-blue-100">
                        {t.suggestions.map((s, j) => (
                          <li key={j} className="mb-1">{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              <div className="mt-1 flex gap-2">
                <button onClick={async ()=>{
                  const type = prompt("Update test type", (t.details||"").split(":")[0] || "");
                  const result = prompt("Update result", (t.details||"").split(":")[1]?.trim() || "");
                  if (!type || !result) return;
                  await API.put(`/health/${records.worker.healthId}/tests/${i}`, { type, result });
                  await reload();
                }} className="text-xs bg-yellow-500 text-white px-2 py-0.5 rounded">Edit</button>
                <button onClick={async ()=>{
                  if(!confirm("Delete this item?")) return;
                  await API.delete(`/health/${records.worker.healthId}/tests/${i}`);
                  await reload();
                }} className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2">
          <input
            value={testType}
            onChange={(e) => setTestType(e.target.value)}
            placeholder="Test type"
            className="p-2 border mr-2"
          />
          <input
            value={testResult}
            onChange={(e) => setTestResult(e.target.value)}
            placeholder="Result"
            className="p-2 border mr-2"
          />
          <button
            onClick={addTest}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Add
          </button>
        </div>
      </div>

      <div className="p-4 bg-white rounded shadow">
        <h3 className="font-semibold">Vaccinations</h3>
        <ul>
          {(records.vaccinations || []).map((v, i) => (
            <li key={i}>
              {new Date(v.date).toLocaleDateString()} - {v.vaccine}
              {v.file && (
                <div className="ml-2 inline-block">
                  <button 
                    onClick={() => {
                      const newState = {...expandedFiles};
                      newState[`vaccinations-${i}`] = !newState[`vaccinations-${i}`];
                      setExpandedFiles(newState);
                    }}
                    className="text-blue-600 underline cursor-pointer bg-transparent border-none hover:text-blue-800"
                  >
                    📄 {v.file.split('/').pop()}
                  </button>
                  <a 
                    href={(API.defaults.baseURL || '').replace(/\/api$/, '') + v.file} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="ml-2 text-green-600 underline hover:text-green-800"
                  >
                    👁️ View
                  </a>
                </div>
              )}
              {v.parsedSummary && expandedFiles[`vaccinations-${i}`] && (
                <div className="text-sm bg-blue-50 p-3 border border-blue-200 rounded-md mt-2 mb-2">
                  <h4 className="font-medium text-blue-800 mb-2">📋 Parsed Data:</h4>
                  <div className="whitespace-pre-line bg-white p-2 rounded border border-blue-100 text-gray-700">
                    {v.parsedSummary}
                  </div>
                  {(v.suggestions || []).length > 0 && (
                    <div className="mt-3">
                      <h4 className="font-medium text-blue-800 mb-1">💡 AI Suggestions:</h4>
                      <ul className="list-disc ml-5 bg-white p-2 rounded border border-blue-100">
                        {v.suggestions.map((s, j) => (
                          <li key={j} className="mb-1">{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              <div className="mt-1 flex gap-2">
                <button onClick={async ()=>{
                  const vaccine = prompt("Update vaccine name", v.vaccine || "");
                  if (!vaccine) return;
                  await API.put(`/health/${records.worker.healthId}/vaccinations/${i}`, { vaccine });
                  await reload();
                }} className="text-xs bg-yellow-500 text-white px-2 py-0.5 rounded">Edit</button>
                <button onClick={async ()=>{
                  if(!confirm("Delete this item?")) return;
                  await API.delete(`/health/${records.worker.healthId}/vaccinations/${i}`);
                  await reload();
                }} className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2">
          <input
            value={vaccine}
            onChange={(e) => setVaccine(e.target.value)}
            placeholder="Vaccine name"
            className="p-2 border mr-2"
          />
          <button
            onClick={addVacc}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Add
          </button>
        </div>
      </div>

      

      {/* File Upload */}
      <div className="mt-6">
        <div className="p-4 bg-white rounded shadow">
          <h3 className="font-semibold mb-2">Upload File</h3>
          <div className="flex items-center gap-2">
            <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)} className="p-2 border rounded">
              <option value="tests">Test Report</option>
              <option value="prescriptions">Prescription</option>
              <option value="vaccinations">Vaccination</option>
            </select>
            <input type="file" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} className="p-2 border rounded" accept=".pdf,.jpg,.jpeg,.png" />
            <button onClick={attachFileToLast} className="bg-indigo-600 text-white px-3 py-1 rounded">Upload</button>
          </div>
          <p className="text-xs text-gray-500 mt-2">Select a file to upload. You can upload multiple files one by one.</p>
        </div>
      </div>
    </div>
  );
}
