import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Mail, ArrowRight, Copy, Check } from "lucide-react";
import Swal from "sweetalert2";
import API from "../services/api";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState("");
  const [showManualLink, setShowManualLink] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const copyToClipboard = () => {
    if (manualToken) {
      // ✅ FIXED: Use the correct frontend port (5173) and path
      const resetUrl = `http://localhost:5173/reset/${manualToken}`;
      navigator.clipboard.writeText(resetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError("Email is required");
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    
    setError("");
    setLoading(true);

    try {
      const response = await API.ForgetLogin({ email: email.trim().toLowerCase() });
      
      console.log("Forgot password response:", response.data);
      
      Swal.fire({
        icon: "success",
        title: "Email Sent!",
        html: `
          <div class="text-center">
            <p class="mb-2">A password reset link has been sent to:</p>
            <p class="font-semibold">${email}</p>
            <p class="text-sm text-muted-foreground mt-2">Please check your inbox and spam folder.</p>
            <hr class="my-3">
            <p class="text-sm text-muted-foreground">Or check your backend console for the reset link.</p>
          </div>
        `,
        confirmButtonText: "OK",
      });
      
      // Show manual token input for development
      setShowManualLink(true);
      
    } catch (error) {
      console.error("Forgot password error:", error);
      
      let errorMessage = "An error occurred. Please try again.";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage,
        confirmButtonText: "OK",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualReset = () => {
    if (!manualToken) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Please enter the token from the backend console",
      });
      return;
    }
    navigate(`/reset/${manualToken}`);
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
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Forgot Password?</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Enter your email address to reset your password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-primary hover:shadow-glow transition-all"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
            {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
        </form>

        {showManualLink && (
          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200">
            <p className="text-sm font-semibold mb-2 text-yellow-800 dark:text-yellow-400">
              ⚠️ Development Mode - Manual Reset
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Check your backend console for the reset token. Copy and paste it below:
            </p>
            <div className="flex gap-2 mb-3">
              <Input
                type="text"
                placeholder="Paste token from backend console"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                className="flex-1 text-xs"
              />
              <Button
                type="button"
                onClick={copyToClipboard}
                variant="outline"
                size="sm"
                disabled={!manualToken}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <Button
              type="button"
              onClick={handleManualReset}
              className="w-full"
              variant="secondary"
              size="sm"
              disabled={!manualToken}
            >
              Go to Reset Page
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              The token is displayed in your backend terminal when you request a password reset.
            </p>
          </div>
        )}

        <div className="text-center mt-6">
          <Link to="/login" className="text-sm text-primary hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;