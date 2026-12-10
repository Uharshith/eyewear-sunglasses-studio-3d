import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Glasses,
  ShoppingBag,
  CalendarClock,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onOpenQuiz }) {
  const { user, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `relative px-3.5 py-2 rounded-full text-sm font-bold tracking-wide transition-all duration-300 ease-out group ${
      isActive
        ? 'bg-amber-500/15 text-amber-800 shadow-sm ring-1 ring-amber-500/40 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/40'
        : 'text-slate-700 hover:-translate-y-0.5 hover:bg-slate-900/5 hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b-2 border-amber-500/25 bg-white/95 shadow-[0_8px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all duration-300 dark:border-amber-400/20 dark:bg-[#13131A]/95 dark:shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
      {/* Subtle Top Luxury Gold Accent Bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500" />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-black shadow-md shadow-amber-500/30 transition-all duration-300 group-hover:scale-105 group-hover:rotate-6">
            <Glasses className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-wider text-slate-950 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
              Focal
            </span>
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400">
              Optics Studio
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/" className={navLinkClass}>
            {({ isActive }) => (
              <>
                <span>Studio Home</span>
                <span
                  className={`absolute bottom-1 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-amber-600 transition-all duration-300 dark:bg-amber-400 ${
                    isActive ? 'w-6' : 'w-0 group-hover:w-6'
                  }`}
                />
              </>
            )}
          </NavLink>

          <NavLink to="/catalog" className={navLinkClass}>
            {({ isActive }) => (
              <>
                <span>Frames & Sun</span>
                <span
                  className={`absolute bottom-1 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-amber-600 transition-all duration-300 dark:bg-amber-400 ${
                    isActive ? 'w-6' : 'w-0 group-hover:w-6'
                  }`}
                />
              </>
            )}
          </NavLink>

          <NavLink to="/book-checkup" className={navLinkClass}>
            {({ isActive }) => (
              <>
                <span>Eye Checkup</span>
                <span
                  className={`absolute bottom-1 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-amber-600 transition-all duration-300 dark:bg-amber-400 ${
                    isActive ? 'w-6' : 'w-0 group-hover:w-6'
                  }`}
                />
              </>
            )}
          </NavLink>

          <button
            onClick={onOpenQuiz}
            className="ml-2 flex items-center gap-1.5 rounded-full border border-amber-600/40 bg-amber-500/15 px-4 py-2 text-xs font-extrabold text-amber-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-600 hover:bg-amber-500 hover:text-black hover:shadow-md dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300 dark:hover:bg-amber-400 dark:hover:text-black"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Face Fit
          </button>

          {isAdmin && (
            <NavLink
              to="/admin"
              className="ml-1 flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-600/40 transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Command
            </NavLink>
          )}
        </nav>

        {/* Right Action Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:rotate-12 hover:border-amber-500 hover:bg-amber-100 hover:text-amber-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:border-amber-400 dark:hover:bg-amber-400/20 dark:hover:text-amber-300"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {!isAdmin && (
            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500 hover:bg-amber-100 hover:text-amber-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:border-amber-400 dark:hover:bg-amber-400/20 dark:hover:text-amber-300"
              title="Shopping Bag"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-extrabold text-black shadow">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={isAdmin ? '/admin' : '/profile'}
                className="flex items-center gap-2 rounded-full border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-bold text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500 hover:bg-amber-100 dark:border-white/15 dark:bg-white/10 dark:text-zinc-100 dark:hover:border-amber-400 dark:hover:bg-white/15"
              >
                <User className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
                <span>{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500 hover:bg-red-500 hover:text-white dark:border-white/15 dark:bg-white/10 dark:text-zinc-300 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-amber-400 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-md shadow-amber-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-500"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {!isAdmin && (
            <Link
              to="/cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-black">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-5 shadow-xl dark:border-white/10 dark:bg-[#13131A] md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Studio Home
            </NavLink>
            <NavLink to="/catalog" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Frames & Sunglasses
            </NavLink>
            <NavLink
              to="/book-checkup"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:text-zinc-300"
            >
              <CalendarClock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Book Eye Checkup
            </NavLink>
            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenQuiz();
              }}
              className="flex w-fit items-center gap-1.5 rounded-full border border-amber-600/40 bg-amber-500/15 px-4 py-2 text-xs font-extrabold text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Face-Shape Recommender
            </button>
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2 text-sm font-bold text-emerald-700 dark:text-emerald-400"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Command Center
              </NavLink>
            )}
            <div className="mt-2 border-t border-slate-200 pt-3.5 dark:border-white/10">
              {user ? (
                <div className="flex items-center justify-between">
                  <Link
                    to={isAdmin ? '/admin' : '/profile'}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-amber-400"
                  >
                    <User className="h-4 w-4" />
                    {user.name} ({user.role})
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-700 dark:text-red-400"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-xl bg-amber-400 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-black shadow"
                >
                  Customer / Admin Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}