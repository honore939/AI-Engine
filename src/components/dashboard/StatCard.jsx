import React from 'react';
import { cn } from '../../utils/cn';
import { Card } from '../ui/Card';

export default function StatCard({ title, value, description, icon, trend, className }) {
  return (
    <Card className={cn('', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
          {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
          {trend && (
            <div className="mt-2 flex items-center text-sm">
              <span className={cn('mr-1 flex items-center', trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                {trend.isPositive ? (
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                ) : (
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                )}
                <span className="ml-1">{trend.value}%</span>
              </span>
            </div>
          )}
        </div>
        {icon && <div className="text-primary-600 dark:text-primary-400">{icon}</div>}
      </div>
    </Card>
  );
}
