import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { NAV_ITEMS } from "./Sidebar";

export default function MobileSidebar({ isOpen, onClose }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.authRequired || isAuthenticated
  );

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Mobile navigation"
        className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-[#292934] bg-[#0B0B0F] shadow-2xl"
      >
        <div className="flex h-16 items-center justify-between border-b border-[#292934] px-4">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <img src="/logo.svg" alt="LUCIYO logo" className="h-8 w-8 rounded-lg" />
            <span className="text-lg font-bold tracking-wider text-white">
              LUCIYO
            </span>
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-[#A1A1AA] hover:bg-[#191923] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#8B5CF6]/15 text-[#8B5CF6]"
                    : "text-[#A1A1AA] hover:bg-[#191923] hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </div>
  );
}
