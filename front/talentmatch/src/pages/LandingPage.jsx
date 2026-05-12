import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  MapPin,
  Sparkles,
  ArrowRight,
  Brain,
  FileText,
  Star,
  Briefcase,
  Users,
  Zap,
  ChevronRight,
  Award,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Matching",
    description: "Get 95% accurate matches with our advanced AI algorithm",
    color: "from-primary to-secondary",
    link: "/jobs",
  },
  {
    icon: FileText,
    title: "CV Generator",
    description: "Create professional CVs in seconds with AI assistance",
    color: "from-secondary to-purple-500",
    link: "/cv-generator",
  },
  {
    icon: Star,
    title: "Smart Ranking",
    description: "AI-powered candidate ranking based on job requirements",
    color: "from-primary to-blue-500",
    link: "/jobs",
  },
];

const featuredJobs = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    company: "TechCorp",
    location: "Paris, France",
    type: "Full-time",
    matchScore: 95,
    salary: "€65k - €85k",
    tags: ["React", "TypeScript"],
  },
  {
    id: 2,
    title: "Full Stack Engineer",
    company: "Innovate Labs",
    location: "Remote",
    type: "Full-time",
    matchScore: 88,
    salary: "€70k - €90k",
    tags: ["Node.js", "React"],
  },
  {
    id: 3,
    title: "Data Scientist",
    company: "DataFlow",
    location: "Lyon, France",
    type: "Full-time",
    matchScore: 92,
    salary: "€60k - €80k",
    tags: ["Python", "ML"],
  },
];

const companies = [
  { name: "Google", logo: "G" },
  { name: "Microsoft", logo: "M" },
  { name: "Amazon", logo: "A" },
  { name: "Apple", logo: "A" },
  { name: "Meta", logo: "M" },
];

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "HR Director at TechCorp",
    content: "TalentMatch AI helped us find amazing candidates in record time. The AI matching is incredibly accurate!",
    avatar: "SJ",
  },
  {
    name: "Michael Chen",
    role: "Software Engineer",
    content: "Found my dream job within two weeks. The AI recommendations were spot on!",
    avatar: "MC",
  },
  {
    name: "Emma Davis",
    role: "Recruitment Manager",
    content: "The best hiring platform we've ever used. Highly recommended for any company.",
    avatar: "ED",
  },
];

const LandingPage = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-5" />
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div
            className={`max-w-4xl mx-auto text-center transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">AI-Powered Recruitment Platform</span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Find the Perfect Job with{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                TalentMatch
              </span>
            </h1>

            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Smart matching between candidates and companies using cutting-edge artificial intelligence technology.
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-xl p-2 max-w-3xl mx-auto mb-8">
              <div className="flex flex-col md:flex-row gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input placeholder="Job title or keyword" className="pl-10 border-0 focus:ring-0" />
                </div>
                <div className="flex-1 relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input placeholder="Location or remote" className="pl-10 border-0 focus:ring-0" />
                </div>
                <Button className="bg-gradient-primary hover:shadow-glow transition-all px-8">
                  Find Jobs
                </Button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button size="lg" className="bg-gradient-primary hover:shadow-glow transition-all px-8" asChild>
                <Link to="/jobs">
                  Browse Jobs
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-2" asChild>
                <Link to="/company/signup">Post a Job</Link>
              </Button>
            </div>

            {/* Trusted Companies */}
            <div>
              <p className="text-sm text-muted-foreground mb-4">Trusted by innovative companies</p>
              <div className="flex flex-wrap justify-center gap-8">
                {companies.map((company, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-bold">
                      {company.logo}
                    </div>
                    <span className="text-muted-foreground font-medium">{company.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Powerful Features to{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Accelerate Hiring
              </span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Everything you need to find the perfect match, powered by AI
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Link
                key={i}
                to={feature.link}
                className="group p-6 rounded-2xl bg-card border border-border hover:shadow-elevated hover:-translate-y-1 transition-all duration-300 block"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-r ${feature.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Featured Jobs</h2>
              <p className="text-muted-foreground mt-1">Hand-picked opportunities just for you</p>
            </div>
            <Button variant="ghost" asChild>
              <Link to="/jobs">
                View all
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredJobs.map((job, i) => (
              <div
                key={job.id}
                className="bg-card rounded-2xl border border-border p-6 hover:shadow-elevated hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{job.company}</p>
                  </div>
                  <Badge className="bg-accent/10 text-accent">{job.matchScore}% match</Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <MapPin className="w-3.5 h-3.5" />
                  {job.location}
                  <span className="mx-1">•</span>
                  <Briefcase className="w-3.5 h-3.5" />
                  {job.type}
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <p className="text-sm font-medium mb-4">{job.salary}</p>
                <Button size="sm" className="w-full bg-gradient-primary">
                  Apply Now
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CV Generator Promo Section */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 mb-4">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Free AI-Powered Tool</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Create Your Professional CV with{" "}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  AI Assistant
                </span>
              </h2>
              <p className="text-muted-foreground text-lg mb-6">
                Generate a stunning CV in minutes with our AI-powered tool. 
                Get personalized suggestions, professional templates, and stand out from the crowd.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button size="lg" className="bg-gradient-primary hover:shadow-glow" asChild>
                  <Link to="/cv-generator">
                    Generate Your CV Now
                    <Sparkles className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/jobs">
                    Browse Jobs First
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
              <div className="mt-6 flex items-center gap-4 justify-center md:justify-start">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-primary border-2 border-white dark:border-gray-800 flex items-center justify-center text-white text-xs font-bold">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">2,000+</span> CVs generated this week
                </p>
              </div>
            </div>
            <div className="flex-1 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-2xl blur-2xl opacity-20 animate-pulse"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 max-w-sm transform hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold">AI CV Generator</p>
                      <p className="text-xs text-muted-foreground">Professional templates</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full w-3/4"></div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full w-full"></div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full w-5/6"></div>
                    <div className="h-2 bg-gradient-to-r from-primary to-secondary rounded-full w-2/3 animate-pulse"></div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">AI Analysis</span>
                      <span className="text-primary font-semibold">Optimizing...</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              What Our{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Users Say
              </span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Join thousands of satisfied users who found their dream jobs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <div
                key={i}
                className="bg-card rounded-2xl border border-border p-6 hover:shadow-elevated transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-muted-foreground">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Transform Your Career?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of successful candidates who found their dream jobs with TalentMatch
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90" asChild>
              <Link to="/signup">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white text-primary hover:bg-white/10" asChild>
              <Link to="/cv-generator">
                Create Your CV
                <FileText className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;