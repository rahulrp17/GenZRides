import React, { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  Bell,
  User,
  ChevronDown,
  MapPin,
  Plane,
} from "lucide-react";
import { GenZRides } from "../../assets/images";
import useAuth from "../../hooks/useAuth";
import { useSocket } from "../../Context/SocketContext";
import { useQueryClient } from "@tanstack/react-query";
import { notificationAPI } from "../../services/endpoints";

const DASHBOARD_ROUTES = {
  customer: "/customer",
  driver: "/driver",
  admin: "/admin",
};

const PROFILE_ROUTES = {
  customer: "/customer/profile",
  driver: "/driver/profile",
  admin: "/admin",
};

const NOTIF_ROUTES = {
  customer: "/customer/notifications",
  driver: "/driver/notifications",
  admin: "/admin/notifications",
};

const Navbar = ({ variant = "dark" }) => {
  const ed = variant === "editorial";
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [transportOpen, setTransportOpen] = useState(false);
  const [mobileTransportOpen, setMobileTransportOpen] = useState(false);
  const profileRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const transportRef = useRef(null);
  const menuButtonRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    if (!profileOpen) return;
    const handle = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("touchstart", handle, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("touchstart", handle);
    };
  }, [profileOpen]);

  // Close mobile menu on outside click (exclude toggle button)
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("touchstart", handle, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("touchstart", handle);
    };
  }, [isOpen]);

  // Close transport dropdown on outside click
  useEffect(() => {
    if (!transportOpen) return;
    const handle = (e) => {
      if (transportRef.current && !transportRef.current.contains(e.target))
        setTransportOpen(false);
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("touchstart", handle, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("touchstart", handle);
    };
  }, [transportOpen]);

  // Close all on Escape
  useEffect(() => {
    const handle = (e) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setIsOpen(false);
        setTransportOpen(false);
        setMobileTransportOpen(false);
      }
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);

  const menuItems = [
    { path: "/", label: "Home" },
    { path: "/about", label: "About" },
    { path: "/tariff", label: "Tariff" },
    { path: "/services", label: "Our Services" },
    { path: "/vehicles", label: "Vehicle" },
    { path: "/contact", label: "Contact" },
  ];

  const transportItems = [
    {
      path: "/popular-routes",
      label: "Popular Routes",
      icon: MapPin,
      desc: "Trending intercity routes",
    },
    {
      path: "/airport-transfers",
      label: "Airport Transfers",
      icon: Plane,
      desc: "Chennai • Bangalore • Trichy",
    },
  ];

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    setProfileOpen(false);
    navigate("/");
  };

  const dashboardPath = user
    ? DASHBOARD_ROUTES[user.role] || "/customer"
    : null;
  const profilePath = user
    ? PROFILE_ROUTES[user.role] || "/customer/profile"
    : null;
  const notifPath = user
    ? NOTIF_ROUTES[user.role] || "/customer/notifications"
    : null;

  const { data: notifData } = useQuery({
    queryKey: ["unreadCount"],
    queryFn: async () => {
      const { data } = await notificationAPI.getUnreadCount();
      return data;
    },
    enabled: !!user,
    refetchInterval: 30000,
  });

  // Realtime bell badge: drop the count the moment a notification lands
  // (server read-state persists across refresh via the same query).
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  React.useEffect(() => {
    if (!socket || !user) return;
    const handleIncoming = () => {
      queryClient.invalidateQueries({ queryKey: ["unreadCount"] });
    };
    socket.on("notification", handleIncoming);
    return () => {
      socket.off("notification", handleIncoming);
    };
  }, [socket, user, queryClient]);
  const unreadCount = notifData?.unread || 0;

  const avatarLetter = user?.name?.charAt(0)?.toUpperCase() || "U";

  // ---- Editorial / dark class tokens -------------------------------------
  const shellCls = ed
    ? "relative border-b border-ed-rule bg-white/95 backdrop-blur-xl"
    : "relative bg-black/60 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_40px_rgba(0,0,0,0.45)]";

  const linkBase = (isActive) =>
    `relative transition-colors duration-200 ${
      isActive
        ? ed
          ? "text-ed-wine"
          : "text-green-400"
        : ed
          ? "text-ed-ink-soft hover:text-ed-wine"
          : "text-gray-300 hover:text-green-400"
    }`;

  const activeBarCls = ed
    ? "absolute -bottom-2 left-0 right-0 h-0.5 rounded-full bg-ed-wine"
    : "absolute -bottom-2 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 shadow-[0_0_12px_rgba(34,197,94,0.8)]";

  const bookBtnCls = ed
    ? "flex items-center cursor-pointer gap-1.5 rounded-[6px] bg-ed-ink px-4 py-2 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine whitespace-nowrap xl:px-5 xl:py-2.5"
    : "flex items-center cursor-pointer gap-1.5 text-sm bg-green-500 text-white px-4 xl:px-5 py-2 xl:py-2.5 rounded-full font-bold hover:bg-green-400 hover:shadow-[0_0_25px_rgba(74,222,128,0.5)] transition-all whitespace-nowrap";

  const driveBtnCls = ed
    ? "hidden xl:flex items-center gap-1.5 rounded-[6px] border border-ed-ink-soft px-4 py-2.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment whitespace-nowrap"
    : "hidden xl:flex cursor-pointer items-center gap-1.5 text-sm border border-green-500/50 text-green-400 hover:bg-green-500/10 px-4 py-2.5 rounded-full font-semibold transition-all whitespace-nowrap";

  const signupBtnCls = ed
    ? "flex items-center gap-1.5 rounded-[6px] bg-ed-wine px-4 py-2 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-ink whitespace-nowrap shrink-0 xl:px-5 xl:py-2.5"
    : "flex items-center gap-1.5 text-sm bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 xl:px-5 py-2 xl:py-2.5 rounded-full font-semibold hover:shadow-[0_0_25px_rgba(34,197,94,0.5)] transition-all whitespace-nowrap shrink-0";

  const bellCls = ed
    ? "relative p-2.5 rounded-[6px] text-ed-ink-soft cursor-pointer transition-colors duration-200 hover:bg-ed-parchment hover:text-ed-ink"
    : "relative p-2.5 rounded-full text-gray-300 cursor-pointer hover:text-white hover:bg-white/10 transition-all";

  const badgeCls = ed
    ? "absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-ed-wine text-white text-[11px] font-bold flex items-center justify-center"
    : "absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shadow-[0_0_12px_rgba(34,197,94,0.7)]";

  const dropdownCls = ed
    ? "absolute left-1/2 -translate-x-1/2 top-full mt-3 w-72 overflow-hidden rounded-[8px] border border-ed-rule bg-white p-2 shadow-[0_16px_40px_rgba(26,26,26,0.14)]"
    : "absolute left-1/2 -translate-x-1/2 top-full mt-3 w-72 bg-[#0a0f0d]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-2";

  const profileMenuCls = ed
    ? "absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-[8px] border border-ed-rule bg-white py-2 shadow-[0_16px_40px_rgba(26,26,26,0.14)]"
    : "absolute right-0 top-full mt-2 w-52 bg-[#0a0f0d]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl py-2 overflow-hidden";

  return (
    <Motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 w-full z-50"
    >
      <div className={shellCls}>
        {!ed && (
          <div
            aria-hidden
            className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-green-400/40 to-transparent"
          />
        )}
        {ed && (
          <div aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-ed-wine" />
        )}
        <div className="max-w-[1280px] mx-auto px-6 py-3 flex items-center justify-between gap-3 lg:gap-4">
          {/* LEFT — Logo / wordmark */}
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer justify-start min-w-0"
          >
            {ed ? (
              <div className="leading-none">
                <p className="font-editorial text-xl font-bold tracking-[-0.02em] text-ed-ink">
                  GenZRides
                </p>
                <p className="mt-1 font-editorial-mono text-[9px] uppercase tracking-[0.24em] text-ed-wine">
                  Regional Dispatch
                </p>
              </div>
            ) : (
              <img
                src={GenZRides}
                alt="logo"
                className="w-30 h-11 rounded-[10px] object-fill ring-1 ring-green-500/40 shrink-0"
              />
            )}
          </div>

          {/* CENTER — Links (desktop) */}
          <div className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 font-editorial-body font-bold text-[13px] xl:text-[14px] whitespace-nowrap flex-1 mx-2 xl:mx-4">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => linkBase(isActive)}
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <Motion.div
                        layoutId="activeNav"
                        className={activeBarCls}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            {/* Transport — editorial dropdown */}
            <div className="relative" ref={transportRef}>
              <button
                onClick={() => setTransportOpen((v) => !v)}
                className={`flex items-center cursor-pointer gap-1.5 ${linkBase(
                  transportOpen ||
                    transportItems.some((t) =>
                      window.location.pathname.startsWith(t.path),
                    ),
                )}`}
              >
                Transport{" "}
                <ChevronDown
                  size={14}
                  className={`transition-transform ${transportOpen ? "rotate-180" : ""}`}
                />
                {(transportOpen ||
                  transportItems.some((t) =>
                    window.location.pathname.startsWith(t.path),
                  )) && (
                  <Motion.div layoutId="activeNav" className={activeBarCls} />
                )}
              </button>
              <AnimatePresence>
                {transportOpen && (
                  <Motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className={dropdownCls}
                  >
                    {transportItems.map((t) => (
                      <button
                        key={t.path}
                        onClick={() => {
                          setTransportOpen(false);
                          navigate(t.path);
                        }}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-[6px] px-4 py-3 text-left transition-colors duration-200 ${
                          ed
                            ? "hover:bg-ed-parchment"
                            : "rounded-xl hover:bg-white/10 group"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-[6px] border ${
                            ed
                              ? "border-ed-rule bg-ed-parchment"
                              : "rounded-xl border-green-500/20 bg-green-500/10 group-hover:bg-green-500/20 transition"
                          }`}
                        >
                          <t.icon
                            size={16}
                            className={ed ? "text-ed-navy" : "text-green-400"}
                          />
                        </span>
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              ed ? "text-ed-ink" : "text-white"
                            }`}
                          >
                            {t.label}
                          </p>
                          <p
                            className={`text-xs ${
                              ed ? "text-ed-ink-soft/60" : "text-gray-400"
                            }`}
                          >
                            {t.desc}
                          </p>
                        </div>
                      </button>
                    ))}
                  </Motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT — Actions (desktop) */}
          <div className="hidden lg:flex items-center justify-end gap-2 xl:gap-2.5 shrink-0">
            <Motion.button
              whileHover={ed ? { y: -1 } : { scale: 1.05 }}
              whileTap={ed ? { y: 1 } : { scale: 0.95 }}
              onClick={() => navigate("/booking")}
              className={bookBtnCls}
            >
              Book a Cab <ArrowRight size={16} />
            </Motion.button>

            {user ? (
              <>
                {user.role === "customer" && (
                  <Motion.button
                    whileHover={ed ? { y: -1 } : { scale: 1.05 }}
                    whileTap={ed ? { y: 1 } : { scale: 0.95 }}
                    onClick={() => navigate("/driver/continue")}
                    className={driveBtnCls}
                  >
                    Drive With Us
                  </Motion.button>
                )}

                <button
                  onClick={() => navigate(notifPath)}
                  className={bellCls}
                  aria-label="Notifications"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className={badgeCls}>
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen((v) => !v)}
                    className={`flex items-center cursor-pointer gap-1.5 p-1 pr-1.5 transition-colors duration-200 ${
                      ed
                        ? "rounded-[6px] hover:bg-ed-parchment"
                        : "rounded-full hover:bg-white/10 transition-all"
                    }`}
                    aria-label="Profile menu"
                  >
                    {user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt=""
                        className={`h-9 w-9 rounded-full object-cover ring-1 ${
                          ed ? "ring-ed-rule" : "ring-green-500/40"
                        }`}
                      />
                    ) : (
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white ${
                          ed
                            ? "bg-ed-ink"
                            : "bg-gradient-to-br from-green-500 to-emerald-600 shadow-[0_0_15px_rgba(34,197,94,0.4)]"
                        }`}
                      >
                        {avatarLetter}
                      </span>
                    )}
                    <ChevronDown
                      size={15}
                      className={ed ? "text-ed-ink-soft" : "text-gray-400"}
                    />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <Motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className={profileMenuCls}
                      >
                        <div
                          className={`px-4 py-3 border-b ${
                            ed ? "border-ed-rule" : "border-white/10"
                          }`}
                        >
                          <p
                            className={`text-sm font-semibold truncate ${
                              ed ? "text-ed-ink" : "text-white"
                            }`}
                          >
                            {user?.name}
                          </p>
                          <p
                            className={`text-xs capitalize ${
                              ed ? "text-ed-wine" : "text-green-400"
                            }`}
                          >
                            {user?.role}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            navigate(profilePath);
                          }}
                          className={`flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-200 ${
                            ed
                              ? "text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink"
                              : "text-gray-300 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <User size={16} /> My Profile
                        </button>
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            navigate(dashboardPath);
                          }}
                          className={`flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-200 ${
                            ed
                              ? "text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink"
                              : "text-gray-300 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <LayoutDashboard size={16} /> Dashboard
                        </button>
                        <button
                          onClick={handleLogout}
                          className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-200 ${
                            ed
                              ? "text-ed-wine hover:bg-ed-wine/10"
                              : "text-red-400 hover:bg-red-500/10"
                          }`}
                        >
                          <LogOut size={16} /> Logout
                        </button>
                      </Motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Motion.button
                  whileHover={ed ? { y: -1 } : { scale: 1.05 }}
                  whileTap={ed ? { y: 1 } : { scale: 0.95 }}
                  onClick={() => navigate("/driver/continue")}
                  className={driveBtnCls}
                >
                  Drive With Us
                </Motion.button>

                <Motion.button
                  whileHover={ed ? { y: -1 } : { scale: 1.05 }}
                  whileTap={ed ? { y: 1 } : { scale: 0.95 }}
                  onClick={() => navigate("/signup")}
                  className={signupBtnCls}
                >
                  Sign Up
                  <ArrowRight size={16} />
                </Motion.button>
              </>
            )}
          </div>

          {/* Mobile right side */}
          <div className="flex lg:hidden items-center gap-1.5 ml-auto">
            {user && (
              <button
                onClick={() => navigate(notifPath)}
                className={
                  ed
                    ? "relative rounded-[6px] p-2 text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink"
                    : "relative p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-all"
                }
                aria-label="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span
                    className={
                      ed
                        ? "absolute top-0.5 right-0.5 min-w-4 h-4 px-0.5 rounded-full bg-ed-wine text-white text-[10px] font-bold flex items-center justify-center"
                        : "absolute top-0.5 right-0.5 min-w-4 h-4 px-0.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[10px] font-bold flex items-center justify-center"
                    }
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
            )}
            <button
              ref={menuButtonRef}
              onClick={() => setIsOpen((v) => !v)}
              className={
                ed
                  ? "p-2 text-ed-ink transition-colors hover:text-ed-wine cursor-pointer"
                  : "p-2 text-gray-200 hover:text-white transition cursor-pointer"
              }
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <Motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              ref={mobileMenuRef}
              className={`lg:hidden mx-3 mb-3 p-px max-h-[72vh] overflow-y-auto ${
                ed
                  ? "rounded-[8px] border border-ed-rule bg-white shadow-[0_20px_50px_rgba(26,26,26,0.16)]"
                  : "rounded-[26px] bg-gradient-to-b from-white/15 via-white/[0.07] to-white/[0.03] shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
              }`}
            >
              <div
                className={
                  ed
                    ? "overflow-hidden rounded-[8px] bg-white"
                    : "rounded-[25px] bg-[#0a0f0d]/90 backdrop-blur-2xl overflow-hidden"
                }
              >
                {!ed && (
                  <div
                    aria-hidden
                    className="h-px bg-gradient-to-r from-transparent via-green-400/60 to-transparent"
                  />
                )}
                <div className="flex flex-col gap-1 p-4 sm:p-5">
                  {user && (
                    <Motion.div
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 }}
                      className={`mb-2 flex items-center gap-3 p-3 ${
                        ed
                          ? "rounded-[6px] border border-ed-rule bg-ed-parchment"
                          : "rounded-2xl bg-white/[0.04] border border-white/10"
                      }`}
                    >
                      <span
                        className={
                          ed
                            ? "rounded-full"
                            : "rounded-full bg-gradient-to-br from-green-400/60 via-white/10 to-emerald-600/40 p-[2px]"
                        }
                      >
                        {user?.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt=""
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-white ${
                              ed
                                ? "bg-ed-ink"
                                : "bg-gradient-to-br from-green-500 to-emerald-600"
                            }`}
                          >
                            {avatarLetter}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-bold ${
                            ed ? "text-ed-ink" : "text-white"
                          }`}
                        >
                          {user?.name}
                        </p>
                        <p
                          className={`text-[11px] capitalize tracking-wider ${
                            ed ? "text-ed-wine" : "text-green-400"
                          }`}
                        >
                          {user?.role}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          navigate(notifPath);
                          setIsOpen(false);
                        }}
                        className={`relative p-2.5 ${
                          ed
                            ? "rounded-[6px] border border-ed-rule bg-white text-ed-ink-soft"
                            : "rounded-xl bg-white/5 border border-white/10 text-gray-300"
                        }`}
                        aria-label="Notifications"
                      >
                        <Bell size={17} />
                        {unreadCount > 0 && (
                          <span
                            className={
                              ed
                                ? "absolute -top-1 -right-1 min-w-4 h-4 px-0.5 rounded-full bg-ed-wine text-white text-[10px] font-bold flex items-center justify-center"
                                : "absolute -top-1 -right-1 min-w-4 h-4 px-0.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[10px] font-bold flex items-center justify-center"
                            }
                          >
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </span>
                        )}
                      </button>
                    </Motion.div>
                  )}

                  {menuItems.map((item, i) => (
                    <Motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + i * 0.045, duration: 0.3 }}
                    >
                      <NavLink
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className={({ isActive }) =>
                          `group flex items-center gap-3 px-3.5 py-3 transition-colors duration-200 ${
                            ed
                              ? `rounded-[6px] ${
                                  isActive
                                    ? "bg-ed-parchment"
                                    : "hover:bg-ed-parchment/60"
                                }`
                              : `rounded-2xl ${
                                  isActive
                                    ? "bg-green-500/10 border border-green-500/25"
                                    : "border border-transparent hover:bg-white/5"
                                }`
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              className={`w-1 self-stretch rounded-full transition-all ${
                                ed
                                  ? isActive
                                    ? "bg-ed-wine"
                                    : "bg-ed-rule group-hover:bg-ed-ink-soft/40"
                                  : isActive
                                    ? "bg-gradient-to-b from-green-400 to-emerald-600 shadow-[0_0_10px_rgba(34,197,94,0.8)]"
                                    : "bg-white/10 group-hover:bg-white/20"
                              }`}
                              aria-hidden
                            />
                            <span
                              className={`font-editorial-body text-[16px] tracking-tight ${
                                ed
                                  ? isActive
                                    ? "text-ed-wine font-bold"
                                    : "text-ed-ink font-medium"
                                  : isActive
                                    ? "text-green-400 font-bold"
                                    : "text-gray-200 font-medium"
                              }`}
                            >
                              {item.label}
                            </span>
                            <ArrowRight
                              size={15}
                              className={`ml-auto transition-all ${
                                ed
                                  ? isActive
                                    ? "translate-x-0 text-ed-wine opacity-100"
                                    : "-translate-x-1 text-ed-ink-soft/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                                  : isActive
                                    ? "text-green-400 translate-x-0 opacity-100"
                                    : "-translate-x-1 text-gray-600 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                              }`}
                            />
                          </>
                        )}
                      </NavLink>
                    </Motion.div>
                  ))}

                  <Motion.div
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.08 + menuItems.length * 0.045,
                      duration: 0.3,
                    }}
                  >
                    <button
                      onClick={() => setMobileTransportOpen((v) => !v)}
                      className={`flex w-full items-center justify-between px-3.5 py-3 transition-colors duration-200 ${
                        ed
                          ? `rounded-[6px] ${
                              mobileTransportOpen
                                ? "bg-ed-parchment text-ed-ink"
                                : "text-ed-ink hover:bg-ed-parchment/60"
                            }`
                          : `rounded-2xl border transition-all ${
                              mobileTransportOpen
                                ? "bg-green-500/10 border-green-500/25 text-green-300"
                                : "border-transparent text-gray-200 hover:bg-white/5"
                            }`
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-1 self-stretch rounded-full ${
                            ed ? "bg-ed-rule" : "bg-white/10"
                          }`}
                          aria-hidden
                        />
                        <span className="font-editorial-body text-[16px] font-medium tracking-tight">
                          Transport
                        </span>
                      </span>
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          mobileTransportOpen
                            ? ed
                              ? "rotate-180 text-ed-wine"
                              : "rotate-180 text-green-400"
                            : ed
                              ? "text-ed-ink-soft/50"
                              : "text-gray-500"
                        }`}
                      />
                    </button>
                  </Motion.div>
                  <AnimatePresence>
                    {mobileTransportOpen && (
                      <Motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className={`ml-2 space-y-1 overflow-hidden border-l pl-4 ${
                          ed ? "border-ed-rule" : "border-white/10"
                        }`}
                      >
                        {transportItems.map((t) => (
                          <button
                            key={t.path}
                            onClick={() => {
                              setIsOpen(false);
                              setMobileTransportOpen(false);
                              navigate(t.path);
                            }}
                            className="flex w-full items-center gap-3 py-2.5 text-left"
                          >
                            <span
                              className={`flex h-8 w-8 items-center justify-center ${
                                ed
                                  ? "rounded-[6px] border border-ed-rule bg-ed-parchment"
                                  : "rounded-lg border border-green-500/20 bg-green-500/10"
                              }`}
                            >
                              <t.icon
                                size={14}
                                className={
                                  ed ? "text-ed-navy" : "text-green-400"
                                }
                              />
                            </span>
                            <span
                              className={`text-sm ${
                                ed ? "text-ed-ink-soft" : "text-gray-300"
                              }`}
                            >
                              {t.label}
                            </span>
                          </button>
                        ))}
                      </Motion.div>
                    )}
                  </AnimatePresence>

                  <Motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32, duration: 0.3 }}
                    className={`mt-3 space-y-2.5 border-t pt-4 ${
                      ed ? "border-ed-rule" : "border-white/10"
                    }`}
                  >
                    <button
                      onClick={() => {
                        navigate("/booking");
                        setIsOpen(false);
                      }}
                      className={`flex w-full items-center justify-center gap-2 py-3.5 font-bold transition-colors duration-200 ${
                        ed
                          ? "rounded-[6px] bg-ed-ink text-white hover:bg-ed-wine"
                          : "rounded-2xl bg-green-500 text-black hover:bg-green-400 hover:shadow-[0_0_30px_rgba(74,222,128,0.4)] transition-all"
                      }`}
                    >
                      Book a Ride <ArrowRight size={18} />
                    </button>

                    {user ? (
                      <>
                        <button
                          onClick={() => {
                            navigate(profilePath);
                            setIsOpen(false);
                          }}
                          className={`flex w-full items-center justify-center gap-2 py-3 font-semibold transition-colors duration-200 ${
                            ed
                              ? "rounded-[6px] border border-ed-ink-soft text-ed-ink hover:bg-ed-parchment"
                              : "rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                          }`}
                        >
                          <User size={18} /> My Profile
                        </button>
                        <button
                          onClick={() => {
                            navigate(dashboardPath);
                            setIsOpen(false);
                          }}
                          className={`flex w-full items-center justify-center gap-2 py-3 font-semibold transition-colors duration-200 ${
                            ed
                              ? "rounded-[6px] border border-ed-ink-soft text-ed-ink hover:bg-ed-parchment"
                              : "rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                          }`}
                        >
                          <LayoutDashboard size={18} /> Dashboard
                        </button>
                        {user.role === "customer" && (
                          <button
                            onClick={() => {
                              navigate("/driver/continue");
                              setIsOpen(false);
                            }}
                            className={`w-full py-3 font-semibold transition-colors duration-200 ${
                              ed
                                ? "rounded-[6px] border border-ed-ink-soft text-ed-ink hover:bg-ed-parchment"
                                : "rounded-2xl border border-green-500/50 text-green-400 hover:bg-green-500/10 transition-all"
                            }`}
                          >
                            Drive With Us
                          </button>
                        )}
                        <button
                          onClick={handleLogout}
                          className={`flex w-full items-center justify-center gap-2 py-3 font-semibold transition-colors duration-200 ${
                            ed
                              ? "rounded-[6px] border border-ed-wine/40 text-ed-wine hover:bg-ed-wine/10"
                              : "rounded-2xl border border-red-500/25 text-red-400 hover:bg-red-500/10 transition-all"
                          }`}
                        >
                          <LogOut size={18} /> Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            navigate("/driver/continue");
                            setIsOpen(false);
                          }}
                          className={`w-full py-3 font-semibold transition-colors duration-200 ${
                            ed
                              ? "rounded-[6px] border border-ed-ink-soft text-ed-ink hover:bg-ed-parchment"
                              : "rounded-2xl border border-green-500/50 text-green-400 hover:bg-green-500/10 transition-all"
                          }`}
                        >
                          Drive With Us
                        </button>
                        <button
                          onClick={() => {
                            navigate("/signup");
                            setIsOpen(false);
                          }}
                          className={`w-full py-3 font-semibold transition-colors duration-200 ${
                            ed
                              ? "rounded-[6px] bg-ed-wine text-white hover:bg-ed-ink"
                              : "rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-[0_0_25px_rgba(34,197,94,0.4)] transition-all"
                          }`}
                        >
                          Sign Up
                        </button>
                      </>
                    )}
                  </Motion.div>
                </div>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </Motion.nav>
  );
};

export default Navbar;
