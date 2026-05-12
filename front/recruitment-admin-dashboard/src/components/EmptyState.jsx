import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ title = "No data found", message = "There's nothing to display here yet." }) => {
  return (
    <div className="text-center py-12">
      <Inbox className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-4 text-lg font-medium text-gray-900">{title}</h3>
      <p className="mt-2 text-sm text-gray-500">{message}</p>
    </div>
  );
};

export default EmptyState;