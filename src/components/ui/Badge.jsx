import React from 'react';
import { cn } from '../../utils/cn';

const variants = {
  default: 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white',
  primary: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  success: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  warning: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
  danger: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
};

export function Badge({ children, variant = 'default', className }) {
  return (
    <span className={cn('inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full', variants[variant], className)}>
      {children}
    </span>
  );
}

export default Badge;
