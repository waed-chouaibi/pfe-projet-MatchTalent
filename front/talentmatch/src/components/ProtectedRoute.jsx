// src/components/ProtectedRoute.jsx - COMPLETE CORRECTED VERSION
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();

  console.log("🔒 ProtectedRoute - loading:", loading, "isAuthenticated:", isAuthenticated, "user:", user?.email, "role:", user?.role);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    console.log("🔒 ProtectedRoute - Not authenticated, redirecting to login");
    return <Navigate to="/login" replace />;
  }

  // Normalize user role
  const userRole = user.role?.toLowerCase();
  const normalizedRole = userRole === "entreprise" ? "company" : 
                         userRole === "candidat" ? "candidate" : userRole;

  // If specific roles are required
  if (allowedRoles.length > 0) {
    const isAllowed = allowedRoles.some(role => {
      const normalizedAllowed = role.toLowerCase();
      return normalizedRole === normalizedAllowed;
    });

    if (!isAllowed) {
      console.log(`🔒 ProtectedRoute - Role mismatch. Required: ${allowedRoles.join(", ")}, User: ${normalizedRole}`);
      
      // Redirect to appropriate dashboard based on role
      if (normalizedRole === "candidate") {
        return <Navigate to="/candidate/dashboard" replace />;
      } else if (normalizedRole === "company") {
        return <Navigate to="/company/dashboard" replace />;
      }
      return <Navigate to="/" replace />;
    }
  }

  console.log("🔒 ProtectedRoute - Access granted to:", normalizedRole);
  return children;
};

export default ProtectedRoute;