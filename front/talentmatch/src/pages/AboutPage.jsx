import { useState, useEffect } from "react";
import { Target, Globe, Users, Sparkles, Award, Zap } from "lucide-react";

const team = [
  { name: "Sarah Johnson", role: "CEO & Founder", avatar: "SJ", bio: "Former Google AI lead" },
  { name: "Michael Chen", role: "CTO", avatar: "MC", bio: "Ex-Microsoft engineer" },
  { name: "Emma Davis", role: "Head of Product", avatar: "ED", bio: "Product visionary" },
  { name: "David Wilson", role: "Lead Designer", avatar: "DW", bio: "UX expert" },
];
const AboutPage = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mission Section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Our Mission</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Connecting Talent with{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Opportunity</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We're on a mission to revolutionize the way people find jobs and companies find talent.
            Using cutting-edge AI technology, we make the recruitment process faster, smarter, and
            more efficient for everyone.
          </p>
        </div>

        {/* Vision Section */}
        <div className="grid md:grid-cols-2 gap-12 mb-20">
          <div
            className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-8 border border-primary/10"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateX(0)" : "translateX(-20px)",
              transition: "all 0.6s ease-out",
            }}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3">Our Vision</h3>
            <p className="text-muted-foreground leading-relaxed">
              To create a world where everyone has access to meaningful work and companies can
              build diverse, talented teams effortlessly. We envision a future where AI bridges the
              gap between ambition and opportunity.
            </p>
          </div>

          <div
            className="bg-gradient-to-br from-accent/5 to-primary/5 rounded-2xl p-8 border border-accent/10"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateX(0)" : "translateX(20px)",
              transition: "all 0.6s ease-out",
            }}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-accent to-primary flex items-center justify-center mb-4">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3">Global Impact</h3>
            <p className="text-muted-foreground leading-relaxed">
              Operating in over 50 countries, we've helped more than 10,000 companies find their
              perfect candidates and over 500,000 job seekers land their dream jobs.
            </p>
          </div>
        </div>

        {/* Team Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Meet Our{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Team</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Passionate individuals dedicated to transforming the future of work
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member, i) => (
            <div
              key={i}
              className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-elevated transition-all duration-300"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(20px)",
                transition: `all 0.5s ease-out ${i * 0.1}s`,
              }}
            >
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-2xl mb-4">
                {member.avatar}
              </div>
              <h3 className="font-semibold text-lg">{member.name}</h3>
              <p className="text-primary text-sm">{member.role}</p>
              <p className="text-sm text-muted-foreground mt-2">{member.bio}</p>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-gradient-primary rounded-2xl p-12 text-center text-white">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold">500K+</div>
              <p className="text-white/80 mt-2">Job Seekers</p>
            </div>
            <div>
              <div className="text-4xl font-bold">10K+</div>
              <p className="text-white/80 mt-2">Companies</p>
            </div>
            <div>
              <div className="text-4xl font-bold">95%</div>
              <p className="text-white/80 mt-2">Match Accuracy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;