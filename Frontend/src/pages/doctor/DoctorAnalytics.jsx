import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { Pie, Bar } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function AnalyticsDoctor() {
  const [medChart, setMedChart] = useState(null);
  const [disChart, setDisChart] = useState(null);
  const [monthChart, setMonthChart] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const meds = await API.get("/analytics/medicines");
        const top = await API.get("/analytics/top-diseases");
        const months = await API.get("/analytics/patients-per-month");
        setMedChart({ labels: Object.keys(meds.data), datasets: [{ label: "Medicines", data: Object.values(meds.data) }] });
        setDisChart({ labels: Object.keys(top.data), datasets: [{ label: "Diseases", data: Object.values(top.data) }] });
        const mLabels = Object.keys(months.data).sort();
        setMonthChart({ labels: mLabels, datasets: [{ label: "Patients", data: mLabels.map(k => months.data[k]) }] });
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  if (!medChart || !disChart || !monthChart) return <p>Loading analytics...</p>;

  return (
    <div>
      <h2 className="text-2xl mb-4">Analytics</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <div className="font-semibold mb-2">Medicines Distribution</div>
          <Pie data={medChart} />
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="font-semibold mb-2">Top Diseases</div>
          <Pie data={disChart} />
        </div>
        <div className="bg-white p-4 rounded shadow md:col-span-3">
          <div className="font-semibold mb-2">Patients per Month</div>
          <Bar data={monthChart} />
        </div>
      </div>
    </div>
  );
}
