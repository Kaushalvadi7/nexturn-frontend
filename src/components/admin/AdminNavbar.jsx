import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logoutAdmin } from "../../lib/api";

const AdminNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      name: "Home Page",
      path: "/admin/home",
      children: [
        { name: "Hero-section", path: "/admin/home" },
        {
          name: "Manufacturing-Capabilities",
          path: "/admin/manufacturing-capabilities",
        },
        { name: "Material-Specialization", path: "/admin/materials" },
        { name: "Client-Review", path: "/admin/client-review" },
        { name: "Regions", path: "/admin/regions" },
      ],
    },
    {
      name: "About Us",
      path: "/admin/aboutus",
      children: [
        { name: "Export-Journey", path: "/admin/aboutus" },
        { name: "Manufacturing-Infrastructure", path: "/admin/infrastructure" },
        { name: "Expertise-Leadership", path: "/admin/expertise-leadership" },
        { name: "Manufacturing-Facalities", path: "/admin/manufacturing-facalities" },
        { name: "Client-Success-Stories", path: "/admin/success-stories" },
      ],
    },
    {
      name: "Category & Product",
      path: "/admin/category",
      children: [
        { name: "Category", path: "/admin/category" },
        { name: "Product", path: "/admin/product" },
      ],
    },
    { name: "Contact Info", path: "/admin/contact-info" },
    { name: "Quality Inspection", path: "/admin/inspection-equipment" },
    { name: "Inquiry", path: "/admin/inquiry" },
    { name: "Profile Downloads", path: "/admin/profile-downloads" },
    // { name: "Review", path: "/admin/review" },
  ];

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openMobileSubmenu, setOpenMobileSubmenu] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutAdmin();
    } catch {
      // Redirect to login regardless of API response.
    } finally {
      setIsLoggingOut(false);
      navigate("/admin/login", { replace: true });
    }
  };

  const isGroupActive = (item) =>
    location.pathname === item.path ||
    (item.children && item.children.some((c) => location.pathname === c.path));

  const NavList = ({ onNavigate }) => (
    <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
      {navItems.map((item) => {
        const active = isGroupActive(item);
        const expanded = item.children && (openMobileSubmenu === item.name || (openMobileSubmenu === null && active));
        return (
          <div key={item.name}>
            <div
              className={`group flex items-center rounded-xl transition-all ${
                active ? "bg-white/10 text-white ring-1 ring-white/10" : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Link to={item.path} onClick={onNavigate} className="flex-1 flex items-center gap-3 px-3.5 py-3 min-h-11">
                <span className={`h-5 w-1 rounded-full transition-all ${active ? "bg-accent" : "bg-transparent group-hover:bg-white/30"}`} />
                <span className="text-[13px] font-semibold tracking-wide">{item.name}</span>
              </Link>
              {item.children && (
                <button
                  type="button"
                  onClick={() => setOpenMobileSubmenu(expanded ? "" : item.name)}
                  aria-label={`${expanded ? "Collapse" : "Expand"} ${item.name}`}
                  aria-expanded={!!expanded}
                  className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                >
                  <span className={`material-symbols-outlined text-lg transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}>expand_more</span>
                </button>
              )}
            </div>
            {item.children && expanded && (
              <div className="mt-1 ml-5 pl-3 border-l border-white/10 space-y-0.5 animate-fade-in">
                {item.children.map((child) => {
                  const childActive = location.pathname === child.path;
                  return (
                    <Link
                      key={child.name}
                      to={child.path}
                      onClick={onNavigate}
                      className={`flex items-center justify-between rounded-lg px-3 py-2.5 min-h-10 text-[12.5px] font-medium transition-all ${
                        childActive ? "bg-accent text-white shadow-lg shadow-accent/30" : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {child.name}
                      {childActive && <span className="material-symbols-outlined text-base">chevron_right</span>}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  const Brand = () => (
    <Link to="/admin/aboutus" className="flex items-center gap-3 cursor-pointer">
      <div className="home-hero-bg-premium w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border border-white/10 shadow-lg">
        <img src="/images/Screenshot_2026-03-18_182531-removebg-preview.webp" alt="Nexturn Logo" className="h-8 w-auto object-contain transform scale-[1.5]" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-xl font-extrabold uppercase text-white tracking-wide" style={{ fontFamily: "'Syne', sans-serif" }}>NEXTURN</span>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.16em] mt-1">Admin Console</span>
      </div>
    </Link>
  );

  const SidebarFooter = ({ onNavigate }) => (
    <div className="p-3 border-t border-white/10 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer">
          <span className="material-symbols-outlined text-base">notifications</span>
          Alerts
        </button>
        <button type="button" className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer">
          <span className="material-symbols-outlined text-base">account_circle</span>
          Profile
        </button>
      </div>
      <button
        type="button"
        onClick={() => { onNavigate?.(); handleLogout(); }}
        disabled={isLoggingOut}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white text-primary text-xs font-bold hover:bg-slate-100 transition-all disabled:opacity-60 cursor-pointer"
      >
        <span className="material-symbols-outlined text-base">logout</span>
        {isLoggingOut ? "Signing out..." : "Sign Out"}
      </button>
    </div>
  );

  const sidebarSurface = "bg-[linear-gradient(180deg,#0a1630_0%,#0d1b3e_60%,#070e24_100%)]";

  return (
    <>
      {/* Desktop sidebar */}
      <aside aria-label="Admin sidebar" className={`hidden lg:flex fixed inset-y-0 left-0 z-[110] w-72 flex-col ${sidebarSurface} border-r border-white/5`}>
        <div className="px-5 py-5 border-b border-white/10">{Brand()}</div>
        {NavList({})}
        {SidebarFooter({})}
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="lg:hidden sticky top-0 z-[110] flex items-center justify-between h-16 px-4 bg-primary border-b border-white/10 shadow-lg">
        {Brand()}
        <button
          type="button"
          onClick={() => { const next = !isMenuOpen; setIsMenuOpen(next); if (!next) setOpenMobileSubmenu(null); }}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          className="inline-flex items-center justify-center w-11 h-11 text-white hover:bg-white/10 rounded-xl cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl">{isMenuOpen ? "close" : "menu"}</span>
        </button>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[115] transition-opacity duration-300 lg:hidden ${isMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none invisible"}`}
        onClick={() => setIsMenuOpen(false)}
      />
      <aside
        aria-label="Admin menu"
        className={`fixed inset-y-0 left-0 z-[120] w-[min(20rem,88vw)] flex flex-col ${sidebarSurface} shadow-2xl transition-transform duration-300 lg:hidden ${isMenuOpen ? "translate-x-0" : "-translate-x-full invisible"}`}
      >
        <div className="px-5 py-4 border-b border-white/10">{Brand()}</div>
        {NavList({ onNavigate: () => setIsMenuOpen(false) })}
        {SidebarFooter({ onNavigate: () => setIsMenuOpen(false) })}
      </aside>
    </>
  );
};

export default AdminNavbar;
