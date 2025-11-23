import React, { createContext, useContext, useMemo, useState, useEffect } from "react";

const LanguageContext = createContext({
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
});

const translations = {
  en: {
    appTitle: "Migrant Health Portal",
    dashboard: "Dashboard",
    assistant: "Assistant",
    alerts: "Alerts",
    login: "Login",
    signup: "Signup",
    createAccount: "Create your account",
    name: "Name",
    email: "Email",
    password: "Password",
    newHere: "New here?",
    createAnAccount: "Create an account",
    alreadyHave: "Already have an account?",
    worker: "Worker",
    doctor: "Doctor",
    ngo: "NGO / Govt",
    profile: "Profile",
    healthRecords: "Health Records",
    recentActivity: "Recent Activity",
    settings: "Settings",
    qrScanner: "QR Scanner",
    analytics: "Analytics",
    workerStats: "Worker Stats",
    diseaseTrends: "Disease Trends",
    vaccinationCoverage: "Vaccination Coverage",
    districtReports: "District Reports",
    menu: "Menu",
    language: "Language",
    about: "About",
    help: "Help",
    privacy: "Privacy",
    contact: "Contact",
    logout: "Logout",
  },
  hi: {
    appTitle: "प्रवासी स्वास्थ्य पोर्टल",
    dashboard: "डैशबोर्ड",
    assistant: "सहायक",
    alerts: "चेतावनी",
    login: "लॉगिन",
    signup: "साइनअप",
    createAccount: "अपना खाता बनाएं",
    name: "नाम",
    email: "ईमेल",
    password: "पासवर्ड",
    newHere: "नए हैं?",
    createAnAccount: "खाता बनाएं",
    alreadyHave: "पहले से खाता है?",
    worker: "कर्मी",
    doctor: "डॉक्टर",
    ngo: "एनजीओ / सरकार",
    profile: "प्रोफ़ाइल",
    healthRecords: "स्वास्थ्य रिकॉर्ड",
    recentActivity: "हाल की गतिविधि",
    settings: "सेटिंग्स",
    qrScanner: "क्यूआर स्कैनर",
    analytics: "विश्लेषण",
    workerStats: "कर्मी आँकड़े",
    diseaseTrends: "रोग रुझान",
    vaccinationCoverage: "टीकाकरण कवरेज",
    districtReports: "जिला रिपोर्ट",
    menu: "मेनू",
    language: "भाषा",
    about: "हमारे बारे में",
    help: "सहायता",
    privacy: "गोपनीयता",
    contact: "संपर्क",
    logout: "लॉगआउट",
  },
  bn: {
    appTitle: "অভিবাসী স্বাস্থ্য পোর্টাল",
    dashboard: "ড্যাশবোর্ড",
    assistant: "সহকারী",
    alerts: "সতর্কতা",
    login: "লগইন",
    signup: "সাইনআপ",
    createAccount: "অ্যাকাউন্ট তৈরি করুন",
    name: "নাম",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    newHere: "নতুন এখানে?",
    createAnAccount: "অ্যাকাউন্ট তৈরি করুন",
    alreadyHave: "আগে থেকেই অ্যাকাউন্ট আছে?",
    worker: "শ্রমিক",
    doctor: "ডাক্তার",
    ngo: "এনজিও / সরকার",
    profile: "প্রোফাইল",
    healthRecords: "স্বাস্থ্য রেকর্ড",
    recentActivity: "সাম্প্রতিক কার্যকলাপ",
    settings: "সেটিংস",
    qrScanner: "কিউআর স্ক্যানার",
    analytics: "অ্যানালিটিক্স",
    workerStats: "শ্রমিক পরিসংখ্যান",
    diseaseTrends: "রোগ প্রবণতা",
    vaccinationCoverage: "টিকাকরণ কভারেজ",
    districtReports: "জেলা প্রতিবেদন",
    menu: "মেনু",
    language: "ভাষা",
    about: "সম্পর্কে",
    help: "সহায়তা",
    privacy: "গোপনীয়তা",
    contact: "যোগাযোগ",
    logout: "লগআউট",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem("lang") || "en");

  useEffect(() => {
    localStorage.setItem("lang", language);
  }, [language]);

  const t = useMemo(() => {
    const dict = translations[language] || translations.en;
    return (key) => dict[key] || translations.en[key] || key;
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}


