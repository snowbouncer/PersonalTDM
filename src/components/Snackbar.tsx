import React from 'react';
import { CheckCircle2, AlertCircle, Info as InfoIcon } from 'lucide-react';

export interface SnackbarState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface SnackbarProps {
  state: SnackbarState;
}

export const Snackbar: React.FC<SnackbarProps> = ({ state }) => {
  if (!state.show) return null;

  const getIcon = () => {
    switch (state.type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />;
      default:
        return <InfoIcon className="w-4 h-4 text-blue-400 shrink-0" />;
    }
  };

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-xl border border-slate-800 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
      {getIcon()}
      <span>{state.message}</span>
    </div>
  );
};
