import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-sm font-medium text-industrial-300">
          {label}
        </label>
      )}
      <input
        className={`w-full rounded-lg border border-industrial-600 bg-industrial-800/50 px-4 py-2 text-white placeholder-industrial-500 transition-colors focus:border-accent-orange focus:outline-none focus:ring-1 focus:ring-accent-orange ${
          error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
