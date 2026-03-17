import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../lib/errorMessage";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(name, email, password);
      nav("/dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Erreur d'inscription"));
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md glass rounded-3xl p-6">
        <div className="text-xl font-semibold">Inscription</div>
        <div className="text-sm text-slate-400">Cree ton compte et definis tes objectifs.</div>
        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Nom"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Mot de passe (8+)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? <div className="text-sm text-rose-300">{error}</div> : null}
          <button
            type="submit"
            className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-semibold"
          >
            Creer le compte
          </button>
        </form>
        <div className="mt-4 text-sm text-slate-400">
          Deja un compte ?{" "}
          <Link to="/login" className="text-cyan-300 hover:underline">
            Connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
