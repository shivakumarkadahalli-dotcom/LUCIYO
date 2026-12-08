import { NavLink } from "react-router-dom";
import {
  History,
  Home,
  LayoutDashboard,
  ListVideo,
  MessageSquareText,
  ThumbsUp,
  Upload,
  Users,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home, authRequired: false },
  { to: "/subscriptions", label: "Subscriptions", icon: Users, authRequired: true },
  { to: "/history", label: "History", icon: History, authRequired: true },
  { to: "/liked-videos", label: "Liked Videos", icon: ThumbsUp, authRequired: true },
  { to: "/playlists", label: "Playlists", icon: ListVideo, authRequired: true },
  { to: "/community", label: "Community", icon: MessageSquareText, authRequired: true },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, authRequired: true },
  { to: "/upload", label: "Upload", icon: Upload, authRequired: true },
];

export default function Sidebar({ collapsed }) {
  const { isAuthenticated } = useAuth();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.authRequired || isAuthenticated
  );

  return (
    <aside
      aria-label="Primary navigation"
      className={`hidden shrink-0 border-r border-[#292934] bg-[#0B0B0F] transition-all duration-200 lg:block ${
        collapsed ? "w-20" : "w-60"
      }`}
    >
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-between overflow-y-auto px-3 py-4">
        <nav className="space-y-1">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#8B5CF6]/15 text-[#8B5CF6]"
                    : "text-[#A1A1AA] hover:bg-[#191923] hover:text-white"
                } ${collapsed ? "justify-center" : ""}`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {!isAuthenticated && !collapsed && (
          <div className="rounded-2xl border border-[#292934] bg-[#14141B] p-4 text-xs text-[#A1A1AA]">
            <p className="font-medium text-white">Join LUCIYO</p>
            <p className="mt-1">
              Sign in to watch videos, subscribe to creators, and manage playlists.
            </p>
            <NavLink
              to="/login"
              className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-[#8B5CF6] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
            >
              Sign In
            </NavLink>
          </div>
        )}
      </div>
    </aside>
  );
}
