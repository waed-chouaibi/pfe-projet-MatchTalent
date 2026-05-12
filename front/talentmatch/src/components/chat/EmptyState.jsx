import React from 'react';
import { MessageSquare } from 'lucide-react';

const EmptyState = ({ title, description, icon: Icon = MessageSquare }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="bg-gray-100 rounded-full p-6 mb-4">
        <Icon className="w-12 h-12 text-gray-400" />
      </div>
      <p className="text-gray-600 font-medium text-lg">{title}</p>
      <p className="text-sm text-gray-400 mt-2 max-w-sm">{description}</p>
    </div>
  );
};

export default EmptyState;