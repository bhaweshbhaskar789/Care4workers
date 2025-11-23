import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function WorkerStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/ngo/workers/stats");
        setStats(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  if (!stats) return <p>Loading stats...</p>;

  return (
    <div>
      <h2 className="text-2xl mb-4">Worker Statistics</h2>
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded shadow">
          Total: <strong>{stats.total}</strong>
        </div>
        <div className="p-4 bg-white rounded shadow">
          Active: <strong>{stats.active}</strong>
        </div>
        <div className="p-4 bg-white rounded shadow">
          Inactive: <strong>{stats.inactive}</strong>
        </div>
      </div>
    </div>
  );
}
