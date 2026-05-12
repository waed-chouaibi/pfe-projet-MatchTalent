import { Brain, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const AIMatchingCard = ({ score, details, jobTitle, candidateName }) => {
  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-blue-600";
    if (score >= 60) return "text-yellow-600";
    return "text-gray-500";
  };

  const getScoreBg = (score) => {
    if (score >= 90) return "bg-green-100";
    if (score >= 75) return "bg-blue-100";
    if (score >= 60) return "bg-yellow-100";
    return "bg-gray-100";
  };

  return (
    <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">AI Match Score</h3>
        </div>
        <Badge className={`${getScoreBg(score)} ${getScoreColor(score)} text-lg font-bold px-3 py-1`}>
          {score}%
        </Badge>
      </div>

      {jobTitle && (
        <p className="text-sm text-muted-foreground mb-3">
          Matching with: <span className="font-medium text-foreground">{jobTitle}</span>
        </p>
      )}

      {candidateName && (
        <p className="text-sm text-muted-foreground mb-3">
          Candidate: <span className="font-medium text-foreground">{candidateName}</span>
        </p>
      )}

      <div className="space-y-3 mt-4">
        {details?.map((detail, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">{detail.label}</span>
              <span className={`font-medium ${getScoreColor(detail.score)}`}>{detail.score}%</span>
            </div>
            <Progress value={detail.score} className="h-2" />
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 text-sm">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-muted-foreground">AI Recommendation:</span>
          <span className="font-medium">
            {score >= 90 ? "Excellent match! Highly recommended." :
             score >= 75 ? "Good match. Strong potential." :
             score >= 60 ? "Moderate match. Consider interview." :
             "Low match. May need additional training."}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AIMatchingCard;