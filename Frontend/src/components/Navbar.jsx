import React from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

export default function Navbar({ title, onToggleSidebar }) {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const { t } = useLanguage();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div className="flex justify-between items-center bg-gradient-to-r from-indigo-600 via-pink-500 to-orange-400 text-white px-4 py-3 shadow">
      <div className="flex items-center gap-3">
        <button aria-label="menu" onClick={onToggleSidebar} className="p-2 rounded hover:bg-white/10">
          <span className="block w-5 h-0.5 bg-white mb-1"></span>
          <span className="block w-5 h-0.5 bg-white mb-1"></span>
          <span className="block w-5 h-0.5 bg-white"></span>
        </button>
        <span className="text-2xl">🩺</span>
        <div className="text-xl font-extrabold tracking-wide">
          {title || t("appTitle")}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="px-2 py-0.5 text-xs rounded bg-white/20 uppercase tracking-wider">
          {(role || "guest").toUpperCase()}
        </div>
        <button onClick={logout} className="bg-white text-red-600 font-semibold px-3 py-1 rounded shadow hover:bg-red-50">
          {t("logout")}
        </button>
      </div>
    </div>
  );
}
