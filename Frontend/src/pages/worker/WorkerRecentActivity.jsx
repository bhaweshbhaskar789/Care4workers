import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function RecentActivityWorker() {
  const [recent, setRecent] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/worker/records");
        const rec = res.data || {};
        // derive recent items
        const latestPrescription = (rec.prescriptions || []).slice(-1)[0];
        const latestVaccination = (rec.vaccinations || []).slice(-1)[0];
        setRecent({
          prescription: latestPrescription,
          vaccination: latestVaccination,
        });
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <h2 className="text-2xl mb-4">Recent Activity</h2>
      <div className="p-4 bg-white rounded shadow">
        <p>
          <strong>Last Prescription:</strong>{" "}
          {recent?.prescription
            ? `${new Date(recent.prescription.date).toLocaleDateString()} - ${
                recent.prescription.doctor
              }`
            : "None"}
        </p>
        <p>
          <strong>Last Vaccination:</strong>{" "}
          {recent?.vaccination
            ? `${new Date(recent.vaccination.date).toLocaleDateString()} - ${
                recent.vaccination.vaccine
              }`
            : "None"}
        </p>
      </div>
    </div>
  );
}
