import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../lib/errorMessage";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      nav("/dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Erreur de connexion"));
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md glass rounded-3xl p-6">
        <div className="text-xl font-semibold">Connexion</div>
        <div className="text-sm text-slate-400">Accede a ton planning et ton dashboard.</div>
        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? <div className="text-sm text-rose-300">{error}</div> : null}
          <button
            type="submit"
            className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-semibold"
          >
            Se connecter
          </button>
        </form>
        <div className="mt-4 text-sm text-slate-400">
          Pas de compte ?{" "}
          <Link to="/register" className="text-cyan-300 hover:underline">
            Inscription
          </Link>
        </div>
      </div>
    </div>
  );
}
