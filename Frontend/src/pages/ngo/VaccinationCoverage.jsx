import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

export default function VaccinationCoverage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/ngo/vaccination/coverage");
        setData({
          labels: Object.keys(res.data),
          datasets: [{ data: Object.values(res.data) }],
        });
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <h2 className="text-2xl mb-4">Vaccination Coverage</h2>
      <div style={{ maxWidth: 500 }}>
        <Doughnut data={data} />
      </div>
    </div>
  );
}
