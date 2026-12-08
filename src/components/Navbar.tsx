import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Globe,
  HandHeart,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import type { LanguageCode } from '../types/database';

export const Navbar: React.FC = () => {
  const {
    user,
    adminRole,
    states,
    stateCities,
    selectedStateCode,
    setSelectedStateCode,
    selectedCityName,
    setSelectedCityName,
    language,
    setLanguage,
    t,
    notifications,
    markRead,
    signOut,
  } = useApp();

  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const onlyStates = states.filter((s) => s.type === 'state');
  const onlyUTs = states.filter((s) => s.type === 'union_territory');

  const navLinks = [
    { to: '/', label: t('navHome') },
    { to: '/schemes', label: t('navSchemes') },
    { to: '/scholarships', label: t('navScholarships') },
    { to: '/skills', label: t('navSkills') },
    { to: '/eligibility', label: t('navEligibility') },
    ...(user ? [{ to: '/dashboard', label: t('navDashboard') }] : []),
    ...(adminRole ? [{ to: '/admin', label: t('navAdmin') }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 backdrop-blur">
      {/* Top Accessibility & State/Language Bar */}
      <div className="bg-emerald-800 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
          <span className="font-medium tracking-wide text-emerald-100">{t('sdgBadge')}</span>

          <div className="flex flex-wrap items-center gap-3">
            {/* State / UT Selector */}
            <label className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />
              <span className="sr-only">{t('selectStateLabel')}</span>
              <select
                aria-label={t('selectStateLabel')}
                value={selectedStateCode ?? ''}
                onChange={(e) => setSelectedStateCode(e.target.value || null)}
                className="rounded-lg border border-emerald-600 bg-emerald-900 px-2.5 py-1 text-xs font-medium text-white focus:border-sky-300"
              >
                <option value="">{t('allIndia')}</option>
                <optgroup label="28 States of India">
                  {onlyStates.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="8 Union Territories">
                  {onlyUTs.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            {/* City / District Selector */}
            {selectedStateCode && (
              <label className="flex items-center gap-1.5">
                <span className="sr-only">Your City or District</span>
                <select
                  aria-label="Select City or District"
                  value={selectedCityName ?? ''}
                  onChange={(e) => setSelectedCityName(e.target.value || null)}
                  className="rounded-lg border border-emerald-600 bg-emerald-900 px-2.5 py-1 text-xs font-medium text-white focus:border-sky-300"
                >
                  <option value="">All Cities / Districts</option>
                  {stateCities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* Language Selector */}
            <label className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />
              <span className="sr-only">Language</span>
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="rounded-lg border border-emerald-600 bg-emerald-900 px-2 py-1 text-xs font-medium text-white focus:border-sky-300"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-emerald-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-sky-600 text-white shadow-sm">
            <HandHeart className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-lg font-extrabold leading-none tracking-tight text-emerald-900">
              PovertyBridge
            </span>
            <span className="block text-[11px] font-medium text-sky-700">
              Connecting People to Opportunities
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active =
              link.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-sky-50 hover:text-sky-900'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                  className="relative rounded-xl border border-sky-200 bg-sky-50 p-2 text-sky-900 hover:bg-sky-100 cursor-pointer"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-sky-100 bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-sm font-bold text-slate-800">Notifications</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      <ul className="max-h-64 space-y-2 overflow-y-auto">
                        {notifications.map((n) => (
                          <li
                            key={n.id}
                            className={`rounded-xl p-2.5 text-xs ${
                              n.is_read ? 'bg-slate-50 text-slate-600' : 'bg-sky-50 text-slate-900'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <strong className="font-semibold">{n.title}</strong>
                              {!n.is_read && (
                                <button
                                  type="button"
                                  onClick={() => markRead(n.id)}
                                  className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                            <p className="mt-1">{n.message}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <Link to="/dashboard" className="pb-btn-secondary !py-2">
                <LayoutDashboard className="h-4 w-4" />
                <span>{t('navDashboard')}</span>
              </Link>

              {adminRole && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-900 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-950"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>{t('navAdmin')}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('navLogout')}</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/auth?mode=login" className="pb-btn-secondary !py-2">
                <LogIn className="h-4 w-4" />
                <span>{t('navLogin')}</span>
              </Link>
              <Link to="/auth?mode=register" className="pb-btn-primary !py-2">
                <UserPlus className="h-4 w-4" />
                <span>{t('navRegister')}</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="rounded-xl border border-sky-200 p-2 text-slate-700 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-sky-100 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-800 hover:bg-emerald-50"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMobileOpen(false);
                  }}
                  className="pb-btn-secondary w-full justify-center"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t('navLogout')}</span>
                </button>
              ) : (
                <>
                  <Link
                    to="/auth?mode=login"
                    onClick={() => setMobileOpen(false)}
                    className="pb-btn-secondary w-full justify-center"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{t('navLogin')}</span>
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setMobileOpen(false)}
                    className="pb-btn-primary w-full justify-center"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>{t('navRegister')}</span>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
