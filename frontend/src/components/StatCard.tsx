'use client';

import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle }) => {
  return (
    <div className="p-4 bg-white rounded border border-gray-200 shadow-sm">
      <div className="text-xs font-semibold text-gray-500 uppercase">{title}</div>
      <div className="text-2xl font-bold text-gray-900 mt-1">{value}</div>
      {subtitle && <div className="text-xs text-gray-500 mt-1">{subtitle}</div>}
    </div>
  );
};
