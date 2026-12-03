import React, { useState } from 'react';
import {
  X,
  User,
  Sliders,
  Columns3,
  Copy,
  HardDrive,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Download,
  Upload,
  RefreshCw,
  AlertTriangle,
  FileCheck,
  Sparkles,
  Tag,
  Code
} from 'lucide-react';
import { AppSettings, ColumnAlignment, ColumnConfig, StatusOption } from '../types';
import { DEFAULT_TEMPLATE, DEFAULT_STATUSES } from '../lib/constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
  storageInfo: string;
  onCreateSyncFile: () => void;
  onOpenSyncFile: () => void;
  onExportJson: (isBackup: boolean) => void;
  onImportJson: (file: File) => void;
  onClearDataOnly: () => void;
  onFullReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  storageInfo,
  onCreateSyncFile,
  onOpenSyncFile,
  onExportJson,
  onImportJson,
  onClearDataOnly,
  onFullReset,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'columns' | 'statuses' | 'template' | 'storage'>('columns');
  const [localSettings, setLocalSettings] = useState<AppSettings>(() => JSON.parse(JSON.stringify(settings)));

  // Ensure default statuses exist
  const currentStatuses = localSettings.statuses && localSettings.statuses.length > 0
    ? localSettings.statuses
    : DEFAULT_STATUSES;

  // Update local settings when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setLocalSettings(JSON.parse(JSON.stringify(settings)));
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleFontSizeChange = (key: keyof AppSettings['fontSizes'], val: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      fontSizes: {
        ...prev.fontSizes,
        [key]: Math.max(8, Math.min(32, val || 10)),
      },
    }));
  };

  // Column reordering & configuration
  const handleMoveColumn = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= localSettings.columns.length) return;

    const updatedCols = [...localSettings.columns];
    const temp = updatedCols[index];
    updatedCols[index] = updatedCols[targetIdx];
    updatedCols[targetIdx] = temp;

    setLocalSettings((prev) => ({
      ...prev,
      columns: updatedCols,
    }));
  };

  const handleUpdateColumn = (colId: string, updates: Partial<ColumnConfig>) => {
    setLocalSettings((prev) => ({
      ...prev,
      columns: prev.columns.map((c) => (c.id === colId ? { ...c, ...updates } : c)),
    }));
  };

  const handleAddCustomField = () => {
    const newId = `f_${Math.random().toString(36).substr(2, 9)}`;
    const newCol: ColumnConfig = {
      id: newId,
      name: 'New Custom Field',
      visible: true,
      isCustom: true,
      width: 140,
      align: 'left',
    };

    setLocalSettings((prev) => ({
      ...prev,
      columns: [...prev.columns, newCol],
      fields: [...prev.fields, { id: newId, name: newCol.name, visible: true }],
    }));
  };

  const handleDeleteColumn = (colId: string) => {
    const col = localSettings.columns.find((c) => c.id === colId);
    if (!col) return;

    if (!col.isCustom) {
      alert("Base columns cannot be permanently removed, but you can hide them using the toggle visibility eye button.");
      return;
    }

    if (confirm(`Are you sure you want to delete custom field "${col.name}"?`)) {
      setLocalSettings((prev) => ({
        ...prev,
        columns: prev.columns.filter((c) => c.id !== colId),
        fields: prev.fields.filter((f) => f.id !== colId),
      }));
    }
  };

  const handleAddStatus = () => {
    const newStatus: StatusOption = {
      id: `status_${Math.random().toString(36).substr(2, 9)}`,
      name: 'New Status',
      color: '#3b82f6',
      bgColor: '#eff6ff',
    };
    setLocalSettings((prev) => ({
      ...prev,
      statuses: [...(prev.statuses && prev.statuses.length > 0 ? prev.statuses : DEFAULT_STATUSES), newStatus],
    }));
  };

  const handleUpdateStatus = (statusId: string, updates: Partial<StatusOption>) => {
    setLocalSettings((prev) => {
      const list = prev.statuses && prev.statuses.length > 0 ? prev.statuses : DEFAULT_STATUSES;
      return {
        ...prev,
        statuses: list.map((st) => (st.id === statusId ? { ...st, ...updates } : st)),
      };
    });
  };

  const handleDeleteStatus = (statusId: string) => {
    const list = localSettings.statuses && localSettings.statuses.length > 0 ? localSettings.statuses : DEFAULT_STATUSES;
    if (list.length <= 1) {
      alert('You must keep at least one status option.');
      return;
    }
    setLocalSettings((prev) => ({
      ...prev,
      statuses: list.filter((st) => st.id !== statusId),
    }));
  };

  const handleSaveTemplateHistory = () => {
    const current = localSettings.copyTemplate;
    if (current && !localSettings.templateHistory.includes(current)) {
      setLocalSettings((prev) => ({
        ...prev,
        templateHistory: [...prev.templateHistory, current],
      }));
    }
  };

  const handleDeleteTemplateHistory = (idx: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      templateHistory: prev.templateHistory.filter((_, i) => i !== idx),
    }));
  };

  const handleInsertVar = (varName: string) => {
    setLocalSettings((prev) => ({
      ...prev,
      copyTemplate: prev.copyTemplate + varName,
    }));
  };

  const handleSaveAndClose = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  const handleFileImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Modal Dialog Box */}
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-[#1a73e8] rounded-lg border border-blue-100">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Application Settings & Column Configurations
              </h2>
              <p className="text-xs text-slate-500">
                Customize column orders, alignments, themes, copy templates, and sync preferences.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection Bar */}
        <div className="px-6 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('columns')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'columns'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <Columns3 className="w-4 h-4" />
            <span>Columns & Formatting</span>
          </button>

          <button
            onClick={() => setActiveTab('statuses')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'statuses'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Statuses</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'profile'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile & Appearance</span>
          </button>

          <button
            onClick={() => setActiveTab('template')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'template'
                ? 'border-[#1a73e8] text-[#1a73e8] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
            }`}
          >
            <Copy className="w-4 h-4" />
            <span>Copy Template</span>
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
            <span>Storage & Data</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: COLUMNS & TABLE FORMATTING */}
          {activeTab === 'columns' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50/50 p-3.5 rounded-xl border border-blue-100">
                <div>
                  <h3 className="text-xs font-semibold text-slate-800">
                    Manage & Re-order Table Columns
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Change display names, visibility, alignment, or reorder column layout without affecting JSON storage structure.
                  </p>
                </div>
                <button
                  onClick={handleAddCustomField}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1a73e8] text-white rounded-lg text-xs font-medium shadow-2xs hover:bg-[#1557b0] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Field</span>
                </button>
              </div>

              {/* Column List */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 bg-white shadow-2xs">
                {localSettings.columns.map((col, idx) => (
                  <div
                    key={col.id}
                    className="p-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                  >
                    {/* Left: Move & Visibility */}
                    <div className="flex items-center gap-2 min-w-[200px] flex-1">
                      {/* Move Controls */}
                      <div className="flex flex-col gap-0.5">
                        <button
                          disabled={idx === 0}
                          onClick={() => handleMoveColumn(idx, 'up')}
                          className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 rounded hover:bg-slate-200/50"
                          title="Move column up/left"
                        >
                          <MoveUp className="w-3 h-3" />
                        </button>
                        <button
                          disabled={idx === localSettings.columns.length - 1}
                          onClick={() => handleMoveColumn(idx, 'down')}
                          className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 rounded hover:bg-slate-200/50"
                          title="Move column down/right"
                        >
                          <MoveDown className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Visibility Toggle */}
                      <button
                        onClick={() => handleUpdateColumn(col.id, { visible: !col.visible })}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          col.visible !== false
                            ? 'bg-blue-50 border-blue-200 text-[#1a73e8]'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                        title={col.visible !== false ? 'Column Visible in Card Table' : 'Column Hidden'}
                      >
                        {col.visible !== false ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>

                      {/* Copy Template Column Toggle */}
                      <button
                        onClick={() => handleUpdateColumn(col.id, { copyable: col.copyable === false })}
                        className={`px-2 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1 ${
                          col.copyable !== false
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                        title={col.copyable !== false ? 'Column included in {TABLE} copy output' : 'Column excluded from {TABLE} copy output'}
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span className="text-[10px] hidden sm:inline">{col.copyable !== false ? 'Copy ON' : 'Copy OFF'}</span>
                      </button>

                      {/* Name Editing */}
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) => handleUpdateColumn(col.id, { name: e.target.value })}
                        className="flex-1 px-2.5 py-1 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg focus:border-[#1a73e8] focus:outline-hidden"
                      />

                      {col.isCustom && (
                        <span className="px-2 py-0.5 text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
                          Custom
                        </span>
                      )}
                    </div>

                    {/* Right: Alignment Selector & Delete */}
                    <div className="flex items-center gap-2">
                      {/* Alignment Selector */}
                      <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-slate-50 p-0.5">
                        <button
                          onClick={() => handleUpdateColumn(col.id, { align: 'left' })}
                          className={`p-1 rounded transition-colors ${
                            col.align === 'left' || !col.align
                              ? 'bg-white text-[#1a73e8] shadow-2xs font-semibold'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                          title="Align Left"
                        >
                          <AlignLeft className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleUpdateColumn(col.id, { align: 'center' })}
                          className={`p-1 rounded transition-colors ${
                            col.align === 'center'
                              ? 'bg-white text-[#1a73e8] shadow-2xs font-semibold'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                          title="Align Center"
                        >
                          <AlignCenter className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleUpdateColumn(col.id, { align: 'right' })}
                          className={`p-1 rounded transition-colors ${
                            col.align === 'right'
                              ? 'bg-white text-[#1a73e8] shadow-2xs font-semibold'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                          title="Align Right"
                        >
                          <AlignRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Delete Custom Column */}
                      {col.isCustom && (
                        <button
                          onClick={() => handleDeleteColumn(col.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Custom Field"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: STATUSES CONFIGURATION */}
          {activeTab === 'statuses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50/50 p-3.5 rounded-xl border border-blue-100">
                <div>
                  <h3 className="text-xs font-semibold text-slate-800">
                    Configure E2E Record Statuses
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Customize status names, text colors, and background colors. These populate the Status dropdown on every card.
                  </p>
                </div>
                <button
                  onClick={handleAddStatus}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1a73e8] text-white rounded-lg text-xs font-medium shadow-2xs hover:bg-[#1557b0] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Status Option</span>
                </button>
              </div>

              {/* Status List */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 bg-white shadow-2xs">
                {currentStatuses.map((st) => (
                  <div
                    key={st.id}
                    className="p-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                  >
                    {/* Status Preview Pill */}
                    <div className="flex items-center gap-2 min-w-[140px]">
                      <span
                        style={{ color: st.color, backgroundColor: st.bgColor, borderColor: `${st.color}40` }}
                        className="px-3 py-1 border rounded-full text-xs font-semibold shadow-2xs"
                      >
                        {st.name || 'Preview'}
                      </span>
                    </div>

                    {/* Status Name Edit */}
                    <div className="flex-1 min-w-[160px]">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Status Name</label>
                      <input
                        type="text"
                        value={st.name}
                        onChange={(e) => handleUpdateStatus(st.id, { name: e.target.value })}
                        className="w-full px-2.5 py-1 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg focus:border-[#1a73e8] focus:outline-hidden"
                      />
                    </div>

                    {/* Color Pickers */}
                    <div className="flex items-center gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Text Color</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={st.color}
                            onChange={(e) => handleUpdateStatus(st.id, { color: e.target.value })}
                            className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={st.color}
                            onChange={(e) => handleUpdateStatus(st.id, { color: e.target.value })}
                            className="w-18 px-1.5 py-1 text-[11px] font-mono border border-slate-300 rounded text-slate-800"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Background Color</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={st.bgColor}
                            onChange={(e) => handleUpdateStatus(st.id, { bgColor: e.target.value })}
                            className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={st.bgColor}
                            onChange={(e) => handleUpdateStatus(st.id, { bgColor: e.target.value })}
                            className="w-18 px-1.5 py-1 text-[11px] font-mono border border-slate-300 rounded text-slate-800"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteStatus(st.id)}
                        className="p-1.5 mt-4 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Status Option"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Profile Name */}
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 space-y-2">
                <label className="block text-xs font-semibold text-slate-800">
                  User Profile Name
                </label>
                <input
                  type="text"
                  value={localSettings.profileName}
                  onChange={(e) =>
                    setLocalSettings((prev) => ({ ...prev, profileName: e.target.value }))
                  }
                  placeholder="e.g. Eswar Kumar"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:border-[#1a73e8] focus:outline-hidden"
                />
                <p className="text-[11px] text-slate-500">
                  Displayed in the header bar beside the application title.
                </p>
              </div>

              {/* Font Size Settings */}
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                <h3 className="text-xs font-semibold text-slate-800">
                  UI Typography & Font Sizing (Pixels)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Header Title:</span>
                    <input
                      type="number"
                      value={localSettings.fontSizes.header}
                      onChange={(e) => handleFontSizeChange('header', parseInt(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center font-bold"
                    />
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Quick Notes:</span>
                    <input
                      type="number"
                      value={localSettings.fontSizes.quickCopy}
                      onChange={(e) => handleFontSizeChange('quickCopy', parseInt(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center font-bold"
                    />
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Table Headers:</span>
                    <input
                      type="number"
                      value={localSettings.fontSizes.tableHeader}
                      onChange={(e) => handleFontSizeChange('tableHeader', parseInt(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center font-bold"
                    />
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Table Fields:</span>
                    <input
                      type="number"
                      value={localSettings.fontSizes.tableFields}
                      onChange={(e) => handleFontSizeChange('tableFields', parseInt(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center font-bold"
                    />
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Buttons Size:</span>
                    <input
                      type="number"
                      value={localSettings.fontSizes.buttons || 11}
                      onChange={(e) => handleFontSizeChange('buttons', parseInt(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center font-bold"
                    />
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">General Text:</span>
                    <input
                      type="number"
                      value={localSettings.fontSizes.general}
                      onChange={(e) => handleFontSizeChange('general', parseInt(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COPY TEMPLATE */}
          {activeTab === 'template' && (
            <div className="space-y-4">
              <div className="bg-blue-50/50 p-3.5 rounded-xl border border-blue-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-slate-800">
                    Custom Markdown Table Output Template
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Variables available: <code className="text-blue-700 font-bold">{'{E2E_ID}'}</code>, <code className="text-blue-700 font-bold">{'{INFO}'}</code>, <code className="text-blue-700 font-bold">{'{STATUS}'}</code>, <code className="text-blue-700 font-bold">{'{DATE}'}</code>, <code className="text-blue-700 font-bold">{'{TABLE}'}</code>, <code className="text-amber-700 font-bold">{'{NOTES}'}</code>, <code className="text-amber-700 font-bold">{'{EXTRA_NOTES}'}</code>
                  </p>
                </div>
                <button
                  onClick={handleSaveTemplateHistory}
                  className="px-3 py-1.5 bg-white border border-blue-200 text-[#1a73e8] hover:bg-blue-50 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                >
                  Save Current to History
                </button>
              </div>

              {/* Configured Columns for {TABLE} Output */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-800">
                    Configured Columns for <code className="text-blue-700">{'{TABLE}'}</code> Output:
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {localSettings.columns.filter((c) => c.copyable !== false).length} of {localSettings.columns.length} columns selected
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Select which columns to copy into the Markdown table (even if additional columns are visible on screen):
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {localSettings.columns.map((col) => {
                    const isCopy = col.copyable !== false;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => handleUpdateColumn(col.id, { copyable: !isCopy })}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isCopy
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs font-semibold'
                            : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${isCopy ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template History List & Delete Controls */}
              {localSettings.templateHistory.length > 0 && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-800">
                      Saved Template History ({localSettings.templateHistory.length})
                    </label>
                    <span className="text-[11px] text-slate-500">
                      Load or delete previously saved templates
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-44 overflow-y-auto divide-y divide-slate-100 bg-white border border-slate-200 rounded-lg p-2 shadow-2xs">
                    {localSettings.templateHistory.map((tmpl, idx) => (
                      <div key={idx} className="pt-1.5 first:pt-0 flex items-center justify-between gap-2 hover:bg-slate-50 p-1 rounded transition-colors">
                        <span className="text-xs font-mono text-slate-700 truncate flex-1" title={tmpl}>
                          {tmpl.replace(/\n/g, ' ↵ ')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setLocalSettings((prev) => ({ ...prev, copyTemplate: tmpl }))}
                            className="px-2 py-0.5 text-[11px] font-semibold text-[#1a73e8] hover:bg-blue-50 border border-blue-200 rounded transition-colors cursor-pointer"
                            title="Load this template into editor"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplateHistory(idx)}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded transition-colors cursor-pointer"
                            title="Delete saved template from history"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Tag Insert Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700">Click to insert tag:</span>
                {['{E2E_ID}', '{INFO}', '{STATUS}', '{DATE}', '{TABLE}', '{NOTES}', '{EXTRA_NOTES}'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleInsertVar(tag)}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer shadow-2xs"
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              {/* Textarea Editor on Clean White Screen */}
              <textarea
                value={localSettings.copyTemplate}
                onChange={(e) =>
                  setLocalSettings((prev) => ({ ...prev, copyTemplate: e.target.value }))
                }
                rows={6}
                className="w-full p-3.5 font-mono text-xs font-medium text-slate-900 bg-white border border-slate-300 focus:border-[#1a73e8] focus:ring-2 focus:ring-blue-100 rounded-xl focus:outline-hidden shadow-2xs leading-relaxed"
                placeholder="Type copy template structure here..."
              />
            </div>
          )}

          {/* TAB 4: STORAGE & DATA MANAGEMENT */}
          {activeTab === 'storage' && (
            <div className="space-y-6">
              {/* Sync File Configuration */}
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-[#1a73e8]" />
                  <h3 className="text-xs font-semibold text-slate-800">
                    File System Sync & Connection
                  </h3>
                </div>
                <p className="text-xs text-slate-600 font-medium bg-white p-2.5 rounded-lg border border-slate-200">
                  {storageInfo}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    onClick={onCreateSyncFile}
                    className="px-3.5 py-1.5 bg-[#1a73e8] text-white hover:bg-[#1557b0] rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    Create Sync File
                  </button>
                  <button
                    onClick={onOpenSyncFile}
                    className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    Open Existing File
                  </button>
                </div>
              </div>

              {/* Import / Export JSON */}
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                <h3 className="text-xs font-semibold text-slate-800">
                  Import & Export Data
                </h3>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onExportJson(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600" />
                    <span>Export JSON View</span>
                  </button>

                  <button
                    onClick={() => onExportJson(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Export Timestamp Backup</span>
                  </button>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium shadow-2xs cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-amber-600" />
                    <span>Import JSON File</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileImportChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="p-4 border border-rose-200 rounded-xl bg-rose-50/40 space-y-3">
                <div className="flex items-center gap-2 text-rose-700 font-semibold text-xs">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Data Reset (Danger Zone)</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  <b>Clear Data Only:</b> Wipes all E2E records and quick notes. Keeps custom settings.<br />
                  <b>Full Reset:</b> Restores factory defaults and unlinks sync files.
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    onClick={onClearDataOnly}
                    className="px-3.5 py-1.5 bg-white border border-rose-300 text-rose-700 hover:bg-rose-100/60 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                  >
                    Clear Data Only
                  </button>
                  <button
                    onClick={onFullReset}
                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    Full Factory Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Developer Attribution Info Banner */}
          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 py-2.5 px-4 rounded-xl border border-slate-200">
            <Code className="w-4 h-4 text-[#1a73e8]" />
            <span>Developed by Eswar Kumar Kesarapu</span>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-200/60 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveAndClose}
            className="px-5 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white rounded-xl text-xs font-semibold shadow-2xs hover:shadow-md transition-all cursor-pointer"
          >
            Save & Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
};
