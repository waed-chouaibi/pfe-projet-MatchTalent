// src/components/company/StatusBadge.jsx
import React from 'react';
import { Badge } from '@/components/ui/badge';

const statusConfig = {
  scheduled: { label: 'Scheduled', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  completed: { label: 'Completed', className: 'bg-green-100 text-green-700 border-green-200' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700 border-red-200' }
};

export const StatusBadge = ({ status }) => {
  const config = statusConfig[status?.toLowerCase()] || statusConfig.scheduled;
  return (
    <Badge className={config.className}>
      {config.label}
    </Badge>
  );
};