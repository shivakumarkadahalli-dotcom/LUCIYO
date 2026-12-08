import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MobileSidebar from "./MobileSidebar";
import Footer from "./Footer";

export default function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0F] text-white">
      <Navbar onToggleSidebar={handleToggleSidebar} />
      <div className="flex flex-1">
        <Sidebar collapsed={sidebarCollapsed} />
        <MobileSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
