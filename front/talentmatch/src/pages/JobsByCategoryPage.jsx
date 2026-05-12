import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, Clock, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const categories = [
  {
    id: 1,
    name: "Développement Web",
    icon: "💻",
    jobs: [
      { id: 1, title: "Senior Frontend Developer", company: "TechCorp", location: "Paris", type: "CDI", posted: "2j", matchScore: 95, salary: "65k-85k" },
      { id: 2, title: "Full Stack Engineer", company: "Innovate Labs", location: "Remote", type: "CDI", posted: "3j", matchScore: 88, salary: "70k-90k" },
      { id: 3, title: "React Developer", company: "WebStudio", location: "Lyon", type: "CDI", posted: "5j", matchScore: 82, salary: "55k-70k" },
    ]
  },
  {
    id: 2,
    name: "Data & IA",
    icon: "🤖",
    jobs: [
      { id: 4, title: "Data Scientist", company: "DataFlow", location: "Paris", type: "CDI", posted: "1j", matchScore: 92, salary: "70k-90k" },
      { id: 5, title: "Machine Learning Engineer", company: "AI Labs", location: "Remote", type: "CDI", posted: "4j", matchScore: 86, salary: "80k-100k" },
    ]
  },
  {
    id: 3,
    name: "DevOps & Cloud",
    icon: "☁️",
    jobs: [
      { id: 6, title: "DevOps Engineer", company: "CloudNative", location: "Remote", type: "CDI", posted: "2j", matchScore: 89, salary: "75k-95k" },
      { id: 7, title: "Site Reliability Engineer", company: "ScaleUp", location: "Bordeaux", type: "CDI", posted: "6j", matchScore: 78, salary: "70k-85k" },
    ]
  },
  {
    id: 4,
    name: "Design UX/UI",
    icon: "🎨",
    jobs: [
      { id: 8, title: "Senior UX Designer", company: "CreativeStudio", location: "Marseille", type: "CDI", posted: "3j", matchScore: 84, salary: "55k-70k" },
      { id: 9, title: "UI Designer", company: "DesignHub", location: "Remote", type: "Freelance", posted: "1j", matchScore: 76, salary: "40k-55k" },
    ]
  },
  {
    id: 5,
    name: "Product Management",
    icon: "📊",
    jobs: [
      { id: 10, title: "Product Manager", company: "ScaleUp", location: "Bordeaux", type: "CDI", posted: "5j", matchScore: 81, salary: "60k-80k" },
    ]
  },
  {
    id: 6,
    name: "Marketing & Sales",
    icon: "📈",
    jobs: [
      { id: 11, title: "Digital Marketing Manager", company: "GrowthHackers", location: "Paris", type: "CDI", posted: "4j", matchScore: 72, salary: "50k-65k" },
    ]
  },
];

const JobsByCategoryPage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [savedJobs, setSavedJobs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const toggleSaveJob = (jobId) => {
    if (savedJobs.includes(jobId)) {
      setSavedJobs(savedJobs.filter(id => id !== jobId));
      toast.success("Offre retirée des favoris");
    } else {
      setSavedJobs([...savedJobs, jobId]);
      toast.success("Offre sauvegardée");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Offres d'emploi par{" "}
              <span className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] bg-clip-text text-transparent">
                métier
              </span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explorez les opportunités par domaine d'expertise
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {categories.map((category, i) => (
              <div
                key={category.id}
                className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-elevated transition-all"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                  transitionDelay: `${i * 0.05}s`,
                }}
              >
                <button
                  onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                  className="w-full p-6 text-left flex items-center justify-between hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{category.icon}</span>
                    <h3 className="font-semibold text-lg">{category.name}</h3>
                    <Badge variant="secondary" className="ml-2">{category.jobs.length} offres</Badge>
                  </div>
                  <span className="text-muted-foreground">{selectedCategory === category.id ? "▲" : "▼"}</span>
                </button>
                
                {selectedCategory === category.id && (
                  <div className="border-t border-border p-4 space-y-3">
                    {category.jobs.map((job) => (
                      <div key={job.id} className="bg-white rounded-xl p-4 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold">{job.title}</h4>
                            <p className="text-sm text-muted-foreground">{job.company}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.type}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.posted}</span>
                              <span className="font-medium text-foreground">{job.salary}</span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge className="bg-accent/10 text-accent">{job.matchScore}% match</Badge>
                            <div className="flex gap-2">
                              <Button size="sm" className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]">Postuler</Button>
                              <Button size="sm" variant="outline" onClick={() => toggleSaveJob(job.id)}>
                                <Heart className={`w-4 h-4 ${savedJobs.includes(job.id) ? "fill-red-500 text-red-500" : ""}`} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default JobsByCategoryPage;