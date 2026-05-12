// src/components/Navbar.jsx
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Menu, X, Sparkles, LogOut, Home, Briefcase, Info,
  Bell, User, Settings, ChevronDown, Search, FileText, Bot,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import NotificationPanel from "@/components/NotificationPanel";

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  type: "text",
  content:
    "👋 Hi! I'm TalentMatch AI. I can answer FAQ questions, match jobs to your skills, or analyse your CV.\n\nTry: *\"I know React and Python, what jobs fit me?\"* or upload your CV below.",
};

// ── Main Navbar ────────────────────────────────────────────────────────────────
const Navbar = () => {
  const [isScrolled, setIsScrolled]               = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen]   = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery]             = useState("");
  const dropdownRef = useRef(null);
  const location    = useLocation();
  const navigate    = useNavigate();
  const { user, logout } = useAuth();

  const isDashboardPage =
    location.pathname.includes("/candidate") ||
    location.pathname.includes("/company") ||
    location.pathname.includes("/profile") ||
    location.pathname.includes("/settings");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { to: "/", label: "Home", icon: Home },
    { to: "/jobs", label: "Jobs", icon: Briefcase },
    { to: "/cv-generator", label: "Create CV", icon: FileText },
    { to: "/ai-assistant", label: "AI Assistant", icon: Bot },
    { to: "/about", label: "About", icon: Info },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setIsUserDropdownOpen(false);
  };

  const getUserInitial = () => {
    if (!user) return "U";
    return user.name
      ? user.name.charAt(0).toUpperCase()
      : user.email?.charAt(0).toUpperCase() || "U";
  };

  const getUserName = () => {
    if (!user) return "";
    return user.name || user.email?.split("@")[0] || "User";
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
      setIsMobileMenuOpen(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  const getNavbarBackground = () => {
    if (isDashboardPage) return "bg-white border-b border-border shadow-sm";
    if (isScrolled)       return "glass border-b border-border shadow-sm";
    return "bg-transparent";
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${getNavbarBackground()}`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-xl bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hidden sm:inline-block">
                TalentMatch
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(link.to)
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>

            {/* Desktop Right Section */}
            <div className="hidden md:flex items-center gap-3">
              {/* Search */}
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-1.5 h-9 w-64 rounded-lg bg-muted/30 border-border focus:bg-background transition-all text-sm"
                />
              </form>

              {!user ? (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">Log in</Link>
                  </Button>
                  <Button className="bg-gradient-primary hover:shadow-glow transition-all" asChild>
                    <Link to="/register">Sign up</Link>
                  </Button>
                </>
              ) : (
                <>
                  <NotificationPanel />

                  {/* User Dropdown */}
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted transition-all duration-200 group"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-white font-medium text-sm">
                        {getUserInitial()}
                      </div>
                      <div className="hidden lg:block text-left">
                        <p className="text-sm font-medium text-foreground">{getUserName()}</p>
                        <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                          isUserDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isUserDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-card rounded-xl shadow-elevated border border-border py-1 z-50 animate-fade-in">
                        <div className="px-4 py-3 border-b border-border">
                          <p className="text-sm font-medium text-foreground">{getUserName()}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                        <Link
                          to="/profile"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                        >
                          <User className="w-4 h-4" />Profile
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                        >
                          <Settings className="w-4 h-4" />Settings
                        </Link>
                        <Link
                          to="/cv-generator"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                        >
                          <FileText className="w-4 h-4" />Create CV
                        </Link>
                        <div className="border-t border-border my-1" />
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 w-full transition-colors"
                        >
                          <LogOut className="w-4 h-4" />Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border animate-slide-up">
              <div className="flex flex-col gap-2">
                <form onSubmit={handleSearch} className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search jobs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-full rounded-lg bg-muted/30 border-border"
                  />
                </form>

                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive(link.to)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                ))}

                <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-border">
                  {!user ? (
                    <>
                      <Button variant="ghost" asChild className="w-full justify-start">
                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>Log in</Link>
                      </Button>
                      <Button className="bg-gradient-primary w-full" asChild>
                        <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>Sign up</Link>
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 px-3 py-2 bg-muted/30 rounded-lg">
                        <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-medium">
                          {getUserInitial()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{getUserName()}</p>
                          <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                        </div>
                      </div>
                      <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-muted">
                        <User className="w-4 h-4" />Profile
                      </Link>
                      <Link to="/settings" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-muted">
                        <Settings className="w-4 h-4" />Settings
                      </Link>
                      <Link to="/cv-generator" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-muted">
                        <FileText className="w-4 h-4" />Create CV
                      </Link>
                      <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-destructive hover:bg-destructive/10 w-full">
                        <LogOut className="w-4 h-4" />Logout
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

    </>
  );
};

export default Navbar;