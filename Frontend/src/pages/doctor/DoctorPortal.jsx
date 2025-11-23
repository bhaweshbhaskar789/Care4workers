import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import SidebarDoctor from "../../components/SidebarDoctor";
import Footer from "../../components/Footer";
import DoctorProfile from "./DoctorProfile";
import QRScanner from "./QRScanner";
import DoctorHealthRecords from "./DoctorHealthRecords";
import DoctorAnalytics from "./DoctorAnalytics";
import DoctorSettings from "./DoctorSettings";
import DoctorAssistant from "./DoctorAssistant";
import API from "../../services/api";

export default function DoctorPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [workerData, setWorkerData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/worker/profile"); // profile of current doctor endpoint is same but backend will use req.user
        setUser(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetch();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <div className="flex flex-1">
        {sidebarOpen && (
          <SidebarDoctor setActiveTab={setActiveTab} user={user} />
        )}
        <main className="flex-1 p-6 bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50">
          {activeTab === "dashboard" && (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
              <div className="bg-white rounded-xl shadow p-4">
                <div className="text-sm text-gray-500">Quick Actions</div>
                <div className="mt-2 space-y-2">
                  <button onClick={() => setActiveTab("scanner")} className="w-full bg-teal-600 text-white px-3 py-2 rounded">Open QR Scanner</button>
                  <button onClick={() => setActiveTab("health")} className="w-full bg-cyan-600 text-white px-3 py-2 rounded">Search Health Records</button>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-4 md:col-span-2">
                <div className="text-sm text-gray-500">Welcome</div>
                <div className="text-xl font-semibold mt-1">{user?.name || "Doctor"}</div>
                <p className="text-gray-600 mt-2">Use the quick actions to scan or search records, and manage analytics.</p>
              </div>
            </div>
          )}
          {activeTab === "profile" && <DoctorProfile user={user} />}
          {activeTab === "scanner" && (
            <QRScanner
              onScan={async (healthId) => {
                try {
                  const res = await API.get(`/health/${healthId}/health`);
                  setWorkerData(res.data);
                } catch (e) {
                  alert("Failed to fetch worker data");
                }
              }}
            />
          )}
          {activeTab === "health" && <DoctorHealthRecords data={workerData} />}
          {activeTab === "analytics" && <DoctorAnalytics />}
          {activeTab === "assistant" && (
            <DoctorAssistant currentHealthId={workerData?.worker?.healthId} />
          )}
          {activeTab === "settings" && <DoctorSettings />}
        </main>
      </div>
      <Footer />
    </div>
  );
}
