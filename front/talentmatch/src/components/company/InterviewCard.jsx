// src/components/company/InterviewCard.jsx
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Clock, Video, MapPin, Users, X, CheckCircle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export const InterviewCard = ({ 
  interview, 
  onReschedule, 
  onCancel, 
  onComplete, 
  onViewProfile,
  onJoinMeeting 
}) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isScheduled = interview.status === 'scheduled';

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border border-gray-100">
      <CardContent className="p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left Section - Candidate Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h3 className="font-semibold text-gray-900">{interview.candidateName}</h3>
              <StatusBadge status={interview.status} />
            </div>
            <p className="text-sm text-gray-500 mb-3">{interview.position}</p>
            
            {/* Interview Details */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-primary" />
                {formatDate(interview.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary" />
                {interview.time}
              </span>
              <span className="flex items-center gap-1.5">
                {interview.type === 'Video Call' ? (
                  <Video className="w-4 h-4 text-primary" />
                ) : (
                  <MapPin className="w-4 h-4 text-primary" />
                )}
                {interview.type}
              </span>
              {interview.matchScore > 0 && (
                <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                  {interview.matchScore}% match
                </Badge>
              )}
            </div>

            {/* Location/Meeting Link */}
            {(interview.location || interview.meetingLink) && (
              <p className="text-xs text-gray-400 mt-2 truncate">
                {interview.location || interview.meetingLink}
              </p>
            )}
          </div>

          {/* Right Section - Actions */}
          <div className="flex flex-wrap gap-2">
            {isScheduled && (
              <>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => onReschedule(interview)}
                  className="border-gray-200 hover:border-primary hover:text-primary"
                >
                  Reschedule
                </Button>
                {interview.type === 'Video Call' && interview.meetingLink && (
                  <Button 
                    size="sm" 
                    onClick={() => onJoinMeeting(interview)}
                    className="bg-gradient-to-r from-primary to-primary/90 text-white"
                  >
                    <Video className="w-3 h-3 mr-1" />
                    Join
                  </Button>
                )}
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => onComplete(interview)}
                  className="border-green-200 text-green-600 hover:bg-green-50"
                >
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Complete
                </Button>
              </>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onViewProfile(interview.candidateId)}
              className="border-gray-200"
            >
              <Users className="w-3 h-3 mr-1" />
              Profile
            </Button>
            {isScheduled && (
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={() => onCancel(interview)}
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
              >
                <X className="w-3 h-3 mr-1" />
                Cancel
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};