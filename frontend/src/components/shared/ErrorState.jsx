import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const ErrorState = ({ message = 'Something went wrong', onRetry }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-red-200 bg-red-50">
      <AlertTriangle className="text-red-700" size={28} />
    </div>
    <h3 className="mb-2 font-editorial text-lg font-bold text-ed-ink">Oops!</h3>
    <p className="mb-4 max-w-sm font-editorial-body text-sm leading-[1.7] text-ed-ink-soft">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="flex items-center gap-2 rounded-[6px] bg-ed-wine px-4 py-2 font-editorial-body text-sm font-semibold text-white transition-colors hover:bg-ed-ink"
      >
        <RefreshCw size={16} /> Try Again
      </button>
    )}
  </div>
);

export default ErrorState;
