import React from "react";
import { useLanguage } from "../../i18n/LanguageContext";

export default function SettingsWorker() {
  const { language, setLanguage } = useLanguage();
  const languages = [
    { code: "en", label: "English" },
    { code: "hi", label: "हिंदी" },
    { code: "bn", label: "বাংলা" },
  ];

  return (
    <div>
      <h2 className="text-2xl mb-4">Settings</h2>
      <label>Language</label>
      <select className="block p-2 border mt-2" value={language} onChange={(e) => setLanguage(e.target.value)}>
        {languages.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </div>
  );
}
