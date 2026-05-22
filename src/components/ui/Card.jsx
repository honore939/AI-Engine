import React from 'react';
import { cn } from '../../utils/cn';

export function Card({ className, children, onClick }) {
  return (
    <div className={cn('card', onClick && 'cursor-pointer', className)} onClick={onClick}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return <div className={cn('mb-4', className)}>{children}</div>;
}

export function CardTitle({ className, children }) {
  return <h3 className={cn('text-lg font-semibold', className)}>{children}</h3>;
}

export function CardDescription({ className, children }) {
  return <p className={cn('text-sm text-gray-500 dark:text-gray-400', className)}>{children}</p>;
}

export function CardContent({ className, children }) {
  return <div className={cn('', className)}>{children}</div>;
}

export function CardFooter({ className, children }) {
  return <div className={cn('mt-4 flex items-center justify-between', className)}>{children}</div>;
}
