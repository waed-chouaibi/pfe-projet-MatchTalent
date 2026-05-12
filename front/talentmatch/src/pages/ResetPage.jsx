import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Lock, Eye, EyeOff, ArrowRight, CheckCircle } from "lucide-react";
import Swal from "sweetalert2";
import API from "@/services/api";

const ResetPage = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [resetSuccess, setResetSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
    
    if (!token) {
      Swal.fire({
        icon: "error",
        title: "Invalid Link",
        text: "No reset token provided. Please request a new password reset link.",
        confirmButtonText: "OK",
      }).then(() => {
        navigate("/forgot-password");
      });
    } else {
      console.log("Reset token from URL:", token);
      console.log("Full URL:", window.location.href);
    }
  }, [token, navigate]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      console.log("=== RESET PASSWORD DEBUG ===");
      console.log("Token:", token);
      console.log("New password:", password);
      
      // ✅ FIXED: Use the correct endpoint format
      const response = await API.Reset(token, { password });
      
      console.log("Reset response:", response);
      console.log("Reset response data:", response.data);

      setResetSuccess(true);

      Swal.fire({
        icon: "success",
        title: "Password Reset Successfully!",
        html: `
          <div class="text-center">
            <div class="mb-3">
              <div class="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <svg class="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
            </div>
            <p class="mb-2">Your password has been successfully reset!</p>
            <p class="text-sm text-muted-foreground">You can now log in with your new password.</p>
          </div>
        `,
        confirmButtonText: "Go to Login",
      }).then(() => {
        navigate("/login");
      });
      
    } catch (error) {
      console.error("Reset error:", error);
      console.error("Error response:", error.response?.data);
      
      let errorMessage = "An error occurred while resetting your password";
      
      if (error.response?.status === 401) {
        errorMessage = "This password reset link has expired. Please request a new one.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage,
        confirmButtonText: "OK",
      }).then(() => {
        navigate("/forgot-password");
      });
    } finally {
      setLoading(false);
    }
  };

  if (resetSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-4 pt-24">
        <div className="w-full max-w-md bg-card rounded-2xl shadow-xl p-8 border border-border text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Password Reset!</h2>
          <p className="text-muted-foreground mb-6">
            Your password has been successfully reset.
          </p>
          <Button 
            onClick={() => navigate("/login")}
            className="bg-gradient-primary"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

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
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Reset Password</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Enter your new password below
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`pl-10 pr-10 ${errors.password ? "border-red-500" : ""}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`pl-10 pr-10 ${errors.confirmPassword ? "border-red-500" : ""}`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-primary hover:shadow-glow transition-all"
            disabled={loading}
          >
            {loading ? "Resetting Password..." : "Reset Password"}
            {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>

        <div className="text-center mt-6">
          <Link to="/login" className="text-sm text-primary hover:underline">
            Back to Login
          </Link>
        </div>

        {/* Manual reset option for development */}
        <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-center">
          <p className="text-xs text-yellow-700">
            ⚠️ Token expired?{" "}
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="text-primary underline font-medium"
            >
              Request new reset link
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPage;