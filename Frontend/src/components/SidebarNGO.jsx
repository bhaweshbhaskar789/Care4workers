import React, { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

export default function SidebarNGO({ setActiveTab, user }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(true);
  return (
    <div className="w-64 bg-gradient-to-b from-amber-100 to-orange-100 p-4 min-h-screen border-r border-amber-200">
      <div className="flex flex-col items-center mb-6">
        <div className="w-20 h-20 rounded-full bg-gray-300 flex items-center justify-center text-2xl">
          🏛️
        </div>
        <div className="mt-2 text-sm">{user?.name || t("ngo")}</div>
        <div className="text-xs text-gray-500">{user?.role || "ngo"}</div>
      </div>
      <button onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between bg-white rounded shadow px-3 py-2 mb-2">
        <span className="font-semibold">{t("menu")}</span>
        <span>{open ? "▾" : "▸"}</span>
      </button>
      <ul className={`space-y-2 transition-all ${open ? "block" : "hidden"}`}>
        <li
          onClick={() => setActiveTab("dashboard")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("dashboard")}
        </li>
        <li
          onClick={() => setActiveTab("profile")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("profile")}
        </li>
        <li
          onClick={() => setActiveTab("stats")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("workerStats")}
        </li>
        <li
          onClick={() => setActiveTab("trends")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("diseaseTrends")}
        </li>
        <li
          onClick={() => setActiveTab("vaccination")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("vaccinationCoverage")}
        </li>
        <li
          onClick={() => setActiveTab("districts")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("districtReports")}
        </li>
        <li
          onClick={() => setActiveTab("alerts")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("alerts")}
        </li>
        <li
          onClick={() => setActiveTab("settings")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-amber-50"
        >
          {t("settings")}
        </li>
      </ul>
    </div>
  );
}
