import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Download,
  ExternalLink,
  Search,
  CheckCircle2,
  HardDrive,
  Sliders,
  FileBarChart,
  Keyboard,
  Info,
  ChevronRight,
  Printer
} from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'navigations' | 'storage' | 'faq'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const handleDownloadGuide = () => {
    const a = document.createElement('a');
    a.href = './E2E_Test_Data_Manager_Guide.html';
    a.download = 'E2E_Test_Data_Manager_Guide.html';
    a.click();
  };

  const handleOpenNewTab = () => {
    window.open('./E2E_Test_Data_Manager_Guide.html', '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-[#1a73e8] rounded-xl border border-blue-100 shadow-2xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                E2E Data Manager — Comprehensive User Guide
              </h2>
              <p className="text-xs text-slate-500">
                Official guide explaining all features, navigation screens, and local & disk storage options.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenNewTab}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors"
              title="Open standalone HTML documentation in a new browser tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in New Tab</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadGuide}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors"
              title="Download standalone guide HTML file to open on your local computer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Guide (.html)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <Info className="w-4 h-4" />
            <span>1. Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('features')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'features'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>2. Features & Functionalities</span>
          </button>

          <button
            onClick={() => setActiveTab('navigations')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'navigations'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <FileBarChart className="w-4 h-4" />
            <span>3. Navigations & Screenshots</span>
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'storage'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span>4. How Data is Saved</span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'faq'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            <span>5. Shortcuts & FAQs</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-slate-800 text-xs leading-relaxed">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-100 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1a73e8]" />
                  Welcome to E2E Test Data Manager
                </h3>
                <p className="text-slate-600">
                  E2E Test Data Manager is a Google-themed software testing tool designed for QA engineers, developers, and test leads. It helps you manage test scenario cards, customize customer data tables, auto-generate Markdown copy templates, track test hours, and save data directly to your local computer.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-slate-900 text-xs">🚀 Quick Start Workflow</div>
                  <p className="text-slate-500">
                    1. Press <kbd className="px-1.5 py-0.5 bg-slate-200 rounded font-mono text-[10px]">Ctrl+N</kbd> or click <strong>+ Add E2E Record</strong>.<br />
                    2. Fill in E2E ID, Status, Info, and Customer rows.<br />
                    3. Click <strong>Copy E2E</strong> to copy Markdown output to clipboard.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-slate-900 text-xs">💾 Offline & Local File Sync</div>
                  <p className="text-slate-500">
                    Your data saves automatically to browser IndexedDB.<br />
                    To link a physical file on your hard drive, open <strong>Settings &gt; Storage & Data &gt; Create Sync File</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FEATURES */}
          {activeTab === 'features' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">2. All Features & Functionalities</h3>

              <div className="space-y-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-blue-700">2.1 Header Bar & Live Storage Sync Badge</div>
                  <p className="text-slate-600">
                    Includes profile name badge, Google Material 4-color accent bar, live storage status badge (<span className="text-emerald-700 font-semibold">Synced</span> or <span className="text-amber-700 font-semibold">Saved Locally</span>), Download Standalone HTML button, Reports trigger, and Settings trigger.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-blue-700">2.2 Quick Notes Bar & Workspace Scratchpad</div>
                  <p className="text-slate-600">
                    <strong>Left Side:</strong> Quick info items with 1-click copy chips and automatic link detection.<br />
                    <strong>Right Side:</strong> Persistent scratchpad multiline notes area saved automatically.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-blue-700">2.3 E2E Cards & Customer Table</div>
                  <p className="text-slate-600">
                    Record headers contain E2E ID, Info, Creation Date, Status dropdown with custom colors, Time Spent in hours, drag handle reordering, and action buttons. The Customer Table features drag-resizable columns, cell quick copy buttons, URL auto-linking, and add/duplicate/delete row controls.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-blue-700">2.4 Column Customization & Markdown Copy Templates</div>
                  <p className="text-slate-600">
                    Reorder table columns, set Left/Center/Right alignments, toggle visibility, select column copy switches, and customize Markdown templates using live tags like <code className="text-blue-700 font-bold">{'{E2E_ID}'}</code>, <code className="text-blue-700 font-bold">{'{TABLE}'}</code>, <code className="text-blue-700 font-bold">{'{NOTES}'}</code>.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-blue-700">2.5 Reports & Excel / CSV Export</div>
                  <p className="text-slate-600">
                    Filter by Daily, Weekly (Sun-Sat), or Custom date range. View total hours summary across test cases and click <strong>Save as Excel</strong> to download a clean UTF-8 <code>.csv</code> report.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NAVIGATIONS */}
          {activeTab === 'navigations' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">3. UI Navigation Map & Views</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-semibold text-slate-800">Nav 1: Header Bar & Storage Sync</div>
                  <p className="text-slate-500">Located at the top of the app. Click the storage badge to link or re-connect local JSON files.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-semibold text-slate-800">Nav 2: Quick Notes Section</div>
                  <p className="text-slate-500">Split view featuring 1-click info chips on the left and workspace notes on the right.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-semibold text-slate-800">Nav 3: Toolbar & Filter Controls</div>
                  <p className="text-slate-500">Add E2E record button, search bar, creation date filter, and expand/collapse toggles.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-semibold text-slate-800">Nav 4: E2E Record Cards & Customer Table</div>
                  <p className="text-slate-500">Drag handles, status selector, customer row inputs, quick copy buttons, and extra notes.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-semibold text-slate-800">Nav 5: Settings & Column Manager Modal</div>
                  <p className="text-slate-500">Tabs for Columns & Formatting, Statuses, Profile & Fonts, Copy Template, Storage & Sync.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-semibold text-slate-800">Nav 6: Reports & Analytics Modal</div>
                  <p className="text-slate-500">Daily/Weekly/Custom filtering, total hours summary badge, and Save as Excel export button.</p>
                </div>
              </div>

              <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-700 font-medium">Want high-fidelity visual screenshot diagrams?</span>
                <button
                  type="button"
                  onClick={handleDownloadGuide}
                  className="px-3 py-1.5 bg-[#1a73e8] text-white rounded-lg font-semibold hover:bg-[#1557b0] transition-colors cursor-pointer"
                >
                  Download Full Guide (.html)
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: STORAGE */}
          {activeTab === 'storage' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">4. How Data is Saved & Architecture</h3>

              <div className="space-y-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-slate-900">Tier 1: Local Browser Cache (IndexedDB)</div>
                  <p className="text-slate-600">
                    All updates are saved automatically to the browser's local <code>IndexedDB</code> database (Database: <code>E2EManagerDB</code>, Store: <code>cache</code>). Data persists even if the browser tab is closed.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-slate-900">Tier 2: Live File System Disk Sync (File System Access API)</div>
                  <p className="text-slate-600">
                    Click <strong>Settings &gt; Storage & Data &gt; Create Sync File</strong> or <strong>Open Existing File</strong> to connect directly to a physical <code>.json</code> file on your computer hard drive. All edits auto-sync after an 800ms debounce interval.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="font-bold text-slate-900">Tier 3: Export, Backup & Disaster Recovery</div>
                  <p className="text-slate-600">
                    • <strong>Export JSON View:</strong> Downloads <code>E2E_TestData.json</code>.<br />
                    • <strong>Create Timestamp Backup:</strong> Downloads <code>E2E_TestData_Backup_YYYY-MM-DD.json</code>.<br />
                    • <strong>Import JSON File:</strong> Loads and normalizes previously exported JSON files.<br />
                    • <strong>Clear Data / Factory Reset:</strong> Safely clear records or restore defaults.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: FAQ & SHORTCUTS */}
          {activeTab === 'faq' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">5. Keyboard Shortcuts & FAQs</h3>

              <div className="space-y-2">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">Add New E2E Record</span>
                    <p className="text-slate-500">Shortcut key to instantly append a record card</p>
                  </div>
                  <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-mono text-xs font-bold text-slate-800 shadow-2xs">
                    Ctrl + N / Cmd + N
                  </kbd>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">Copy Table Cell Value</span>
                    <p className="text-slate-500">Hover mouse over cell and click copy icon</p>
                  </div>
                  <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-mono text-xs font-bold text-slate-800 shadow-2xs">
                    Cell Copy Click
                  </kbd>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">Reorder Card Sequence</span>
                    <p className="text-slate-500">Click and drag vertical grip handle on card header</p>
                  </div>
                  <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-mono text-xs font-bold text-slate-800 shadow-2xs">
                    Drag & Drop
                  </kbd>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="text-slate-500 text-[11px] font-medium hidden sm:block">
            Document format: HTML5 &bull; Standalone & Offline Ready
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-200/60 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Close Guide
            </button>
            <button
              onClick={handleDownloadGuide}
              className="px-5 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Guide (.html)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
