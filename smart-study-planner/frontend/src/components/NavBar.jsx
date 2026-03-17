import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavItem({ to, children, onClick, className = "" }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `px-3 py-2 rounded-lg text-sm ${isActive ? "bg-slate-800" : "hover:bg-slate-900"} ${className}`
      }
    >
      {children}
    </NavLink>
  );
}

export default function NavBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400" />
          <div>
            <div className="font-semibold leading-5">SmartStudy</div>
            <div className="text-xs text-slate-400">Planner</div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-2">
          <NavItem to="/dashboard">Dashboard</NavItem>
          <NavItem to="/planner">Planner</NavItem>
          <NavItem to="/skills">Skills</NavItem>
          <NavItem to="/profile">Profile</NavItem>
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden lg:block text-sm text-slate-300 max-w-40 truncate">{user?.name || "Anonymous"}</div>
          <button
            type="button"
            className="md:hidden px-3 py-2 rounded-lg text-sm bg-slate-900 hover:bg-slate-800 border border-slate-800"
            aria-label="Menu"
            aria-controls="mobile-nav"
            aria-expanded={mobileOpen ? "true" : "false"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button
            onClick={logout}
            className="px-3 py-2 rounded-lg text-sm bg-slate-800 hover:bg-slate-700"
            type="button"
          >
            Logout
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`md:hidden overflow-hidden transition-[max-height] duration-200 ${
          mobileOpen ? "max-h-64" : "max-h-0"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="glass rounded-2xl p-2">
            <div className="px-3 py-2 text-xs text-slate-400">
              {user?.name ? `Connecte: ${user.name}` : "Connecte"}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NavItem to="/dashboard" className="text-center" onClick={() => setMobileOpen(false)}>
                Dashboard
              </NavItem>
              <NavItem to="/planner" className="text-center" onClick={() => setMobileOpen(false)}>
                Planner
              </NavItem>
              <NavItem to="/skills" className="text-center" onClick={() => setMobileOpen(false)}>
                Skills
              </NavItem>
              <NavItem to="/profile" className="text-center" onClick={() => setMobileOpen(false)}>
                Profile
              </NavItem>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
