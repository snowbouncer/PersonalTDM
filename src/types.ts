/**
 * Types definition for E2E Test Data Manager
 */

export type ColumnAlignment = 'left' | 'center' | 'right';

export interface ColumnConfig {
  id: string;         // e.g. 'customerType', 'customerNumber', 'cvr', 'address', 'quote', 'lid', 'order', 'tlo' or 'f_123456'
  name: string;       // Header display name
  visible: boolean;   // Whether column is rendered in table
  isCustom: boolean;  // True if user-created custom field
  width?: number;     // Width in px
  align?: ColumnAlignment; // Cell alignment ('left', 'center', 'right')
  copyable?: boolean; // Whether column is included in {TABLE} copy template output
}

export interface CustomFieldDef {
  id: string;
  name: string;
  visible: boolean;
}

export interface CustomerRow {
  id: string;
  customerType?: string;
  customerNumber?: string;
  cvr?: string;
  address?: string;
  quote?: string;
  lid?: string;
  order?: string;
  tlo?: string;
  customFields?: Record<string, string>;
  [key: string]: any;
}

export interface StatusOption {
  id: string;
  name: string;
  color: string;       // Text color
  bgColor: string;     // Background color
}

export interface E2ERecord {
  id: string;
  date: string;
  sequence: number;
  e2eId: string;
  info?: string;      // Info field beside E2E ID
  status?: string;    // Status dropdown field
  timeSpent?: string | number; // Time Spent in hours (up to 2 decimals)
  notes?: string;     // Extra info notes at bottom of card
  isExpanded?: boolean; // Whether record card is expanded or collapsed
  e2eIdWidth?: number;
  infoWidth?: number;
  customers: CustomerRow[];
}

export interface FontSizes {
  header: number;
  quickCopy: number;
  tableHeader: number;
  tableFields: number;
  general: number;
  buttons?: number;
}

export interface AppSettings {
  profileName: string;
  fontSizes: FontSizes;
  notes: string[];        // Info notes list
  globalNotes?: string;   // Full text field notes
  notesHeight: string;
  statuses?: StatusOption[]; // Customizable status list
  fields: CustomFieldDef[]; // Deprecated field list kept for backward compatibility
  columns: ColumnConfig[];  // Enhanced re-orderable column configurations
  copyTemplate: string;
  templateHistory: string[];
  colWidths: Record<string, number>;
}

export interface AppData {
  settings: AppSettings;
  records: E2ERecord[];
}
