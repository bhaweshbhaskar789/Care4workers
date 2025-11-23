import React, { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import Footer from "../components/Footer";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      if (res.data.user.role === "worker") navigate("/worker");
      else if (res.data.user.role === "doctor") navigate("/doctor");
      else navigate("/ngo");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="flex-1 flex items-center justify-center p-6">
        <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-6 rounded-xl shadow-lg border border-purple-100"
      >
        <h2 className="text-2xl font-extrabold mb-4 text-purple-700">{t("login")}</h2>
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
          className="w-full mb-4 p-2 border rounded"
        />
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-indigo-600 via-pink-500 to-orange-400 text-white p-2 rounded font-semibold"
        >
          {t("login")}
        </button>
        <div className="text-sm text-center mt-3">
          {t("newHere")} <a href="/signup" className="text-purple-700 font-semibold">{t("createAnAccount")}</a>
        </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
