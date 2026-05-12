// src/components/CompanyLayout.jsx
import { Outlet, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Menu, X, Search, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import NotificationPanel from "@/components/NotificationPanel";
import CompanySidebar from "@/sidebar/CompanySidebar"; // ✅ Sidebar is in /sidebar/ folder
import { useAuth } from "@/context/AuthContext";

const CompanyLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleMobileClose = () => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user.role?.toLowerCase();
  const isCompany = userRole === "company" || userRole === "entreprise";
  
  if (!isCompany) {
    if (userRole === "candidate" || userRole === "candidat") {
      return <Navigate to="/candidate/dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  const getUserInitial = () => {
    if (user?.nom && user?.prenom) {
      return `${user.prenom[0]}${user.nom[0]}`.toUpperCase();
    }
    if (user?.nomEntreprise) {
      return user.nomEntreprise.slice(0, 2).toUpperCase();
    }
    return "RC";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="shadow-md backdrop-blur-sm bg-background/80"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      <div
        className={`
          fixed top-0 left-0 z-40 transition-transform duration-300 ease-in-out
          ${sidebarOpen && isMobile ? "translate-x-0" : isMobile ? "-translate-x-full" : "translate-x-0"}
        `}
      >
        <CompanySidebar
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
          onMobileClose={handleMobileClose}
          isMobile={isMobile}
        />
      </div>

      <main
        className={`
          transition-all duration-300 min-h-screen
          ${!isMobile && !isCollapsed ? "lg:ml-64" : !isMobile && isCollapsed ? "lg:ml-20" : ""}
        `}
      >
        <div className="sticky top-0 z-30 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-b border-border">
          <div className="flex items-center justify-between px-6 py-3">
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search candidates, jobs, or messages..." 
                className="pl-10 bg-muted/30 border-0 h-10 focus:bg-background transition-all"
              />
            </div>
            <div className="flex items-center gap-3">
              <NotificationPanel />
              <div className="flex items-center gap-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white text-sm">
                    {getUserInitial()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default CompanyLayout;