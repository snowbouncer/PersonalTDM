import React from 'react';
import { Plus, Search, Calendar, FilterX, X, ChevronsUpDown, ChevronRight } from 'lucide-react';

interface ToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  dateFilter: string;
  onDateChange: (value: string) => void;
  onClearFilters: () => void;
  onAddE2E: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchTerm,
  onSearchChange,
  dateFilter,
  onDateChange,
  onClearFilters,
  onAddE2E,
  onExpandAll,
  onCollapseAll,
}) => {
  return (
    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
      {/* Primary Action Button & Expand/Collapse All */}
      <div className="flex items-center gap-2">
        <button
          onClick={onAddE2E}
          style={{ fontSize: 'var(--fs-buttons, 11px)' }}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1a73e8] hover:bg-[#1557b0] active:bg-[#104896] text-white font-semibold rounded-lg shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer"
          title="Add New E2E Record (Shortcut: Ctrl+N)"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add E2E Record</span>
        </button>

        <button
          onClick={onExpandAll}
          style={{ fontSize: 'var(--fs-buttons, 11px)' }}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-700 font-medium border border-slate-300 rounded-lg shadow-2xs transition-all cursor-pointer"
          title="Expand All E2E Records"
        >
          <ChevronsUpDown className="w-3.5 h-3.5 text-slate-600" />
          <span>Expand All</span>
        </button>

        <button
          onClick={onCollapseAll}
          style={{ fontSize: 'var(--fs-buttons, 11px)' }}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-700 font-medium border border-slate-300 rounded-lg shadow-2xs transition-all cursor-pointer"
          title="Collapse All E2E Records"
        >
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span>Collapse All</span>
        </button>
      </div>

      {/* Filter Controls Group */}
      <div className="flex items-center flex-wrap gap-2.5 flex-1 max-w-2xl justify-end">
        {/* Main Search Bar */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by E2E ID, Info, Address, Cust Num..."
            className="w-full pl-9 pr-8 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#1a73e8] focus:ring-2 focus:ring-blue-100 transition-all shadow-2xs"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Date Filter */}
        <div className="relative">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
            className="pl-3 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-hidden focus:border-[#1a73e8] focus:ring-2 focus:ring-blue-100 shadow-2xs cursor-pointer"
            title="Filter records by creation date"
          />
        </div>

        {/* Clear Filters Button */}
        {(searchTerm || dateFilter) && (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-300 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
            title="Clear all active filters"
          >
            <FilterX className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden sm:inline">Clear Filters</span>
          </button>
        )}
      </div>
    </div>
  );
};
