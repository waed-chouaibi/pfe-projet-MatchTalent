import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, User, Building2, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SignupChoice = () => {
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleChoice = (role) => {
    navigate(`/signup/${role}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Join{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                TalentMatch AI
              </span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Choose how you want to use our platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Candidate Card */}
            <div
              className="bg-card rounded-2xl border border-border p-8 text-center hover:shadow-elevated hover:-translate-y-1 transition-all cursor-pointer group"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.5s ease-out, transform 0.5s ease-out",
              }}
              onClick={() => handleChoice("candidate")}
            >
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                <User className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Candidate</h2>
              <p className="text-muted-foreground mb-6">
                Find your dream job with AI-powered matching. Get personalized recommendations and apply to top companies.
              </p>
              <Button className="bg-gradient-primary w-full group-hover:shadow-glow transition-all">
                Continue as Candidate
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {/* Company Card */}
            <div
              className="bg-card rounded-2xl border border-border p-8 text-center hover:shadow-elevated hover:-translate-y-1 transition-all cursor-pointer group"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.5s ease-out, transform 0.5s ease-out",
                transitionDelay: "0.1s",
              }}
              onClick={() => handleChoice("company")}
            >
              <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-secondary/20 transition-colors">
                <Building2 className="w-10 h-10 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Company / Recruiter</h2>
              <p className="text-muted-foreground mb-6">
                Hire top talent with AI-powered candidate matching. Post jobs and find the perfect candidates.
              </p>
              <Button className="bg-gradient-primary w-full group-hover:shadow-glow transition-all">
                Continue as Company
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          <p className="text-center mt-8 text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SignupChoice;