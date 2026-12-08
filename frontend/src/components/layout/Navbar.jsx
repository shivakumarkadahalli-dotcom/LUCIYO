import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  Tv,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar({ onToggleSidebar }) {
  const { user, isAuthenticated, logout, serverOffline, recheckServer } = useAuth();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate("/search");
    } else {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
    setMobileSearchOpen(false);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#292934] bg-[#0B0B0F]/95 backdrop-blur-md">
      {serverOffline && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              Unable to reach LUCIYO backend server. Ensure the Express server is running on port 8000.
            </span>
          </div>
          <button
            type="button"
            onClick={recheckServer}
            className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-100 hover:bg-amber-500/30 cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Hamburger + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            className="rounded-xl p-2 text-[#A1A1AA] transition hover:bg-[#191923] hover:text-white cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 focus:outline-none">
            <img src="/logo.svg" alt="LUCIYO logo" className="h-8 w-8 rounded-lg" />
            <span className="text-lg font-bold tracking-wider text-white">
              LUCIYO
            </span>
          </Link>
        </div>

        {/* Center: Desktop Search */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-xl flex-1 items-center md:flex"
          role="search"
        >
          <div className="relative flex w-full items-center">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos on LUCIYO..."
              aria-label="Search videos"
              className="w-full rounded-l-full border border-[#292934] bg-[#14141B] py-2 pl-4 pr-10 text-sm text-white placeholder-[#A1A1AA] transition focus:border-[#8B5CF6] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 rounded-full p-1 text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            aria-label="Search"
            className="flex items-center justify-center rounded-r-full border border-l-0 border-[#292934] bg-[#191923] px-5 py-2 text-[#A1A1AA] transition hover:bg-[#292934] hover:text-white cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>

        {/* Right: Actions & User */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Toggle search bar"
            className="rounded-xl p-2 text-[#A1A1AA] transition hover:bg-[#191923] hover:text-white md:hidden cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-full border border-[#292934] bg-[#191923] px-3.5 py-2 text-sm font-medium text-white transition hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/15"
              >
                <Upload className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
                <span className="hidden sm:inline">Upload</span>
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label="Open account menu"
                  className="flex items-center gap-2 rounded-full border border-[#292934] p-0.5 transition hover:border-[#8B5CF6] cursor-pointer"
                >
                  <img
                    src={user?.avatar}
                    alt={user?.fullName || user?.username}
                    className="h-8 w-8 rounded-full object-cover bg-[#191923]"
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#292934] bg-[#14141B] py-2 shadow-2xl"
                  >
                    <div className="border-b border-[#292934] px-4 py-3">
                      <p className="truncate text-sm font-semibold text-white">
                        {user?.fullName}
                      </p>
                      <p className="truncate text-xs text-[#A1A1AA]">
                        @{user?.username}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        role="menuitem"
                        to={`/channel/${user?.username}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#A1A1AA] transition hover:bg-[#191923] hover:text-white"
                      >
                        <Tv className="h-4 w-4" aria-hidden="true" />
                        Your Channel
                      </Link>
                      <Link
                        role="menuitem"
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#A1A1AA] transition hover:bg-[#191923] hover:text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        Creator Studio
                      </Link>
                      <Link
                        role="menuitem"
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#A1A1AA] transition hover:bg-[#191923] hover:text-white"
                      >
                        <Settings className="h-4 w-4" aria-hidden="true" />
                        Account Settings
                      </Link>
                    </div>

                    <div className="border-t border-[#292934] pt-1">
                      <button
                        role="menuitem"
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-400 transition hover:bg-red-500/10 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-[#292934] px-4 py-1.5 text-sm font-medium text-white transition hover:border-[#8B5CF6]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="hidden rounded-full bg-[#8B5CF6] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] sm:inline-flex"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 border-t border-[#292934] bg-[#0B0B0F] px-4 py-2.5 md:hidden"
          role="search"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search videos..."
            aria-label="Search videos"
            autoFocus
            className="flex-1 rounded-full border border-[#292934] bg-[#14141B] px-4 py-2 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer"
          >
            Search
          </button>
        </form>
      )}
    </header>
  );
}
