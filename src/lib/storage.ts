import { AppData, ColumnConfig, CustomFieldDef } from '../types';
import { BASE_COLUMNS, DEFAULT_DATA, DEFAULT_TEMPLATE, DEFAULT_STATUSES } from './constants';

const DB_NAME = 'E2EManagerDB';
const DB_VERSION = 2;

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e: any) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('config')) db.createObjectStore('config');
      if (!db.objectStoreNames.contains('cache')) db.createObjectStore('cache');
    };
    req.onsuccess = (e: any) => resolve(e.target.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getIDBValue<T>(storeName: string, key: string): Promise<T | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function setIDBValue<T>(storeName: string, key: string, val: T): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(val, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("IDB Set Error:", err);
  }
}

/**
 * Ensures backward compatibility by constructing or upgrading the `settings.columns` array.
 * Works seamlessly if older JSON data is loaded or if custom fields are missing.
 */
export function normalizeAppData(data: any): AppData {
  if (!data || typeof data !== 'object') {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  const result: AppData = {
    settings: {
      profileName: data.settings?.profileName || '',
      fontSizes: {
        header: data.settings?.fontSizes?.header || 16,
        quickCopy: data.settings?.fontSizes?.quickCopy || 11,
        tableHeader: data.settings?.fontSizes?.tableHeader || 11,
        tableFields: data.settings?.fontSizes?.tableFields || 11,
        general: data.settings?.fontSizes?.general || 12,
      },
      notes: Array.isArray(data.settings?.notes) ? data.settings.notes : DEFAULT_DATA.settings.notes,
      globalNotes: typeof data.settings?.globalNotes === 'string' ? data.settings.globalNotes : '',
      notesHeight: data.settings?.notesHeight || '90px',
      statuses: Array.isArray(data.settings?.statuses) && data.settings.statuses.length > 0
        ? data.settings.statuses
        : DEFAULT_STATUSES,
      fields: Array.isArray(data.settings?.fields) ? data.settings.fields : [],
      columns: [],
      copyTemplate: data.settings?.copyTemplate || DEFAULT_TEMPLATE,
      templateHistory: Array.isArray(data.settings?.templateHistory) && data.settings.templateHistory.length > 0
        ? data.settings.templateHistory
        : [DEFAULT_TEMPLATE],
      colWidths: data.settings?.colWidths || {},
    },
    records: Array.isArray(data.records) ? data.records : [],
  };

  // Build robust columns configuration
  let existingColumns: ColumnConfig[] = Array.isArray(data.settings?.columns) ? data.settings.columns : [];

  // If no columns are defined in file, build from base columns + settings.fields
  if (existingColumns.length === 0) {
    const baseMap = new Map<string, ColumnConfig>(BASE_COLUMNS.map(c => [c.id, { ...c }]));
    
    // Custom fields from old data structure
    const customCols: ColumnConfig[] = (result.settings.fields || []).map((f: CustomFieldDef) => ({
      id: f.id,
      name: f.name,
      visible: f.visible !== false,
      copyable: true,
      isCustom: true,
      width: result.settings.colWidths[f.id] || 130,
      align: 'left'
    }));

    existingColumns = [...Array.from(baseMap.values()), ...customCols];
  } else {
    // Ensure all BASE_COLUMNS exist in existingColumns (if missing, append them)
    const colIds = new Set(existingColumns.map(c => c.id));
    BASE_COLUMNS.forEach(baseCol => {
      if (!colIds.has(baseCol.id)) {
        existingColumns.push({ ...baseCol });
        colIds.add(baseCol.id);
      }
    });

    // Ensure all settings.fields custom fields exist
    (result.settings.fields || []).forEach(f => {
      if (!colIds.has(f.id)) {
        existingColumns.push({
          id: f.id,
          name: f.name,
          visible: f.visible !== false,
          copyable: true,
          isCustom: true,
          width: result.settings.colWidths[f.id] || 130,
          align: 'left'
        });
        colIds.add(f.id);
      }
    });
  }

  // Ensure default widths & alignments for every column
  result.settings.columns = existingColumns.map(col => ({
    ...col,
    width: col.width || result.settings.colWidths[col.id] || result.settings.colWidths[col.name] || 120,
    align: col.align || 'left',
    visible: col.visible !== false,
    copyable: col.copyable !== false,
  }));

  // Ensure records have valid structure & sequence
  result.records = result.records.map((r, idx) => ({
    id: r.id || `e2e_${Math.random().toString(36).substr(2, 9)}`,
    date: r.date || new Date().toISOString().split('T')[0],
    sequence: typeof r.sequence === 'number' ? r.sequence : idx,
    e2eId: r.e2eId || '',
    info: r.info || '', // Default Info field
    status: r.status || 'Open', // Default Status field
    notes: r.notes || '',
    customers: Array.isArray(r.customers)
      ? r.customers.map(c => ({
          ...c,
          id: c.id || `c_${Math.random().toString(36).substr(2, 9)}`,
          customFields: c.customFields || {},
        }))
      : [{ id: `c_${Math.random().toString(36).substr(2, 9)}`, customFields: {} }],
  }));

  return result;
}

export function extractUrls(text: string): string[] {
  if (!text) return [];
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
  const matches = text.match(urlRegex);
  return matches || [];
}

export function formatUrl(url: string): string {
  if (!url) return '';
  let clean = url.trim();
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = 'https://' + clean;
  }
  return clean;
}
