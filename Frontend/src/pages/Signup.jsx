import React, { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import Footer from "../components/Footer";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("worker");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/signup", {
        name,
        email,
        password,
        role,
      });
      // After successful signup, go to login page
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50">
      <div className="flex-1 flex items-center justify-center p-6">
        <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-6 rounded-xl shadow-lg border border-teal-100"
      >
        <h2 className="text-2xl font-extrabold mb-4 text-teal-700">{t("createAccount")}</h2>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("name")}
          className="w-full mb-2 p-2 border rounded"
        />
        <input
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("email")}
          type="email"
          className="w-full mb-2 p-2 border rounded"
        />
        <input
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("password")}
          type="password"
          className="w-full mb-2 p-2 border rounded"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full mb-4 p-2 border rounded"
        >
          <option value="worker">{t("worker")}</option>
          <option value="doctor">{t("doctor")}</option>
          <option value="ngo">{t("ngo")}</option>
        </select>
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-green-600 via-teal-500 to-cyan-400 text-white p-2 rounded font-semibold"
        >
          {t("signup")}
        </button>
        <div className="text-sm text-center mt-3">
          {t("alreadyHave")} <a href="/login" className="text-teal-700 font-semibold">{t("login")}</a>
        </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
