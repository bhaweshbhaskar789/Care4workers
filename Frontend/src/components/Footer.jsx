import React, { useState, useEffect } from "react";
import { useLanguage } from "../i18n/LanguageContext";

export default function Footer() {
  const { language, setLanguage, t } = useLanguage();
  const [localLang, setLocalLang] = useState(language);

  const languages = [
    { code: "en", label: "English" },
    { code: "hi", label: "हिंदी" },
    { code: "bn", label: "বাংলা" },
  ];

  useEffect(() => {
    setLocalLang(language);
  }, [language]);

  const handleChange = (e) => {
    const newLang = e.target.value;
    setLocalLang(newLang);
    setLanguage(newLang);
  };

  return (
    <footer className="bg-gray-900 text-white py-4 mt-10">
      <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
        {/* Links */}
        <div className="flex space-x-6 mb-4 md:mb-0">
          <a href="/about" className="hover:text-blue-400">
            {t("about")}
          </a>
          <a href="/help" className="hover:text-blue-400">
            {t("help")}
          </a>
          <a href="/privacy" className="hover:text-blue-400">
            {t("privacy")}
          </a>
          <a href="/contact" className="hover:text-blue-400">
            {t("contact")}
          </a>
        </div>

        {/* Language Selector */}
        <div className="flex items-center space-x-2">
          <label htmlFor="language" className="text-sm">
            {t("language")}:
          </label>
          <select
            id="language"
            value={localLang}
            onChange={handleChange}
            className="bg-gray-800 border border-gray-600 text-white rounded px-2 py-1"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bottom note */}
      <div className="text-center text-gray-400 text-sm mt-4">
        © {new Date().getFullYear()} Migrant Health App. All rights reserved.
      </div>
    </footer>
  );
}
