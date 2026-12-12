import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

/* ===========================================================
   Shared dashboard sidebar nav (Admin / Driver / Customer).
   Compact sizing, premium hover tooltips on collapsed icons,
   collapsible dropdown groups with a flyout submenu when the
   sidebar is collapsed, and live count badges from real data.

   items: [{
     path?, label, icon?, end?, countKey?,
     children?: [{ path, label, countKey? }],
   }]
   badgeCounts: { [countKey]: number } — resolved live by each layout.
========================================================== */

const tipCls =
  "pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-[6px] border border-ed-rule bg-ed-canvas px-2.5 py-1.5 text-xs font-medium text-ed-ink opacity-0 shadow-[0_12px_32px_rgba(26,26,26,0.14)] transition-opacity group-hover:opacity-100 group-hover:block";

export const NavCountBadge = ({ count, collapsed }) => {
  const n = Number(count || 0);
  if (!n) return null;
  if (collapsed) {
    return (
      <span
        aria-label={`${n} new`}
        className="hidden lg:block absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"
      />
    );
  }
  return (
    <span className="ml-auto min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold tabular-nums shrink-0">
      {n > 99 ? "99+" : n}
    </span>
  );
};

const rowCls = ({ isActive }, compact) =>
  `group relative flex items-center rounded-[6px] font-medium transition-all duration-200 gap-2.5 px-3 py-2 text-[13px] ${
    compact ? "lg:mx-auto lg:h-10 lg:w-10 lg:justify-center lg:gap-0 lg:px-0 lg:py-0" : ""
  } ${
    isActive
      ? "border border-ed-wine/25 bg-ed-wine/[0.07] text-ed-wine before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-ed-wine"
      : "border border-transparent text-ed-ink-soft hover:border-ed-rule hover:bg-ed-parchment hover:text-ed-ink"
  }`;

// Best-match wins globally: an exact path anywhere beats every prefix.
// Without this, "/admin/instant-bookings/requests" would ALSO highlight
// the "/admin/instant-bookings" child of the *other* dropdown (prefix
// match). Detail pages like "/admin/bookings/:id" (no exact entry
// anywhere) still highlight their parent entry via the prefix fallback.
const activeChildPath = (pathname, kids, allowPrefix) => {
  const exact = kids.find((c) => pathname === c.path);
  if (exact) return exact.path;
  if (!allowPrefix) return null;
  return kids.find((c) => pathname.startsWith(`${c.path}/`))?.path || null;
};

const NavItem = ({ item, compact, badgeCounts, onNavigate }) => (
  <Motion.div whileHover={{ x: compact ? 0 : 2 }} whileTap={{ scale: 0.99 }}>
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onNavigate}
      aria-label={item.label}
      className={(state) => rowCls(state, compact)}
    >
      <item.icon
        size={18}
        className="shrink-0 transition-transform duration-200 group-hover:scale-110"
      />
      <span className={`truncate ${compact ? "lg:hidden" : ""}`}>{item.label}</span>
      {item.countKey && (
        <NavCountBadge count={badgeCounts[item.countKey]} collapsed={compact} />
      )}
      {compact && <span className={tipCls}>{item.label}</span>}
    </NavLink>
  </Motion.div>
);

const NavDropdown = ({ item, compact, badgeCounts, onNavigate, allowPrefix }) => {
  const location = useLocation();
  const kids = item.children || [];
  const activePath = activeChildPath(location.pathname, kids, allowPrefix);
  const active = activePath !== null;
  const isActiveChild = (c) => c.path === activePath;
  const childTotal = kids.reduce(
    (s, c) => s + Number(badgeCounts[c.countKey] || 0),
    0
  );
  const [open, setOpen] = useState(active);
  const rootRef = useRef(null);

  useEffect(() => {
    if (active && !compact) setOpen(true);
  }, [active, compact]);

  // Close the flyout on route change, outside tap/click, or Escape —
  // hover (group-hover) reopens it for mouse users.
  useEffect(() => {
    if (!compact) return;
    setOpen(false);
  }, [location.pathname, compact]);

  useEffect(() => {
    if (!compact || !open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [compact, open]);

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  if (compact) {
    return (
      <div className="relative group" ref={rootRef}>
        <Motion.div whileTap={{ scale: 0.96 }}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={`${item.label} submenu`}
            className={`w-full ${rowCls({ isActive: active }, true)}`}
          >
            <item.icon
              size={18}
              className="shrink-0 transition-transform duration-200 group-hover:scale-110"
            />
            <span className={tipCls}>{item.label}</span>
            {childTotal > 0 && (
              <span
                aria-label={`${childTotal} new`}
                className="hidden lg:block absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"
              />
            )}
          </button>
        </Motion.div>
        {/* Flyout submenu: hover (mouse) or tap (touch, via open state). */}
        <div
          className={`absolute left-full top-0 z-50  w-56 rounded-[8px] border border-ed-rule bg-ed-canvas p-1.5 shadow-[0_16px_40px_rgba(26,26,26,0.16)] ${
            open ? "block" : "hidden"
          } group-hover:block`}
        >
          <p className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ed-ink-soft/60">
            {item.label}
          </p>
          {kids.map((c) => (
            <NavLink
              key={c.path}
              to={c.path}
              onClick={close}
              className={() =>
                `relative flex items-center gap-2 rounded-[6px] px-3 py-2 text-[13px] font-medium transition-all ${
                  isActiveChild(c)
                    ? "bg-ed-wine/[0.07] text-ed-wine border border-ed-wine/25"
                    : "border border-transparent text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink"
                }`
              }
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />
              <span className="truncate flex-1">{c.label}</span>
              {c.countKey && <NavCountBadge count={badgeCounts[c.countKey]} />}
            </NavLink>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <Motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.99 }}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`w-full ${rowCls({ isActive: active }, false)}`}
        >
          <item.icon
            size={18}
            className="shrink-0 transition-transform duration-200 group-hover:scale-110"
          />
          <span className="truncate flex-1 text-left">{item.label}</span>
          {childTotal > 0 && !open && (
            <NavCountBadge count={childTotal} />
          )}
          <ChevronDown
            size={15}
            className={`shrink-0 text-ed-ink-soft/60 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </Motion.div>
      {open && (
        <div className="mt-1 ml-5 space-y-0.5 border-l border-ed-rule pl-2">
          {kids.map((c) => (
            <Motion.div key={c.path} whileHover={{ x: 2 }} whileTap={{ scale: 0.99 }}>
              <NavLink
                to={c.path}
                onClick={onNavigate}
                className={() =>
                  `relative flex items-center gap-2 rounded-[6px] px-3 py-2 text-[13px] font-medium transition-all ${
                    isActiveChild(c)
                      ? "bg-ed-wine/[0.07] text-ed-wine border border-ed-wine/25"
                      : "border border-transparent text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink"
                  }`
                }
              >
                <span className="truncate flex-1">{c.label}</span>
                {c.countKey && <NavCountBadge count={badgeCounts[c.countKey]} />}
              </NavLink>
            </Motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

const SidebarNav = ({ items, expanded, badgeCounts = {}, onNavigate }) => {
  const compact = !expanded;
  const { pathname } = useLocation();
  // If ANY child path matches exactly, no group may claim via prefix.
  const allChildPaths = items.flatMap((it) => (it.children || []).map((c) => c.path));
  const allowPrefix = !allChildPaths.includes(pathname);
  return (
    <nav
      className={`flex-1 space-y-1 min-w-0 ${
        compact ? "overflow-visible p-2" : "overflow-y-auto p-2.5"
      }`}
    >
      {items.map((item, i) =>
        item.children ? (
          <NavDropdown
            key={item.label || i}
            item={item}
            compact={compact}
            badgeCounts={badgeCounts}
            onNavigate={onNavigate}
            allowPrefix={allowPrefix}
          />
        ) : (
          <NavItem
            key={item.path || item.label || i}
            item={item}
            compact={compact}
            badgeCounts={badgeCounts}
            onNavigate={onNavigate}
          />
        )
      )}
    </nav>
  );
};

export default SidebarNav;
