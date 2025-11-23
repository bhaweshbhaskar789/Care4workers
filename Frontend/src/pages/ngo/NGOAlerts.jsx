import React from "react";
import API from "../../services/api";

export default function NGOAlerts() {
  const [alerts, setAlerts] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [lastCount, setLastCount] = React.useState(0);

  const scan = async () => {
    try {
      setLoading(true);
      const res = await API.get("/health/alerts/scan");
      const warnings = res.data.warnings || [];
      if (warnings.length > lastCount) {
        // simple notification
        alert(`New alerts: ${warnings.length - lastCount}`);
      }
      setLastCount(warnings.length);
      setAlerts(warnings);
    } catch (e) {
      alert("Scan failed");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    scan();
    const id = setInterval(scan, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-gray-500">AI Alerts</div>
        <button onClick={scan} className="bg-amber-600 text-white px-3 py-1 rounded" disabled={loading}>{loading ? "Scanning..." : "Re-Scan"}</button>
      </div>
      {alerts.length === 0 ? (
        <p className="text-sm text-gray-600">No warnings found.</p>
      ) : (
        <ul className="space-y-2">
          {alerts.map((a, i) => (
            <li key={i} className="p-2 border rounded">
              <span className="font-semibold mr-2">{a.level?.toUpperCase()}</span>
              <span>{a.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


