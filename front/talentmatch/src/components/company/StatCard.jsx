// src/components/company/StatCard.jsx
import React from 'react';
import { Card } from '@/components/ui/card';
import { ArrowUp, ArrowDown } from 'lucide-react';

export const StatCard = ({ title, value, icon, color, growth, suffix = '' }) => {
  const isPositive = growth >= 0;
  const growthColor = isPositive ? 'text-green-500' : 'text-red-500';
  const GrowthIcon = isPositive ? ArrowUp : ArrowDown;

  const colorClasses = {
    blue: 'bg-blue-500/10 text-blue-500',
    green: 'bg-green-500/10 text-green-500',
    purple: 'bg-purple-500/10 text-purple-500',
    orange: 'bg-orange-500/10 text-orange-500'
  };

  return (
    <Card className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl ${colorClasses[color]} flex items-center justify-center`}>
            {icon}
          </div>
          {growth !== undefined && (
            <span className={`text-xs ${growthColor} flex items-center gap-0.5`}>
              <GrowthIcon className="w-3 h-3" />
              {Math.abs(growth)}%
            </span>
          )}
        </div>
        <p className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
          {suffix}
        </p>
        <p className="text-sm text-gray-500 mt-1">{title}</p>
      </div>
    </Card>
  );
};