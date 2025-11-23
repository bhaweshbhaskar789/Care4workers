import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function DiseaseTrends() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/ngo/disease/trends");
        setChartData(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  if (!chartData) return <p>Loading...</p>;

  return (
    <div>
      <h2 className="text-2xl mb-4">Disease Trends</h2>
      <Line data={chartData} />
    </div>
  );
}
