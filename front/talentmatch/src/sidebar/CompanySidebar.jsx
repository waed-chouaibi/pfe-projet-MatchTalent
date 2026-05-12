// src/sidebar/CompanySidebar.jsx - COMPLETE CORRECTED VERSION (Billing removed)
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  MessageSquare,
  Calendar,
  Settings,
  BarChart3,
  TrendingUp,
  Building2,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

const CompanySidebar = ({ isCollapsed, onToggleCollapse, onMobileClose, isMobile = false }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(3);

  const mainNavigation = [
    { name: "Dashboard", href: "/company/dashboard", icon: LayoutDashboard },
    { name: "My Jobs", href: "/company/jobs", icon: Briefcase },
    { name: "Candidates", href: "/company/candidates", icon: Users },
    { name: "Messages", href: "/company/messages", icon: MessageSquare, badge: unreadCount },
    { name: "Interviews", href: "/company/interviews", icon: Calendar },
    { name: "Analytics", href: "/company/analytics", icon: BarChart3 },
  ];

  const secondaryNavigation = [
    { name: "Company Profile", href: "/profile", icon: Building2 },
    // Billing link removed - line deleted
    { name: "Settings", href: "/company/settings", icon: Settings },
  ];

  const isActive = (path) => {
    if (path === "/company/dashboard" && location.pathname === "/company/dashboard") return true;
    if (path !== "/company/dashboard" && location.pathname.startsWith(path)) return true;
    return false;
  };

  const getInitials = () => {
    if (user?.nomEntreprise) {
      return user.nomEntreprise.slice(0, 2).toUpperCase();
    }
    if (user?.nom && user?.prenom) {
      return `${user.prenom[0]}${user.nom[0]}`.toUpperCase();
    }
    return "RC";
  };

  const getDisplayName = () => {
    if (user?.nomEntreprise) {
      return user.nomEntreprise;
    }
    if (user?.nom && user?.prenom) {
      return `${user.prenom} ${user.nom}`;
    }
    return "Recruiter";
  };

  const handleLogout = () => {
    logout();
  };

  const handleLinkClick = () => {
    if (isMobile && onMobileClose) {
      onMobileClose();
    }
  };

  const userRole = user?.role?.toLowerCase();
  const isCompany = userRole === "company" || userRole === "entreprise";
  
  if (!isCompany) return null;

  return (
    <aside
      className={`
        fixed top-0 left-0 bg-card border-r border-border
        transition-all duration-300 ease-in-out z-40
        flex flex-col h-screen
        ${isCollapsed ? "w-20" : "w-64"}
      `}
    >
      {/* Logo Area */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] flex items-center justify-center">
              <span className="text-white font-bold text-sm">TM</span>
            </div>
            <span className="font-bold text-lg">TalentMatch</span>
          </div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] flex items-center justify-center mx-auto">
            <span className="text-white font-bold text-xs">TM</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:flex"
          onClick={onToggleCollapse}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Company Profile Section */}
      <div className={`
        p-4 border-b border-border flex-shrink-0
        ${isCollapsed ? "flex justify-center" : ""}
      `}>
        <div className={`
          flex items-center gap-3
          ${isCollapsed ? "flex-col" : ""}
        `}>
          <Avatar className={`${isCollapsed ? "w-10 h-10" : "w-12 h-12"}`}>
            <AvatarFallback className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white font-semibold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{getDisplayName()}</p>
              <p className="text-xs text-muted-foreground">Company Account</p>
              <Badge variant="outline" className="mt-1 text-[10px] bg-primary/5">
                <Sparkles className="w-2.5 h-2.5 mr-1" />
                Premium
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {mainNavigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={handleLinkClick}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                  ${active 
                    ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary" 
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }
                  ${isCollapsed ? "justify-center" : ""}
                  relative
                `}
              >
                <Icon className={`w-5 h-5 ${active ? "text-primary" : ""}`} />
                {!isCollapsed && (
                  <>
                    <span className="text-sm font-medium flex-1">{item.name}</span>
                    {item.badge > 0 && (
                      <Badge className="bg-primary text-white text-xs px-1.5 min-w-[20px] flex justify-center">
                        {item.badge > 99 ? "99+" : item.badge}
                      </Badge>
                    )}
                  </>
                )}
                {isCollapsed && item.badge > 0 && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="my-4 border-t border-border/50" />

        <div className="space-y-1">
          {secondaryNavigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={handleLinkClick}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                  ${active 
                    ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary" 
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }
                  ${isCollapsed ? "justify-center" : ""}
                `}
              >
                <Icon className={`w-5 h-5 ${active ? "text-primary" : ""}`} />
                {!isCollapsed && <span className="text-sm font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer Section */}
      <div className="p-3 border-t border-border flex-shrink-0">
        {!isCollapsed ? (
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleCollapse}
              className="w-full justify-start text-muted-foreground"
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
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
            >
              <LogOut className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              className="text-muted-foreground"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default CompanySidebar;