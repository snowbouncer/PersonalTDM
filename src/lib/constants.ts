import { ColumnConfig, AppData, StatusOption } from '../types';

export const DEFAULT_TEMPLATE = `E2E ID : {E2E_ID}\nInfo   : {INFO}\nStatus : {STATUS}\nDate   : {DATE}\n\n{TABLE}`;

export const DEFAULT_STATUSES: StatusOption[] = [
  { id: 'status_open', name: 'Open', color: '#5f6368', bgColor: '#f1f3f4' },
  { id: 'status_in_progress', name: 'In Progress', color: '#b06000', bgColor: '#fef7e0' },
  { id: 'status_failed', name: 'Failed', color: '#c5221f', bgColor: '#fce8e6' },
  { id: 'status_passed', name: 'Passed', color: '#137333', bgColor: '#e6f4ea' },
];

export const BASE_COLUMNS: ColumnConfig[] = [
  { id: 'customerType', name: 'Cust type', visible: true, copyable: true, isCustom: false, width: 110, align: 'left' },
  { id: 'customerNumber', name: 'Cust Num', visible: true, copyable: true, isCustom: false, width: 120, align: 'left' },
  { id: 'cvr', name: 'CVR / CPR', visible: true, copyable: true, isCustom: false, width: 110, align: 'left' },
  { id: 'address', name: 'Address', visible: true, copyable: true, isCustom: false, width: 220, align: 'left' },
  { id: 'quote', name: 'Quote', visible: true, copyable: true, isCustom: false, width: 90, align: 'left' },
  { id: 'lid', name: 'LID/Phone No', visible: true, copyable: true, isCustom: false, width: 130, align: 'left' },
  { id: 'order', name: 'Order No', visible: true, copyable: true, isCustom: false, width: 110, align: 'left' },
  { id: 'tlo', name: 'TLO', visible: true, copyable: true, isCustom: false, width: 120, align: 'left' },
];

export const DEFAULT_DATA: AppData = {
  settings: {
    profileName: '',
    fontSizes: {
      header: 16,
      quickCopy: 11,
      tableHeader: 11,
      tableFields: 11,
      general: 12,
      buttons: 11,
    },
    notes: [
      "Customer Created",
      "Invoice Generated",
      "Provision Completed",
      "Billing Verified",
      "Check documentation: https://google.com"
    ],
    globalNotes: "",
    notesHeight: "90px",
    statuses: DEFAULT_STATUSES,
    fields: [
      { id: 'f_install', name: 'Installation Date', visible: true },
      { id: 'f_comment', name: 'Comments', visible: true }
    ],
    columns: [
      ...BASE_COLUMNS,
      { id: 'f_install', name: 'Installation Date', visible: true, copyable: true, isCustom: true, width: 140, align: 'center' },
      { id: 'f_comment', name: 'Comments', visible: true, copyable: true, isCustom: true, width: 160, align: 'left' }
    ],
    copyTemplate: DEFAULT_TEMPLATE,
    templateHistory: [DEFAULT_TEMPLATE],
    colWidths: {
      'customerType': 110,
      'customerNumber': 120,
      'cvr': 110,
      'address': 220,
      'quote': 90,
      'lid': 130,
      'order': 110,
      'tlo': 120,
      'f_install': 140,
      'f_comment': 160
    }
  },
  records: []
};
