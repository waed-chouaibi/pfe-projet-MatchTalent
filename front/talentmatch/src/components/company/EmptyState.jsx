// src/components/company/EmptyState.jsx
import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, Plus } from 'lucide-react';

export const EmptyState = ({ onSchedule }) => (
  <div className="text-center py-16">
    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
      <Calendar className="w-10 h-10 text-primary" />
    </div>
    <h3 className="text-lg font-semibold text-gray-900 mb-2">No interviews scheduled</h3>
    <p className="text-gray-500 mb-6">Schedule your first interview with a candidate</p>
    <Button 
      onClick={onSchedule}
      className="bg-gradient-to-r from-primary to-primary/90 text-white"
    >
      <Plus className="w-4 h-4 mr-2" />
      Schedule Interview
    </Button>
  </div>
);