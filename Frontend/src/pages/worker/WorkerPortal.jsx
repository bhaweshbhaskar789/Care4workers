import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import SidebarWorker from "../../components/SidebarWorker";
import Footer from "../../components/Footer";
// filenames are WorkerProfile.jsx, WorkerHealthRecords.jsx, WorkerRecentActivity.jsx, WorkerSettings.jsx
import WorkerProfile from "./WorkerProfile";
import WorkerRecentActivity from "./WorkerRecentActivity";
import WorkerHealthRecords from "./WorkerHealthRecords";
import WorkerSettings from "./WorkerSettings";
import API from "../../services/api";

export default function WorkerPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/worker/profile");
        setUser(res.data);
      } catch (e) {
        // ignore for now
      }
    };
    fetch();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <div className="flex flex-1">
        {sidebarOpen && (
          <SidebarWorker setActiveTab={setActiveTab} user={user} />
        )}
        <main className="flex-1 p-6 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
          {activeTab === "dashboard" && (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
              <div className="bg-white rounded-xl shadow p-4">
                <div className="text-sm text-gray-500">Quick Links</div>
                <div className="mt-2 space-y-2">
                  <button onClick={() => setActiveTab("health")} className="w-full bg-purple-600 text-white px-3 py-2 rounded">View Health Records</button>
                  <button onClick={() => setActiveTab("activity")} className="w-full bg-pink-600 text-white px-3 py-2 rounded">Recent Activity</button>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-4 md:col-span-2">
                <div className="text-sm text-gray-500">Welcome</div>
                <div className="text-xl font-semibold mt-1">{user?.name || "Worker"}</div>
                <p className="text-gray-600 mt-2">Access your records, recent updates, and settings from here.</p>
              </div>
            </div>
          )}
          {activeTab === "profile" && (
            <WorkerProfile user={user} setUser={setUser} />
          )}
          {activeTab === "health" && <WorkerHealthRecords />}
          {activeTab === "activity" && <WorkerRecentActivity />}
          {activeTab === "settings" && <WorkerSettings />}
        </main>
      </div>
      <Footer />
    </div>
  );
}
