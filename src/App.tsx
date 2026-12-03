/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { QuickNotes } from './components/QuickNotes';
import { Toolbar } from './components/Toolbar';
import { E2ECard } from './components/E2ECard';
import { SettingsModal } from './components/SettingsModal';
import { ReportsModal } from './components/ReportsModal';
import { UserGuideModal } from './components/UserGuideModal';
import { Snackbar, SnackbarState } from './components/Snackbar';
import { AppData, E2ERecord, CustomerRow, AppSettings } from './types';
import { DEFAULT_DATA, BASE_COLUMNS } from './lib/constants';
import {
  getIDBValue,
  setIDBValue,
  normalizeAppData,
} from './lib/storage';

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function App() {
  const [appData, setAppData] = useState<AppData>(DEFAULT_DATA);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState(() => getTodayStr());
  const [fileHandle, setFileHandle] = useState<any | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  const [syncStatus, setSyncStatus] = useState<{
    synced: boolean;
    label: string;
    isError?: boolean;
    syncing?: boolean;
  }>({
    synced: false,
    label: 'Local Storage',
  });

  const [snackbar, setSnackbar] = useState<SnackbarState>({
    show: false,
    message: '',
    type: 'info',
  });

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setSnackbar({ show: true, message, type });
    setTimeout(() => {
      setSnackbar((prev) => ({ ...prev, show: false }));
    }, 2500);
  }, []);

  // Format date helper: YYYY-MM-DD -> DD-MM-YYYY
  const formatDateToDDMMYYYY = (yyyy_mm_dd: string) => {
    if (!yyyy_mm_dd) return '';
    const parts = yyyy_mm_dd.split('-');
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : yyyy_mm_dd;
  };

  // Helper to save to linked file handle
  const saveToFileHandle = useCallback(
    async (dataToSave: AppData, handle: any) => {
      if (!handle) return;
      setSyncStatus((prev) => ({ ...prev, syncing: true, label: 'Syncing...' }));
      try {
        const writable = await handle.createWritable();
        await writable.write(JSON.stringify(dataToSave, null, 2));
        await writable.close();
        setSyncStatus({ synced: true, label: 'Synced', syncing: false });
      } catch (err) {
        console.error("File write error:", err);
        setSyncStatus({ synced: false, label: 'Save Error', isError: true, syncing: false });
      }
    },
    []
  );

  // Trigger auto-save debounce
  const triggerAutoSave = useCallback(
    (newAppData: AppData) => {
      // 1. Save to IDB cache
      setIDBValue('cache', 'appData', newAppData);

      if (!fileHandle) {
        setSyncStatus({ synced: false, label: 'Saved Locally' });
        return;
      }

      setSyncStatus((prev) => ({ ...prev, syncing: true, label: 'Syncing...' }));
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

      saveTimeoutRef.current = setTimeout(() => {
        saveToFileHandle(newAppData, fileHandle);
      }, 800);
    },
    [fileHandle, saveToFileHandle]
  );

  // Initialize app on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const cached = await getIDBValue<AppData>('cache', 'appData');
        if (cached) {
          const normalized = normalizeAppData(cached);
          setAppData(normalized);
        }

        // Try restoring persisted FileHandle
        const savedHandle = await getIDBValue<any>('config', 'fileHandle');
        if (savedHandle) {
          setFileHandle(savedHandle);
          if (typeof savedHandle.queryPermission === 'function') {
            if ((await savedHandle.queryPermission({ mode: 'readwrite' })) === 'granted') {
              const file = await savedHandle.getFile();
              const text = await file.text();
              if (text) {
                const parsed = JSON.parse(text);
                const normalized = normalizeAppData(parsed);
                setAppData(normalized);
                setIDBValue('cache', 'appData', normalized);
              }
              setSyncStatus({ synced: true, label: `Synced (${savedHandle.name})` });
            } else {
              setSyncStatus({ synced: false, label: `Click to Connect ${savedHandle.name}` });
            }
          } else {
            setSyncStatus({ synced: false, label: `Click to Connect ${savedHandle.name}` });
          }
        }
      } catch (e) {
        console.error("Initialization error:", e);
      }
    }

    loadInitialData();
  }, []);

  // Keyboard shortcut Ctrl+N / Cmd+N to add E2E record
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleAddE2E();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appData]);

  // Update root element style font variables
  useEffect(() => {
    if (appData.settings?.fontSizes) {
      const fs = appData.settings.fontSizes;
      document.documentElement.style.setProperty('--fs-header', `${fs.header || 16}px`);
      document.documentElement.style.setProperty('--fs-quick-copy', `${fs.quickCopy || 11}px`);
      document.documentElement.style.setProperty('--fs-table-header', `${fs.tableHeader || 11}px`);
      document.documentElement.style.setProperty('--fs-table-fields', `${fs.tableFields || 11}px`);
      document.documentElement.style.setProperty('--fs-general', `${fs.general || 12}px`);
      document.documentElement.style.setProperty('--fs-buttons', `${fs.buttons || 11}px`);
    }
  }, [appData.settings?.fontSizes]);

  // Actions
  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard', 'success');
    } catch {
      showToast('Copy failed', 'error');
    }
  };

  const handleAddE2E = () => {
    const today = new Date().toISOString().split('T')[0];
    const newRecord: E2ERecord = {
      id: `e2e_${Math.random().toString(36).substr(2, 9)}`,
      date: today,
      sequence: -1,
      e2eId: '',
      info: '',
      status: 'Open',
      notes: '',
      isExpanded: false,
      customers: [{ id: `c_${Math.random().toString(36).substr(2, 9)}`, customFields: {} }],
    };

    const updatedRecords = [newRecord, ...appData.records];
    const updatedData = { ...appData, records: updatedRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('New E2E Record added', 'success');
  };

  const handleExpandAll = () => {
    const updatedRecords = appData.records.map((r) => ({ ...r, isExpanded: true }));
    const updatedData: AppData = { ...appData, records: updatedRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('All records expanded', 'info');
  };

  const handleCollapseAll = () => {
    const updatedRecords = appData.records.map((r) => ({ ...r, isExpanded: false }));
    const updatedData: AppData = { ...appData, records: updatedRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('All records collapsed', 'info');
  };

  const handleUpdateRecord = (updatedRecord: E2ERecord) => {
    const updatedRecords = appData.records.map((r) =>
      r.id === updatedRecord.id ? updatedRecord : r
    );
    const updatedData = { ...appData, records: updatedRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
  };

  const handleDeleteRecord = (id: string) => {
    if (!confirm('Delete this entire E2E record?')) return;
    const updatedRecords = appData.records.filter((r) => r.id !== id);
    const updatedData = { ...appData, records: updatedRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('E2E Record deleted', 'info');
  };

  const handleDuplicateE2E = (id: string) => {
    const index = appData.records.findIndex((r) => r.id === id);
    if (index === -1) return;

    const original = appData.records[index];
    const today = new Date().toISOString().split('T')[0];

    const duplicated: E2ERecord = {
      ...JSON.parse(JSON.stringify(original)),
      id: `e2e_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      date: today,
      status: 'Open',
      customers: (original.customers || []).map((c, i) => ({
        ...JSON.parse(JSON.stringify(c)),
        id: `c_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`,
      })),
    };

    const newRecords = [...appData.records];
    newRecords.splice(index + 1, 0, duplicated);

    const updatedData = { ...appData, records: newRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast("E2E Record duplicated with today's date & Open status", 'success');
  };

  const handleMoveRecord = (id: string, direction: 'up' | 'down') => {
    const index = appData.records.findIndex((r) => r.id === id);
    if (index === -1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= appData.records.length) return;

    const newRecords = [...appData.records];
    const [moved] = newRecords.splice(index, 1);
    newRecords.splice(targetIndex, 0, moved);

    const updatedData = { ...appData, records: newRecords };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
  };

  const handleCopyE2E = (record: E2ERecord) => {
    // Use configured copy columns (copyable !== false)
    const copyCols = appData.settings.columns.filter((c) => c.copyable !== false);
    const headerNames = copyCols.map((c) => c.name);

    let mdTable = `|${headerNames.map((h) => `*${h}*`).join('|')}|\n`;

    record.customers.forEach((c) => {
      const rowValues = copyCols.map((col) => {
        let val = '';
        if (!col.isCustom) {
          val = c[col.id] ? c[col.id].toString().trim() : ' ';
        } else {
          val = (c.customFields || {})[col.id] ? (c.customFields || {})[col.id].toString().trim() : ' ';
        }
        return val || ' ';
      });
      mdTable += `|${rowValues.join('|')}|\n`;
    });

    const outputE2EId = record.e2eId || '';
    const outputInfo = record.info || '';
    const outputStatus = record.status || 'Open';
    const outputDate = formatDateToDDMMYYYY(record.date);
    const outputNotes = record.notes || '';

    let template = appData.settings.copyTemplate || DEFAULT_DATA.settings.copyTemplate;
    let finalOutput = template
      .replace(/{E2E_ID}/g, outputE2EId)
      .replace(/{INFO}/g, outputInfo)
      .replace(/{STATUS}/g, outputStatus)
      .replace(/{DATE}/g, outputDate)
      .replace(/{TABLE}/g, mdTable.trim())
      .replace(/{NOTES}/g, outputNotes)
      .replace(/{EXTRA_NOTES}/g, outputNotes)
      .replace(/{EXTRA_INFO}/g, outputNotes);

    handleCopyText(finalOutput);
  };

  const handleUpdateGlobalNotes = (newNotesText: string) => {
    const updatedData: AppData = {
      ...appData,
      settings: {
        ...appData.settings,
        globalNotes: newNotesText,
      },
    };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
  };

  const handleColumnResize = (colId: string, width: number) => {
    const updatedCols = appData.settings.columns.map((c) =>
      c.id === colId ? { ...c, width } : c
    );
    const updatedData: AppData = {
      ...appData,
      settings: {
        ...appData.settings,
        columns: updatedCols,
        colWidths: {
          ...appData.settings.colWidths,
          [colId]: width,
        },
      },
    };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
  };

  // Quick Notes update
  const handleUpdateNotes = (newNotes: string[], newHeight?: string) => {
    const updatedData: AppData = {
      ...appData,
      settings: {
        ...appData.settings,
        notes: newNotes,
        notesHeight: newHeight || appData.settings.notesHeight,
      },
    };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('Quick Notes updated', 'success');
  };

  const handleUpdateNotesHeight = (newHeight: string) => {
    if (appData.settings?.notesHeight === newHeight) return;
    const updatedData: AppData = {
      ...appData,
      settings: {
        ...appData.settings,
        notesHeight: newHeight,
      },
    };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
  };

  // Drag and Drop reordering
  const handleDragStart = (_e: React.DragEvent, id: string) => {
    setDraggedCardId(id);
  };

  const handleDragOver = (e: React.DragEvent, _id: string) => {
    e.preventDefault();
  };

  const handleDrop = (_e: React.DragEvent, targetId: string) => {
    if (!draggedCardId || draggedCardId === targetId) return;

    const fromIdx = appData.records.findIndex((r) => r.id === draggedCardId);
    const toIdx = appData.records.findIndex((r) => r.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const updated = [...appData.records];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);

    const updatedData = { ...appData, records: updated };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    setDraggedCardId(null);
    showToast('Record sequence reordered', 'info');
  };

  // Settings Save
  const handleSaveSettings = (newSettings: AppSettings) => {
    const updatedData: AppData = {
      ...appData,
      settings: newSettings,
    };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('Settings saved and applied', 'success');
  };

  // Storage Sync File Handlers
  const handleCreateSyncFile = async () => {
    try {
      if ('showSaveFilePicker' in window) {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: 'E2E_Data.json',
          types: [
            {
              description: 'JSON Files',
              accept: { 'application/json': ['.json'] },
            },
          ],
        });
        setFileHandle(handle);
        await setIDBValue('config', 'fileHandle', handle);
        await saveToFileHandle(appData, handle);
        showToast(`Sync file created: ${handle.name}`, 'success');
      } else {
        showToast('File System Access API not supported in this browser', 'error');
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        showToast('Failed to create file', 'error');
      }
    }
  };

  const handleOpenSyncFile = async () => {
    try {
      if ('showOpenFilePicker' in window) {
        const [handle] = await (window as any).showOpenFilePicker({
          types: [
            {
              description: 'JSON Files',
              accept: { 'application/json': ['.json'] },
            },
          ],
        });
        setFileHandle(handle);
        await setIDBValue('config', 'fileHandle', handle);

        const file = await handle.getFile();
        const text = await file.text();
        if (text) {
          const parsed = JSON.parse(text);
          const normalized = normalizeAppData(parsed);
          setAppData(normalized);
          setIDBValue('cache', 'appData', normalized);
        }
        setSyncStatus({ synced: true, label: `Synced (${handle.name})` });
        showToast(`Synced with ${handle.name}`, 'success');
      } else {
        showToast('File System Access API not supported in this browser', 'error');
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        showToast('Failed to open sync file', 'error');
      }
    }
  };

  const handleSyncClick = async () => {
    let handleToUse = fileHandle;
    if (!handleToUse) {
      handleToUse = await getIDBValue<any>('config', 'fileHandle');
    }

    if (handleToUse && typeof handleToUse.requestPermission === 'function') {
      try {
        const perm = await handleToUse.requestPermission({ mode: 'readwrite' });
        if (perm === 'granted') {
          setFileHandle(handleToUse);
          const file = await handleToUse.getFile();
          const text = await file.text();
          if (text) {
            const parsed = JSON.parse(text);
            const normalized = normalizeAppData(parsed);
            setAppData(normalized);
            setIDBValue('cache', 'appData', normalized);
          }
          setSyncStatus({ synced: true, label: `Synced (${handleToUse.name})` });
          showToast(`Connected & synced to ${handleToUse.name}`, 'success');
          return;
        }
      } catch (err) {
        console.error('Request permission error:', err);
      }
    }

    await handleOpenSyncFile();
  };

  // Export JSON
  const handleExportJson = (isBackup: boolean) => {
    const dataStr = JSON.stringify(appData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const now = new Date();
    const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    a.download = isBackup ? `E2E_TestData_Backup_${ts}.json` : 'E2E_TestData.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Export downloaded successfully', 'success');
  };

  // Import JSON File
  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const normalized = normalizeAppData(parsed);
      setAppData(normalized);
      triggerAutoSave(normalized);
      showToast('JSON data imported successfully', 'success');
    } catch {
      showToast('Invalid JSON file format', 'error');
    }
  };

  // Clear Data
  const handleClearDataOnly = () => {
    if (!confirm('Are you sure you want to delete all E2E records and clear Quick Notes? Settings will remain intact.')) return;
    const updatedData: AppData = {
      ...appData,
      records: [],
      settings: {
        ...appData.settings,
        notes: [],
      },
    };
    setAppData(updatedData);
    triggerAutoSave(updatedData);
    showToast('All E2E records and quick notes cleared', 'info');
  };

  // Full Factory Reset
  const handleFullReset = async () => {
    if (!confirm('WARNING: This will completely erase ALL records, settings, and restore factory defaults. Are you sure?')) return;
    const resetData = normalizeAppData(DEFAULT_DATA);
    setAppData(resetData);
    setFileHandle(null);
    await setIDBValue('config', 'fileHandle', null);
    await setIDBValue('cache', 'appData', resetData);
    setSyncStatus({ synced: false, label: 'Local Only' });
    showToast('Factory reset completed', 'info');
  };

  // Filter & Search Records (includes E2E ID, Info, Date, Notes, Customer Row values)
  const filteredRecords = appData.records.filter((r) => {
    if (dateFilter && r.date !== dateFilter) return false;

    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();

    // Search E2E ID, Info, Date, Notes
    if ((r.e2eId || '').toLowerCase().includes(term)) return true;
    if ((r.info || '').toLowerCase().includes(term)) return true;
    if ((r.notes || '').toLowerCase().includes(term)) return true;
    if ((r.date || '').toLowerCase().includes(term)) return true;

    // Search inside Customer Rows
    const custMatches = r.customers.some((c) => {
      const baseValues = Object.values(c).map((v) =>
        typeof v === 'string' ? v.toLowerCase() : ''
      );
      const customValues = Object.values(c.customFields || {}).map((v) =>
        typeof v === 'string' ? v.toLowerCase() : ''
      );
      return [...baseValues, ...customValues].some((v) => v.includes(term));
    });

    return custMatches;
  });

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {/* Header Bar */}
      <Header
        profileName={appData.settings?.profileName || ''}
        syncStatus={syncStatus}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenReports={() => setIsReportsOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onSyncClick={handleSyncClick}
        fileName={fileHandle?.name}
      />

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Quick Notes Bar */}
        <QuickNotes
          notes={appData.settings?.notes || []}
          globalNotes={appData.settings?.globalNotes || ''}
          notesHeight={appData.settings?.notesHeight || '90px'}
          onUpdateNotes={handleUpdateNotes}
          onUpdateGlobalNotes={handleUpdateGlobalNotes}
          onUpdateNotesHeight={handleUpdateNotesHeight}
          onCopyText={handleCopyText}
        />

        {/* Toolbar Bar */}
        <Toolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          dateFilter={dateFilter}
          onDateChange={setDateFilter}
          onClearFilters={() => {
            setSearchTerm('');
            setDateFilter('');
          }}
          onAddE2E={handleAddE2E}
          onExpandAll={handleExpandAll}
          onCollapseAll={handleCollapseAll}
        />

        {/* E2E Records Cards Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {filteredRecords.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center text-slate-500">
              <p className="text-sm font-medium mb-1">No E2E records found</p>
              <p className="text-xs text-slate-400 mb-4">
                {searchTerm || dateFilter
                  ? 'Try clearing active search/date filters.'
                  : "Click 'Add E2E Record' or press Ctrl+N to create your first record."}
              </p>
              <button
                onClick={handleAddE2E}
                className="px-4 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-lg shadow-2xs"
              >
                + Add E2E Record
              </button>
            </div>
          ) : (
            filteredRecords.map((record) => (
              <E2ECard
                key={record.id}
                record={record}
                columns={appData.settings?.columns || BASE_COLUMNS}
                statuses={appData.settings?.statuses}
                onUpdateRecord={handleUpdateRecord}
                onDeleteRecord={handleDeleteRecord}
                onDuplicateRecord={handleDuplicateE2E}
                onMoveRecord={handleMoveRecord}
                onCopyE2E={handleCopyE2E}
                onCopyText={handleCopyText}
                onResizeColumn={handleColumnResize}
                isDragging={draggedCardId === record.id}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              />
            ))
          )}
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={appData.settings}
        onSaveSettings={handleSaveSettings}
        storageInfo={
          fileHandle
            ? `Linked Sync File: ${fileHandle.name}`
            : 'Status: Saved locally in browser IndexedDB cache. No external file linked.'
        }
        onCreateSyncFile={handleCreateSyncFile}
        onOpenSyncFile={handleOpenSyncFile}
        onExportJson={handleExportJson}
        onImportJson={handleImportJsonFile}
        onClearDataOnly={handleClearDataOnly}
        onFullReset={handleFullReset}
      />

      {/* Reports Modal */}
      <ReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
        records={appData.records || []}
        onShowToast={showToast}
      />

      {/* User Guide Modal */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Floating Snackbar Toast */}
      <Snackbar state={snackbar} />
    </div>
  );
}
