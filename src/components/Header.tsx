import React from 'react';
import { Settings, CloudCheck, CloudOff, RefreshCw, Bookmark, User, Download, FileBarChart, BookOpen } from 'lucide-react';

interface HeaderProps {
  profileName: string;
  syncStatus: {
    synced: boolean;
    label: string;
    isError?: boolean;
    syncing?: boolean;
  };
  onOpenSettings: () => void;
  onOpenReports: () => void;
  onOpenGuide: () => void;
  onSyncClick?: () => void;
  fileName?: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  profileName,
  syncStatus,
  onOpenSettings,
  onOpenReports,
  onOpenGuide,
  onSyncClick,
  fileName,
}) => {
  const handleDownloadStandaloneHTML = () => {
    const a = document.createElement('a');
    a.href = '/E2E_Data_Manager.html';
    a.download = 'E2E_Data_Manager.html';
    a.click();
  };

  return (
    <header className="relative bg-white border-b border-slate-200 shadow-xs z-20 flex-shrink-0">
      {/* Google 4-Color Accent Top Border Bar */}
      <div className="h-1 w-full flex">
        <div className="h-full w-1/4 bg-[#4285F4]" />
        <div className="h-full w-1/4 bg-[#EA4335]" />
        <div className="h-full w-1/4 bg-[#FBBC05]" />
        <div className="h-full w-1/4 bg-[#34A853]" />
      </div>

      <div className="px-4 h-12 flex items-center justify-between gap-3">
        {/* Title & Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-[#1a73e8] border border-blue-100 shadow-2xs">
            <Bookmark className="w-4 h-4 fill-blue-600/20" />
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-[15px] font-medium text-slate-800 tracking-tight whitespace-nowrap">
              E2E Data Manager
            </h1>

            {profileName && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-normal border border-slate-200">
                <User className="w-3 h-3 text-slate-500" />
                <span className="truncate max-w-[120px]">{profileName}</span>
              </span>
            )}
          </div>

          {/* Storage Sync Badge */}
          <button
            type="button"
            onClick={onSyncClick}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer hover:opacity-90 active:scale-95 ${
              syncStatus.synced
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : syncStatus.isError
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
            title={fileName ? `Click to connect/re-sync file: ${fileName}` : 'Click to connect or choose sync file'}
          >
            {syncStatus.syncing ? (
              <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
            ) : syncStatus.synced ? (
              <CloudCheck className="w-3 h-3 text-emerald-600" />
            ) : (
              <CloudOff className="w-3 h-3 text-amber-600" />
            )}
            <span>{syncStatus.label}</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadStandaloneHTML}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 active:bg-blue-200 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            title="Download single standalone HTML file to run directly on your PC"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Standalone .html</span>
          </button>

          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200/80 active:bg-slate-300 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            title="Open User Guide & Documentation"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#1a73e8]" />
            <span>User Guide</span>
          </button>

          <button
            onClick={onOpenReports}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200/80 active:bg-slate-300 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            title="Generate & Export Reports"
          >
            <FileBarChart className="w-3.5 h-3.5 text-[#1a73e8]" />
            <span>Reports</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200 rounded-md text-xs font-medium transition-colors"
            title="Open Settings"
          >
            <Settings className="w-4 h-4 text-slate-600" />
            <span className="hidden md:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
};

