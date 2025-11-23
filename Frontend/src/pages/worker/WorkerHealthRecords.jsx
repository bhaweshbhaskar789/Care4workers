import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function HealthRecordsWorker() {
  const [records, setRecords] = useState(null);
  const [expandedFiles, setExpandedFiles] = useState({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/worker/records");
        setRecords(res.data || {});
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  if (!records) return <p>Loading...</p>;

  const renderList = (list) =>
    list?.length ? (
      list.map((i, idx) => (
        <li key={idx}>
          {new Date(i.date).toLocaleDateString()} - {i.doctor || ""} {i.details || i.vaccine}
          {i.file && (
            <div className="ml-2 inline-block">
              <button 
                onClick={() => {
                  const newState = {...expandedFiles};
                  newState[`${idx}`] = !newState[`${idx}`];
                  setExpandedFiles(newState);
                }}
                className="text-blue-600 underline cursor-pointer bg-transparent border-none hover:text-blue-800"
              >
                📄 {i.file.split('/').pop()}
              </button>
              <a 
                href={(API.defaults.baseURL || '').replace(/\/api$/, '') + i.file} 
                target="_blank" 
                rel="noreferrer" 
                className="ml-2 text-green-600 underline hover:text-green-800"
              >
                👁️ View
              </a>
            </div>
          )}
          {i.parsedSummary && expandedFiles[`${idx}`] && (
            <div className="text-sm bg-blue-50 p-3 border border-blue-200 rounded-md mt-2 mb-2">
              <h4 className="font-medium text-blue-800 mb-2">📋 Parsed Data:</h4>
              <div className="whitespace-pre-line bg-white p-2 rounded border border-blue-100 text-gray-700">
                {i.parsedSummary}
              </div>
              {(i.suggestions || []).length > 0 && (
                <div className="mt-3">
                  <h4 className="font-medium text-blue-800 mb-1">💡 AI Suggestions:</h4>
                  <ul className="list-disc ml-5 bg-white p-2 rounded border border-blue-100">
                    {i.suggestions.map((s, j) => (
                      <li key={j} className="mb-1">{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </li>
      ))
    ) : (
      <li>No records</li>
    );

  return (
    <div>
      <h2 className="text-2xl mb-4">Health Records</h2>
      <div className="mb-4 p-4 bg-white rounded shadow">
        <h3 className="font-semibold mb-2">Prescriptions</h3>
        <ul>{renderList(records.prescriptions)}</ul>
      </div>

      <div className="mb-4 p-4 bg-white rounded shadow">
        <h3 className="font-semibold mb-2">Test Reports</h3>
        <ul>{renderList(records.tests)}</ul>
      </div>

      <div className="p-4 bg-white rounded shadow">
        <h3 className="font-semibold mb-2">Vaccinations</h3>
        <ul>{renderList(records.vaccinations)}</ul>
      </div>
    </div>
  );
}
