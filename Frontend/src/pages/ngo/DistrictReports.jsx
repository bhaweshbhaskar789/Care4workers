import React, { useEffect, useState } from "react";
import API from "../../services/api";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function DistrictReports() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/ngo/district/reports");
        setRows(res.data || []);
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DistrictReports");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], { type: "application/octet-stream" }),
      "district_reports.xlsx"
    );
  };

  if (!rows.length) return <p>Loading...</p>;

  const keys = Object.keys(rows[0]);

  return (
    <div>
      <h2 className="text-2xl mb-4">District Reports</h2>
      <button
        onClick={exportExcel}
        className="bg-green-600 text-white px-4 py-1 rounded mb-2"
      >
        Export Excel
      </button>
      <table className="w-full border">
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k} className="border p-2">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {keys.map((k) => (
                <td key={k} className="border p-2">
                  {r[k]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
