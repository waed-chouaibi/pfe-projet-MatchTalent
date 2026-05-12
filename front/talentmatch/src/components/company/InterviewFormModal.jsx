// src/components/company/InterviewFormModal.jsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { X } from 'lucide-react';

export const InterviewFormModal = ({ isOpen, onClose, onSubmit, candidates, jobs, initialData }) => {
  const [formData, setFormData] = useState({
    candidateId: '',
    jobId: '',
    date: '',
    time: '',
    type: 'Video Call',
    meetingLink: '',
    location: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({ ...prev, ...initialData }));
    }
  }, [initialData]);

  const validate = () => {
    const newErrors = {};
    if (!formData.candidateId) newErrors.candidateId = 'Please select a candidate';
    if (!formData.date) newErrors.date = 'Please select a date';
    if (!formData.time) newErrors.time = 'Please select a time';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const selectedCandidate = candidates.find(c => c.id == formData.candidateId);
    const submitData = {
      candidateId: parseInt(formData.candidateId),
      jobId: formData.jobId ? parseInt(formData.jobId) : undefined,
      candidateName: `${selectedCandidate.firstName} ${selectedCandidate.lastName}`,
      position: selectedCandidate.currentJobTitle || 'Interview',
      date: formData.date,
      time: formData.time,
      type: formData.type,
      meetingLink: formData.meetingLink,
      location: formData.location,
      matchScore: selectedCandidate.matchScore || 0
    };

    const success = await onSubmit(submitData);
    if (success) {
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      candidateId: '',
      jobId: '',
      date: '',
      time: '',
      type: 'Video Call',
      meetingLink: '',
      location: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Schedule Interview</h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Candidate Selection */}
          <div>
            <Label htmlFor="candidateId" className="text-sm font-medium mb-1 block">
              Candidate <span className="text-red-500">*</span>
            </Label>
            <select
              id="candidateId"
              value={formData.candidateId}
              onChange={(e) => setFormData({ ...formData, candidateId: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${errors.candidateId ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary`}
            >
              <option value="">Select Candidate</option>
              {candidates.map(c => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} - {c.currentJobTitle || 'Candidate'}
                </option>
              ))}
            </select>
            {errors.candidateId && (
              <p className="text-xs text-red-500 mt-1">{errors.candidateId}</p>
            )}
          </div>

          {/* Job Selection (Optional) */}
          <div>
            <Label htmlFor="jobId" className="text-sm font-medium mb-1 block">
              Position (Optional)
            </Label>
            <select
              id="jobId"
              value={formData.jobId}
              onChange={(e) => setFormData({ ...formData, jobId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="">Select Position</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>
                  {j.titre || j.title}
                </option>
              ))}
            </select>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="date" className="text-sm font-medium mb-1 block">
                Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={errors.date ? 'border-red-500' : ''}
              />
              {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
            </div>
            <div>
              <Label htmlFor="time" className="text-sm font-medium mb-1 block">
                Time <span className="text-red-500">*</span>
              </Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className={errors.time ? 'border-red-500' : ''}
              />
              {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time}</p>}
            </div>
          </div>

          {/* Interview Type */}
          <div>
            <Label htmlFor="type" className="text-sm font-medium mb-1 block">
              Interview Type
            </Label>
            <select
              id="type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="Video Call">Video Call</option>
              <option value="In Person">In Person</option>
              <option value="Phone">Phone</option>
            </select>
          </div>

          {/* Conditional Fields */}
          {formData.type === 'Video Call' && (
            <div>
              <Label htmlFor="meetingLink" className="text-sm font-medium mb-1 block">
                Meeting Link
              </Label>
              <Input
                id="meetingLink"
                type="url"
                placeholder="https://meet.google.com/..."
                value={formData.meetingLink}
                onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
              />
            </div>
          )}

          {formData.type === 'In Person' && (
            <div>
              <Label htmlFor="location" className="text-sm font-medium mb-1 block">
                Location
              </Label>
              <Input
                id="location"
                placeholder="Office address, room number..."
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1 border-gray-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-gradient-to-r from-primary to-primary/90 text-white"
            >
              Schedule Interview
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};