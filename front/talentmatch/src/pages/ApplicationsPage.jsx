// frontend/src/pages/ApplicationsPage.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Calendar, Building2, Eye, CheckCircle2, Clock, XCircle, TrendingUp, Search, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import API from "../services/api";

const statusConfig = {
  "Submitted": { color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  "In Review": { color: "bg-yellow-100 text-yellow-700", icon: Clock },
  "Interview": { color: "bg-blue-100 text-blue-700", icon: TrendingUp },
  "Rejected": { color: "bg-red-100 text-red-700", icon: XCircle },
  "Accepted": { color: "bg-green-100 text-green-700", icon: CheckCircle2 },
};

const ApplicationsPage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, inReview: 0, interview: 0, averageScore: 0 });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    setIsVisible(true);
    if (user) {
      fetchApplications();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      // ✅ FIXED: No ID needed - backend gets from JWT
      const response = await API.GetCandidatApplications();
      const data = response.data?.data || response.data || [];
      setApplications(data);
      
      // Calculate stats from fetched data
      setStats({
        total: data.length,
        inReview: data.filter(a => a.status === "In Review").length,
        interview: data.filter(a => a.status === "Interview").length,
        averageScore: data.length > 0 ? Math.round(data.reduce((sum, a) => sum + (a.matchScore || 0), 0) / data.length) : 0,
      });
    } catch (error) {
      console.error("Error fetching applications:", error);
      // Fallback to localStorage
      const stored = localStorage.getItem("applications");
      if (stored) {
        const storedApps = JSON.parse(stored);
        setApplications(storedApps);
        setStats({
          total: storedApps.length,
          inReview: storedApps.filter(a => a.status === "In Review").length,
          interview: storedApps.filter(a => a.status === "Interview").length,
          averageScore: storedApps.length > 0 ? Math.round(storedApps.reduce((sum, a) => sum + (a.matchScore || 0), 0) / storedApps.length) : 0,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredApplications = applications.filter((app) => {
    const matchesSearch = (app.jobTitle?.toLowerCase().includes(search.toLowerCase()) || app.company?.toLowerCase().includes(search.toLowerCase()));
    const matchesFilter = filter === "all" ? true : app.status === filter;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">My Applications</h1>
          <p className="text-muted-foreground text-sm">Track and manage your job applications</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-primary">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-yellow-600">{stats.inReview}</p>
            <p className="text-xs text-muted-foreground">In Review</p>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-blue-600">{stats.interview}</p>
            <p className="text-xs text-muted-foreground">Interviews</p>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-green-600">{stats.averageScore}%</p>
            <p className="text-xs text-muted-foreground">Avg. Match</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
          <div className="flex flex-wrap gap-2">
            {["all", "Submitted", "In Review", "Interview", "Accepted", "Rejected"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  filter === status
                    ? "bg-gradient-primary text-white shadow-md"
                    : "bg-white text-muted-foreground hover:bg-muted border border-border"
                }`}
              >
                {status === "all" ? "All" : status}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search applications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredApplications.map((app, i) => {
            const StatusIcon = statusConfig[app.status]?.icon || Clock;
            return (
              <div
                key={app.id}
                className="bg-muted/30 rounded-xl border border-border p-4 hover:shadow-elevated transition-all group"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.3s ease-out, transform 0.3s ease-out`,
                  transitionDelay: `${i * 0.05}s`,
                }}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold text-base">
                      {app.logo || app.company?.charAt(0) || 'J'}
                    </div>
                    <div>
                      <h3 className="font-semibold group-hover:text-primary transition-colors">{app.jobTitle}</h3>
                      <p className="text-sm text-muted-foreground">{app.company}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {app.type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Applied on {new Date(app.appliedDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={`${statusConfig[app.status]?.color} border-0 flex items-center gap-1 px-2 py-0.5 text-xs`}>
                      <StatusIcon className="w-3 h-3" />
                      {app.status}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-lg font-bold text-accent">{app.matchScore}%</div>
                        <p className="text-xs text-muted-foreground">match AI</p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                {app.interviewDate && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2 text-xs">
                      <Calendar className="w-3 h-3 text-primary" />
                      <span className="font-medium">Interview scheduled:</span>
                      <span>{new Date(app.interviewDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredApplications.length === 0 && (
          <div className="text-center py-8">
            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-base font-semibold mb-1">No applications yet</h3>
            <p className="text-sm text-muted-foreground">Start applying to jobs to see them here</p>
            <Button className="mt-3 bg-gradient-primary" asChild>
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationsPage;