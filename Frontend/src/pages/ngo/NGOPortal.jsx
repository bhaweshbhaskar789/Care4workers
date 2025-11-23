import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import SidebarNGO from "../../components/SidebarNGO";
import Footer from "../../components/Footer";
import WorkerStats from "./WorkerStats";
import NGOProfile from "./NGOProfile";
import DiseaseTrends from "./DiseaseTrends";
import VaccinationCoverage from "./VaccinationCoverage";
import DistrictReports from "./DistrictReports";
import NGOAlerts from "./NGOAlerts";
import API from "../../services/api";

export default function NGOPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/worker/profile");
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
          <SidebarNGO setActiveTab={setActiveTab} user={user} />
        )}
        <main className="flex-1 bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
          <div className="p-6">
            {activeTab === "dashboard" && (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
                <div className="bg-white rounded-xl shadow p-4">
                  <div className="text-sm text-gray-500">Quick Access</div>
                  <div className="mt-2 space-y-2">
                    <button onClick={() => setActiveTab("stats")} className="w-full bg-amber-600 text-white px-3 py-2 rounded">Worker Stats</button>
                    <button onClick={() => setActiveTab("trends")} className="w-full bg-orange-600 text-white px-3 py-2 rounded">Disease Trends</button>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow p-4 md:col-span-2">
                  <div className="text-sm text-gray-500">Welcome</div>
                  <div className="text-xl font-semibold mt-1">{user?.name || "NGO"}</div>
                  <p className="text-gray-600 mt-2">View coverage, analyze trends and generate district reports.</p>
                </div>
              </div>
            )}
            {activeTab === "profile" && <NGOProfile user={user} />}
            {activeTab === "stats" && <WorkerStats />}
            {activeTab === "trends" && <DiseaseTrends />}
            {activeTab === "vaccination" && <VaccinationCoverage />}
            {activeTab === "districts" && <DistrictReports />}
            {activeTab === "alerts" && <NGOAlerts />}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
