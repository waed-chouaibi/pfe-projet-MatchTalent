// src/pages/company/CompanyInterviewsPage.jsx - REFACTORED VERSION
import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInterviews } from '../../hooks/useInterviews';
import { useCompanyData } from '../../hooks/useCompanyData';
import { InterviewCard } from '../../components/company/InterviewCard';
import { InterviewFormModal } from '../../components/company/InterviewFormModal';
import { InterviewFilters } from '../../components/company/InterviewFilters';
import { EmptyState } from '../../components/company/EmptyState';
import { LoadingState } from '../../components/company/LoadingState';
import { ConfirmDialog } from '../../components/company/ConfirmDialog';

const CompanyInterviewsPage = () => {
  const navigate = useNavigate();
  const { interviews, loading, filters, updateFilters, createInterview, updateInterviewStatus, rescheduleInterview } = useInterviews();
  const { candidates, jobs } = useCompanyData();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: null,
    interview: null
  });

  // Memoized stats
  const stats = useMemo(() => ({
    total: interviews.length,
    scheduled: interviews.filter(i => i.status === 'scheduled').length,
    completed: interviews.filter(i => i.status === 'completed').length,
    cancelled: interviews.filter(i => i.status === 'cancelled').length
  }), [interviews]);

  // Handlers
  const handleScheduleClick = useCallback(() => {
    setIsFormOpen(true);
  }, []);

  const handleFormSubmit = useCallback(async (data) => {
    const success = await createInterview(data);
    if (success) {
      setIsFormOpen(false);
    }
    return success;
  }, [createInterview]);

  const handleReschedule = useCallback((interview) => {
    setConfirmDialog({
      isOpen: true,
      type: 'reschedule',
      interview
    });
  }, []);

  const handleRescheduleConfirm = useCallback(async (date, time) => {
    if (confirmDialog.interview) {
      await rescheduleInterview(confirmDialog.interview.id, date, time);
      setConfirmDialog({ isOpen: false, type: null, interview: null });
    }
  }, [confirmDialog.interview, rescheduleInterview]);

  const handleCancel = useCallback((interview) => {
    setConfirmDialog({
      isOpen: true,
      type: 'cancel',
      interview
    });
  }, []);

  const handleCancelConfirm = useCallback(async () => {
    if (confirmDialog.interview) {
      await updateInterviewStatus(confirmDialog.interview.id, 'cancelled');
      setConfirmDialog({ isOpen: false, type: null, interview: null });
    }
  }, [confirmDialog.interview, updateInterviewStatus]);

  const handleComplete = useCallback((interview) => {
    setConfirmDialog({
      isOpen: true,
      type: 'complete',
      interview
    });
  }, []);

  const handleCompleteConfirm = useCallback(async () => {
    if (confirmDialog.interview) {
      await updateInterviewStatus(confirmDialog.interview.id, 'completed');
      setConfirmDialog({ isOpen: false, type: null, interview: null });
    }
  }, [confirmDialog.interview, updateInterviewStatus]);

  const handleViewProfile = useCallback((candidateId) => {
    navigate(`/company/candidates/${candidateId}`);
  }, [navigate]);

  const handleJoinMeeting = useCallback((interview) => {
    if (interview.meetingLink) {
      window.open(interview.meetingLink, '_blank');
    } else {
      toast.info('Meeting link will be sent to your email');
    }
  }, []);

  const getRescheduleModal = () => {
    if (confirmDialog.type !== 'reschedule' || !confirmDialog.interview) return null;
    
    const [year, month, day] = (confirmDialog.interview.date?.split('T')[0] || '').split('-');
    const defaultDate = `${year}-${month}-${day}`;
    
    return (
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, type: null, interview: null })}
        onConfirm={() => {
          const date = document.getElementById('reschedule-date')?.value;
          const time = document.getElementById('reschedule-time')?.value;
          if (date && time) {
            handleRescheduleConfirm(date, time);
          } else {
            toast.error('Please select date and time');
          }
        }}
        title="Reschedule Interview"
        message={
          <div className="space-y-3">
            <p>Select new date and time for interview with <strong>{confirmDialog.interview.candidateName}</strong></p>
            <div className="grid grid-cols-2 gap-3">
              <input
                id="reschedule-date"
                type="date"
                defaultValue={defaultDate}
                className="px-3 py-2 rounded-lg border border-gray-200"
              />
              <input
                id="reschedule-time"
                type="time"
                defaultValue={confirmDialog.interview.time}
                className="px-3 py-2 rounded-lg border border-gray-200"
              />
            </div>
          </div>
        }
        confirmText="Reschedule"
        variant="warning"
      />
    );
  };

  const getActionModal = () => {
    if (!confirmDialog.interview) return null;
    
    const config = {
      cancel: {
        title: 'Cancel Interview',
        message: `Are you sure you want to cancel the interview with ${confirmDialog.interview.candidateName}?`,
        confirmText: 'Yes, Cancel',
        variant: 'danger',
        onConfirm: handleCancelConfirm
      },
      complete: {
        title: 'Complete Interview',
        message: `Mark interview with ${confirmDialog.interview.candidateName} as completed?`,
        confirmText: 'Yes, Complete',
        variant: 'success',
        onConfirm: handleCompleteConfirm
      }
    };

    const current = config[confirmDialog.type];
    if (!current) return null;

    return (
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, type: null, interview: null })}
        onConfirm={current.onConfirm}
        title={current.title}
        message={current.message}
        confirmText={current.confirmText}
        variant={current.variant}
      />
    );
  };

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
          <p className="text-gray-500 mt-1">Manage your scheduled interviews with candidates</p>
        </div>
        <Button 
          onClick={handleScheduleClick}
          className="bg-gradient-to-r from-primary to-primary/90 text-white shadow-sm hover:shadow-md transition-all"
        >
          <Plus className="w-4 h-4 mr-2" />
          Schedule Interview
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Interviews</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm">
          <p className="text-sm text-blue-600">Scheduled</p>
          <p className="text-2xl font-bold text-blue-700">{stats.scheduled}</p>
        </div>
        <div className="bg-white rounded-xl border border-green-100 p-4 shadow-sm">
          <p className="text-sm text-green-600">Completed</p>
          <p className="text-2xl font-bold text-green-700">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-xl border border-red-100 p-4 shadow-sm">
          <p className="text-sm text-red-600">Cancelled</p>
          <p className="text-2xl font-bold text-red-700">{stats.cancelled}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <InterviewFilters filters={filters} onFilterChange={updateFilters} />
      </div>

      {/* Interviews List */}
      <div className="space-y-3">
        {interviews.length === 0 ? (
          <EmptyState onSchedule={handleScheduleClick} />
        ) : (
          interviews.map((interview) => (
            <InterviewCard
              key={interview.id}
              interview={interview}
              onReschedule={handleReschedule}
              onCancel={handleCancel}
              onComplete={handleComplete}
              onViewProfile={handleViewProfile}
              onJoinMeeting={handleJoinMeeting}
            />
          ))
        )}
      </div>

      {/* Modals */}
      <InterviewFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        candidates={candidates}
        jobs={jobs}
      />

      {getRescheduleModal()}
      {getActionModal()}
    </div>
  );
};

export default CompanyInterviewsPage;