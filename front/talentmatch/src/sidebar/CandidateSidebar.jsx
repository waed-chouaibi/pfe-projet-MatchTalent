// src/sidebar/CandidateSidebar.jsx - COMPLETE CORRECTED VERSION (uses AuthContext)
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  User, 
  Settings, 
  Building2,
  MapPin,
  Star,
  Heart,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Award,
  ChevronDown,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/context/AuthContext";

const CandidateSidebar = ({ isCollapsed, onToggleCollapse, isMobile, onMobileClose }) => {
  const location = useLocation();
  const { user, logout } = useAuth(); // ✅ Use AuthContext instead of localStorage
  const [openSubmenus, setOpenSubmenus] = useState({});
  const [unreadMessages, setUnreadMessages] = useState(3);

  // ✅ Remove useEffect that reads localStorage - useAuth handles it

  // Auto-open submenu if a sub-item is active
  useEffect(() => {
    const currentPath = location.pathname;
    if (currentPath === "/jobs-by-city" || currentPath === "/companies") {
      setOpenSubmenus(prev => ({ ...prev, Jobs: true }));
    }
  }, [location.pathname]);

  const toggleSubmenu = (menuName) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [menuName]: !prev[menuName]
    }));
  };

  const mainMenuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/candidate/dashboard", badge: null },
    { 
      icon: Briefcase, 
      label: "Jobs", 
      href: null, 
      badge: null,
      submenu: true,
      submenuItems: [
        { icon: MapPin, label: "Jobs by Location", href: "/jobs-by-city", badge: null },
        { icon: Building2, label: "Companies", href: "/companies", badge: null },
      ]
    },
  ];

  const applicationMenuItems = [
    { icon: FileText, label: "My Applications", href: "/candidate/applications", badge: "3" },
    { icon: Heart, label: "Saved Jobs", href: "/candidate/saved-jobs", badge: "12" },
  ];

  const insightsMenuItems = [
    { icon: Clock, label: "Recently Viewed", href: "/candidate/recent", badge: null },
    { icon: Award, label: "Recommendations", href: "/candidate/recommendations", badge: "5" },
  ];

  const profileMenuItems = [
    { icon: User, label: "My Profile", href: "/profile", badge: null },
    { icon: Settings, label: "Settings", href: "/settings", badge: null },
  ];

  const isActive = (path) => {
    if (!path) return false;
    if (path === "/candidate/dashboard" && location.pathname === "/candidate/dashboard") return true;
    if (path !== "/candidate/dashboard" && location.pathname.startsWith(path)) return true;
    return false;
  };

  const getInitials = () => {
    if (user?.nom && user?.prenom) {
      return `${user.prenom[0]}${user.nom[0]}`.toUpperCase();
    }
    if (user?.nom) {
      return user.nom.slice(0, 2).toUpperCase();
    }
    return "JD";
  };

  const getDisplayName = () => {
    if (user?.prenom && user?.nom) {
      return `${user.prenom} ${user.nom}`;
    }
    if (user?.nom) {
      return user.nom;
    }
    return "John Doe";
  };

  const handleLogout = () => {
    logout(); // ✅ Use AuthContext logout instead of direct localStorage manipulation
  };

  // ✅ Check role from AuthContext
  const userRole = user?.role?.toLowerCase();
  const isCandidate = userRole === "candidate" || userRole === "candidat";
  
  // Don't render sidebar if not candidate
  if (!isCandidate) return null;

  const NavLink = ({ item, isActive }) => {
    const linkContent = (
      <div
        className={`
          relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200
          ${isActive 
            ? "text-[#48a3e0] font-semibold bg-gradient-to-r from-[#48a3e0]/10 to-[#ff3c00]/10" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
          }
          ${isCollapsed ? "justify-center" : ""}
          group
          cursor-pointer
        `}
      >
        {isActive && !item.submenu && (
          <motion.div
            layoutId="active-indicator"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-gradient-to-b from-[#48a3e0] to-[#ff3c00]"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.2 }}
          />
        )}
        
        <div className={`
          relative transition-all duration-200
          ${isActive ? "scale-110" : "group-hover:scale-105"}
        `}>
          <item.icon className={`w-5 h-5 ${isActive ? "text-[#48a3e0]" : ""}`} />
        </div>
        
        {!isCollapsed && (
          <>
            <span className="flex-1 text-sm">{item.label}</span>
            {item.badge && (
              <Badge className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white text-xs px-1.5 min-w-[20px] flex justify-center">
                {item.badge}
              </Badge>
            )}
            {item.submenu && (
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSubmenus[item.label] ? "rotate-180" : ""}`} />
            )}
          </>
        )}
        
        {isCollapsed && item.badge && (
          <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#ff3c00] animate-pulse" />
        )}
      </div>
    );

    if (isCollapsed) {
      return (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div onClick={() => item.submenu && toggleSubmenu(item.label)}>
                {linkContent}
              </div>
            </TooltipTrigger>
            <TooltipContent side="right" className="ml-2">
              {item.label}
              {item.badge && ` (${item.badge})`}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    if (item.submenu) {
      return (
        <div>
          <div onClick={() => toggleSubmenu(item.label)}>
            {linkContent}
          </div>
          <AnimatePresence>
            {openSubmenus[item.label] && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="ml-9 mt-1 space-y-1 overflow-hidden"
              >
                {item.submenuItems.map((subItem) => (
                  <Link
                    key={subItem.href}
                    to={subItem.href}
                    onClick={onMobileClose}
                    className={`
                      flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 text-sm
                      ${location.pathname === subItem.href 
                        ? "text-[#48a3e0] font-medium bg-gradient-to-r from-[#48a3e0]/5 to-[#ff3c00]/5" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }
                    `}
                  >
                    <subItem.icon className="w-4 h-4" />
                    <span>{subItem.label}</span>
                    {subItem.badge && (
                      <Badge className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white text-xs px-1.5">
                        {subItem.badge}
                      </Badge>
                    )}
                  </Link>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <Link to={item.href} onClick={onMobileClose}>
        {linkContent}
      </Link>
    );
  };

  return (
    <aside
      className="fixed top-16 left-0 bg-card/95 backdrop-blur-xl border-r border-border transition-all duration-300 ease-in-out z-40 flex flex-col"
      style={{ 
        width: isCollapsed ? "5rem" : "18rem",
        height: "calc(100vh - 4rem)"
      }}
    >
      {/* Header / User Section */}
      <div className={`
        px-4 pt-5 pb-4 border-b border-border/50 flex-shrink-0
        ${isCollapsed ? "flex justify-center px-2 pt-4 pb-3" : ""}
      `}>
        <div className={`
          flex items-center gap-3
          ${isCollapsed ? "flex-col" : ""}
        `}>
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] blur-md opacity-50" />
            <Avatar className={`${isCollapsed ? "w-10 h-10" : "w-12 h-12"} ring-2 ring-white/20`}>
              <AvatarFallback className="bg-gradient-to-br from-[#48a3e0] to-[#ff3c00] text-white font-bold text-base">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{getDisplayName()}</p>
              <p className="text-xs text-muted-foreground">Candidate</p>
              <Badge variant="outline" className="mt-1 text-[10px] bg-gradient-to-r from-[#48a3e0]/10 to-[#ff3c00]/10 border-none">
                <Sparkles className="w-2.5 h-2.5 mr-1 text-[#48a3e0]" />
                Premium
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {/* Main Menu */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Main
            </p>
          )}
          {mainMenuItems.map((item) => (
            <NavLink 
              key={item.label} 
              item={item} 
              isActive={item.href ? isActive(item.href) : false} 
            />
          ))}
        </div>

        {/* Messages Section */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Communication
            </p>
          )}
          <Link
            to="/candidate/messages"
            onClick={onMobileClose}
            className={`
              flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200
              ${location.pathname === "/candidate/messages" 
                ? "text-[#48a3e0] font-semibold bg-gradient-to-r from-[#48a3e0]/10 to-[#ff3c00]/10" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }
              ${isCollapsed ? "justify-center" : ""}
              group
            `}
          >
            <MessageSquare className="w-5 h-5" />
            {!isCollapsed && (
              <>
                <span className="flex-1 text-sm">Messages</span>
                {unreadMessages > 0 && (
                  <Badge className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white text-xs px-1.5 min-w-[20px] flex justify-center">
                    {unreadMessages}
                  </Badge>
                )}
              </>
            )}
            {isCollapsed && unreadMessages > 0 && (
              <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#ff3c00] animate-pulse" />
            )}
          </Link>
        </div>

        {/* Applications Menu */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Applications
            </p>
          )}
          {applicationMenuItems.map((item) => (
            <NavLink 
              key={item.label} 
              item={item} 
              isActive={isActive(item.href)} 
            />
          ))}
        </div>

        {/* Insights Menu */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Insights
            </p>
          )}
          {insightsMenuItems.map((item) => (
            <NavLink 
              key={item.label} 
              item={item} 
              isActive={isActive(item.href)} 
            />
          ))}
        </div>

        {/* Profile Menu */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Account
            </p>
          )}
          {profileMenuItems.map((item) => (
            <NavLink 
              key={item.label} 
              item={item} 
              isActive={isActive(item.href)} 
            />
          ))}
        </div>
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-border/50 flex-shrink-0">
        {!isCollapsed ? (
          <div className="space-y-1">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 h-9"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
            <Button
              variant="ghost"
              onClick={onToggleCollapse}
              className="w-full justify-start text-muted-foreground h-9"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Collapse
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 h-8 w-8"
            >
              <LogOut className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              className="text-muted-foreground h-8 w-8"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default CandidateSidebar;