import React, { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

export default function SidebarWorker({ setActiveTab, user }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(true);
  return (
    <div className="w-64 bg-gradient-to-b from-purple-100 to-pink-100 p-4 min-h-screen border-r border-purple-200">
      <div className="flex flex-col items-center mb-6">
        <div className="w-20 h-20 rounded-full bg-gray-300 flex items-center justify-center text-2xl">
          👤
        </div>
        <div className="mt-2 text-sm">{user?.name || t("worker")}</div>
        <div className="text-xs text-gray-500">{user?.role || "worker"}</div>
      </div>
      <button onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between bg-white rounded shadow px-3 py-2 mb-2">
        <span className="font-semibold">{t("menu")}</span>
        <span>{open ? "▾" : "▸"}</span>
      </button>
      <ul className={`space-y-2 transition-all ${open ? "block" : "hidden"}`}>
        <li
          onClick={() => setActiveTab("dashboard")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-purple-50"
        >
          {t("dashboard")}
        </li>
        <li
          onClick={() => setActiveTab("profile")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-purple-50"
        >
          {t("profile")}
        </li>
        <li
          onClick={() => setActiveTab("health")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-purple-50"
        >
          {t("healthRecords")}
        </li>
        <li
          onClick={() => setActiveTab("activity")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-purple-50"
        >
          {t("recentActivity")}
        </li>
        <li
          onClick={() => setActiveTab("settings")}
          className="cursor-pointer p-2 bg-white rounded shadow hover:bg-purple-50"
        >
          {t("settings")}
        </li>
      </ul>
    </div>
  );
}
