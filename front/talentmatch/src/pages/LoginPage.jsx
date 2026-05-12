// src/pages/LoginPage.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight, User, Building2 } from "lucide-react";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, pendingApplication, clearPendingApplication } = useAuth();

  const from = location.state?.from?.pathname || "/";
  const applyJob = location.state?.applyJob;

  useEffect(() => {
    setIsVisible(true);
    
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    
    if (token && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log("Already logged in, redirecting to dashboard...");
        if (userData.role === "candidate" || userData.role === "Candidat") {
          navigate("/candidate/dashboard", { replace: true });
        } else if (userData.role === "company" || userData.role === "entreprise") {
          navigate("/company/dashboard", { replace: true });
        }
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      Swal.fire({
        title: "Erreur!",
        text: "Veuillez remplir tous les champs.",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }
    
    setLoading(true);

    try {
      console.log("=== LOGIN DEBUG ===");
      console.log("Email:", email.trim().toLowerCase());
      
      // ✅ Use the AuthContext login function only (don't call API directly)
      const result = await login(email.trim().toLowerCase(), password);
      
      if (!result.success) {
        throw new Error(result.error || "Login failed");
      }
      
      const userRole = result.user?.role || role;
      
      Swal.fire({
        title: "Connexion réussie!",
        text: "Vous êtes maintenant connecté!",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });

      setTimeout(() => {
        if (applyJob) {
          navigate("/jobs");
        } else if (pendingApplication) {
          navigate("/jobs");
          clearPendingApplication();
        } else if (userRole === "candidate" || userRole === "candidat") {
          navigate("/candidate/dashboard");
        } else if (userRole === "company" || userRole === "entreprise") {
          navigate("/company/dashboard");
        } else {
          navigate(from);
        }
      }, 500);
      
    } catch (error) {
      console.error("Login error:", error);
      
      let errorMessage = "Échec de la connexion. Veuillez réessayer.";
      
      if (error.message) {
        errorMessage = error.message;
      }
      
      Swal.fire({
        title: "Erreur!",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-4 pt-24">
      <div
        className="w-full max-w-md bg-card rounded-2xl shadow-xl p-8 border border-border"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.5s ease-out, transform 0.5s ease-out",
        }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              TalentMatch AI
            </span>
          </Link>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Sign in to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="pl-10 pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>I am a</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRole("candidate")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${
                  role === "candidate"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <User className="w-4 h-4" />
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole("company")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${
                  role === "company"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Building2 className="w-4 h-4" />
                Recruiter
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-primary hover:shadow-glow transition-all"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/signup" className="text-primary font-medium hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;