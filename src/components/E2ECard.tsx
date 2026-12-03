import React, { useState } from 'react';
import {
  GripVertical,
  Folder,
  ExternalLink,
  Copy,
  Info as InfoIcon,
  Trash2,
  ChevronDown,
  ChevronRight,
  Plus,
  CopyPlus,
  ArrowUp,
  ArrowDown,
  MinusCircle,
  FileText
} from 'lucide-react';
import { ColumnConfig, CustomerRow, E2ERecord, StatusOption } from '../types';
import { formatUrl } from '../lib/storage';
import { DEFAULT_STATUSES } from '../lib/constants';

interface E2ECardProps {
  record: E2ERecord;
  columns: ColumnConfig[];
  statuses?: StatusOption[];
  onUpdateRecord: (updated: E2ERecord) => void;
  onDeleteRecord: (id: string) => void;
  onDuplicateRecord?: (id: string) => void;
  onMoveRecord?: (id: string, direction: 'up' | 'down') => void;
  onCopyE2E: (record: E2ERecord) => void;
  onCopyText: (text: string) => void;
  onResizeColumn: (colId: string, width: number) => void;
  isDragging?: boolean;
  onDragStart?: (e: React.DragEvent, id: string) => void;
  onDragOver?: (e: React.DragEvent, id: string) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent, targetId: string) => void;
}

export const E2ECard: React.FC<E2ECardProps> = ({
  record,
  columns,
  statuses = DEFAULT_STATUSES,
  onUpdateRecord,
  onDeleteRecord,
  onDuplicateRecord,
  onMoveRecord,
  onCopyE2E,
  onCopyText,
  onResizeColumn,
  isDragging,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
}) => {
  const isExpanded = record.isExpanded === true;
  const [showExtraNotes, setShowExtraNotes] = useState(false);
  const [e2eWidth, setE2eWidth] = useState<number>(() => record.e2eIdWidth || 350);
  const [infoWidth, setInfoWidth] = useState<number>(() => record.infoWidth || 160);

  const toggleExpanded = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onUpdateRecord({
      ...record,
      isExpanded: !isExpanded,
    });
  };

  React.useEffect(() => {
    if (record.e2eIdWidth && record.e2eIdWidth !== e2eWidth) setE2eWidth(record.e2eIdWidth);
    if (record.infoWidth && record.infoWidth !== infoWidth) setInfoWidth(record.infoWidth);
  }, [record.e2eIdWidth, record.infoWidth]);

  const handleMouseDownHeaderResize = (
    e: React.MouseEvent,
    field: 'e2eIdWidth' | 'infoWidth',
    currentWidth: number,
    setWidthState: React.Dispatch<React.SetStateAction<number>>
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startW = currentWidth;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(80, Math.min(800, startW + delta));
      setWidthState(newWidth);
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const delta = upEvent.clientX - startX;
      const finalWidth = Math.max(80, Math.min(800, startW + delta));
      onUpdateRecord({
        ...record,
        [field]: finalWidth,
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const visibleColumns = columns.filter((c) => c.visible !== false);
  const availableStatuses = statuses && statuses.length > 0 ? statuses : DEFAULT_STATUSES;
  const currentStatusName = record.status || 'Open';
  const activeStatusObj = availableStatuses.find((st) => st.name.toLowerCase() === currentStatusName.toLowerCase()) || availableStatuses[0];

  const handleFieldChange = (field: keyof E2ERecord, value: any) => {
    onUpdateRecord({
      ...record,
      [field]: value,
    });
  };

  const handleCustomerCellChange = (
    rowId: string,
    col: ColumnConfig,
    value: string
  ) => {
    const updatedCustomers = record.customers.map((cust) => {
      if (cust.id !== rowId) return cust;

      if (!col.isCustom) {
        return {
          ...cust,
          [col.id]: value,
        };
      } else {
        return {
          ...cust,
          customFields: {
            ...(cust.customFields || {}),
            [col.id]: value,
          },
        };
      }
    });

    onUpdateRecord({
      ...record,
      customers: updatedCustomers,
    });
  };

  const handleAddRow = () => {
    const newRow: CustomerRow = {
      id: `c_${Math.random().toString(36).substr(2, 9)}`,
      customFields: {},
    };
    onUpdateRecord({
      ...record,
      customers: [...record.customers, newRow],
    });
  };

  const handleDuplicateRow = (rowId: string) => {
    const idx = record.customers.findIndex((c) => c.id === rowId);
    if (idx === -1) return;

    const source = record.customers[idx];
    const cloned: CustomerRow = JSON.parse(JSON.stringify(source));
    cloned.id = `c_${Math.random().toString(36).substr(2, 9)}`;

    const updated = [...record.customers];
    updated.splice(idx + 1, 0, cloned);

    onUpdateRecord({
      ...record,
      customers: updated,
    });
  };

  const handleDeleteRow = (rowId: string) => {
    if (record.customers.length <= 1) {
      if (!confirm("Are you sure you want to delete the last row?")) return;
    }
    const updated = record.customers.filter((c) => c.id !== rowId);
    onUpdateRecord({
      ...record,
      customers: updated,
    });
  };

  const handleOpenExternal = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!val) return;
    const url = formatUrl(val);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // Helper to read customer cell value
  const getCellValue = (cust: CustomerRow, col: ColumnConfig): string => {
    if (!col.isCustom) {
      return cust[col.id] || '';
    }
    return (cust.customFields || {})[col.id] || '';
  };

  // Column Resizing logic
  const handleMouseDownResize = (e: React.MouseEvent, col: ColumnConfig) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = col.width || 120;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(50, startWidth + delta);
      onResizeColumn(col.id, newWidth);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div
      data-id={record.id}
      onDragOver={(e) => onDragOver?.(e, record.id)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop?.(e, record.id)}
      className={`bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden shrink-0 ${
        isDragging ? 'opacity-50 ring-2 ring-blue-500' : ''
      }`}
    >
      {/* Card Header Bar */}
      <div
        onClick={toggleExpanded}
        className="px-3.5 py-2.5 bg-gradient-to-r from-slate-50 to-blue-50/20 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 cursor-pointer select-none"
      >
        <div className="flex items-center gap-2 flex-1 min-w-[320px]">
          {/* Drag Handle */}
          <span
            draggable
            onDragStart={(e) => onDragStart?.(e, record.id)}
            onClick={(e) => e.stopPropagation()}
            className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-200/60"
            title="Drag to reorder card sequence"
          >
            <GripVertical className="w-4 h-4" />
          </span>

          <Folder className="w-4 h-4 text-[#1a73e8] shrink-0" />

          {/* Resizable E2E ID Input Field */}
          <div
            style={{ width: `${e2eWidth}px` }}
            className="relative flex items-center shrink-0 group/resize"
          >
            <input
              type="text"
              value={record.e2eId}
              onChange={(e) => handleFieldChange('e2eId', e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="E2E ID..."
              className="w-full pr-5 pl-2 py-1 text-xs font-semibold text-slate-800 bg-white/80 hover:bg-white focus:bg-white border border-slate-300 focus:border-[#1a73e8] rounded-md focus:outline-hidden transition-colors shadow-2xs"
            />
            {record.e2eId && (
              <button
                onClick={(e) => handleOpenExternal(record.e2eId, e)}
                className="absolute right-2 p-0.5 text-slate-400 hover:text-blue-600 rounded"
                title="Open E2E ID as link in new tab"
              >
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
            {/* Drag Resizer Handle */}
            <div
              onMouseDown={(e) => handleMouseDownHeaderResize(e, 'e2eIdWidth', e2eWidth, setE2eWidth)}
              onClick={(e) => e.stopPropagation()}
              className="absolute -right-1 top-0 w-2.5 h-full cursor-col-resize z-20 hover:bg-blue-500 rounded transition-colors"
              title="Drag right/left to adjust E2E ID width"
            />
          </div>

          {/* Resizable Info Field Beside E2E ID */}
          <div
            style={{ width: `${infoWidth}px`, maxWidth: '50vw' }}
            className="relative flex items-center shrink-0 group/resize ml-1"
          >
            <input
              type="text"
              value={record.info || ''}
              onChange={(e) => handleFieldChange('info', e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="Info..."
              className="w-full pr-5 pl-2 py-1 text-xs font-medium text-slate-700 bg-white/80 hover:bg-white focus:bg-white border border-slate-300 focus:border-[#1a73e8] rounded-md focus:outline-hidden transition-colors shadow-2xs"
            />
            {record.info && (
              <button
                onClick={(e) => handleOpenExternal(record.info || '', e)}
                className="absolute right-2 p-0.5 text-slate-400 hover:text-blue-600 rounded"
                title="Open Info link in new tab"
              >
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
            {/* Drag Resizer Handle */}
            <div
              onMouseDown={(e) => handleMouseDownHeaderResize(e, 'infoWidth', infoWidth, setInfoWidth)}
              onClick={(e) => e.stopPropagation()}
              className="absolute -right-1 top-0 w-2.5 h-full cursor-col-resize z-20 hover:bg-blue-500 rounded transition-colors"
              title="Drag right/left to adjust Info width"
            />
          </div>

          {/* Date Pill Input */}
          <div onClick={(e) => e.stopPropagation()} className="shrink-0">
            <input
              type="date"
              value={record.date}
              onChange={(e) => handleFieldChange('date', e.target.value)}
              className="px-2.5 py-0.5 bg-blue-50 border border-blue-200 rounded-full text-[11px] font-semibold text-[#1a73e8] hover:bg-blue-100 focus:outline-hidden cursor-pointer transition-colors shadow-2xs"
            />
          </div>

          {/* Status Dropdown Pill */}
          <div onClick={(e) => e.stopPropagation()} className="shrink-0">
            <select
              value={currentStatusName}
              onChange={(e) => handleFieldChange('status', e.target.value)}
              style={{
                color: activeStatusObj?.color || '#5f6368',
                backgroundColor: activeStatusObj?.bgColor || '#f1f3f4',
                borderColor: activeStatusObj?.color ? `${activeStatusObj.color}40` : '#dadce0',
              }}
              className="px-2.5 py-0.5 border rounded-full text-[11px] font-semibold cursor-pointer focus:outline-hidden transition-colors shadow-2xs"
            >
              {availableStatuses.map((st) => (
                <option
                  key={st.id}
                  value={st.name}
                  style={{ color: st.color, backgroundColor: st.bgColor }}
                >
                  {st.name}
                </option>
              ))}
            </select>
          </div>

          {/* Time Spent Field */}
          <div onClick={(e) => e.stopPropagation()} className="shrink-0 flex items-center gap-1">
            <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">Time:</span>
            <input
              type="text"
              value={record.timeSpent ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
                  handleFieldChange('timeSpent', val);
                }
              }}
              placeholder="Hours"
              title="Time Spent (Hours)"
              className="w-16 px-2 py-0.5 text-[11px] font-semibold text-slate-800 bg-white/90 hover:bg-white focus:bg-white border border-slate-300 focus:border-[#1a73e8] rounded-md focus:outline-hidden transition-colors shadow-2xs text-center"
            />
          </div>
        </div>

        {/* Card Header Actions */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 shrink-0"
        >
          {onDuplicateRecord && (
            <button
              onClick={() => onDuplicateRecord(record.id)}
              className="p-1.5 text-slate-600 hover:text-[#1a73e8] hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-lg transition-colors cursor-pointer"
              title="Duplicate E2E Record"
            >
              <CopyPlus className="w-3.5 h-3.5 text-[#1a73e8]" />
            </button>
          )}

          {onMoveRecord && (
            <>
              <button
                onClick={() => onMoveRecord(record.id, 'up')}
                className="p-1.5 text-slate-600 hover:text-[#1a73e8] hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-lg transition-colors cursor-pointer"
                title="Move E2E Up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onMoveRecord(record.id, 'down')}
                className="p-1.5 text-slate-600 hover:text-[#1a73e8] hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-lg transition-colors cursor-pointer"
                title="Move E2E Down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <button
            onClick={() => onCopyE2E(record)}
            style={{ fontSize: 'var(--fs-buttons, 11px)' }}
            className="inline-flex items-center gap-1 px-2.5 py-1 font-medium text-[#1a73e8] bg-white border border-blue-200 hover:bg-blue-50 rounded-lg shadow-2xs transition-colors cursor-pointer"
            title="Copy formatted Markdown table"
          >
            <Copy className="w-3.5 h-3.5 text-[#1a73e8]" />
            <span>Copy</span>
          </button>

          <button
            onClick={() => setShowExtraNotes(!showExtraNotes)}
            className={`p-1.5 rounded-lg border text-xs font-medium transition-colors ${
              showExtraNotes || record.notes
                ? 'bg-amber-50 text-amber-700 border-amber-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="Toggle Extra Notes drawer"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onDeleteRecord(record.id)}
            className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer"
            title="Delete this entire E2E record"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleExpanded}
            className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg transition-colors cursor-pointer"
            title={isExpanded ? "Collapse E2E record" : "Expand E2E record"}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Card Table & Body Area */}
      {isExpanded && (
        <div className="p-0">
          <div className="overflow-x-auto w-full">
            {/* Table with crisp theme grid lines */}
            <table className="w-full border-collapse table-fixed text-xs">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-300">
                  {visibleColumns.map((col) => (
                    <th
                      key={col.id}
                      style={{ width: `${col.width || 120}px` }}
                      className={`relative px-2.5 py-2 text-slate-700 font-semibold border-r border-slate-300 select-none text-${col.align || 'left'}`}
                    >
                      <div className="truncate">{col.name}</div>
                      {/* Column Resizer Handle */}
                      <div
                        onMouseDown={(e) => handleMouseDownResize(e, col)}
                        className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-blue-500/50 active:bg-blue-600 transition-colors z-10"
                      />
                    </th>
                  ))}
                  <th className="w-16 px-2 py-2 text-center text-slate-500 font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {record.customers.map((cust) => (
                  <tr
                    key={cust.id}
                    className="group hover:bg-blue-50/30 transition-colors"
                  >
                    {visibleColumns.map((col) => {
                      const val = getCellValue(cust, col);
                      const alignClass =
                        col.align === 'center'
                          ? 'text-center'
                          : col.align === 'right'
                          ? 'text-right'
                          : 'text-left';

                      return (
                        <td
                          key={col.id}
                          className="px-1.5 py-1 border-r border-slate-200 relative vertical-middle"
                        >
                          <div className="relative flex items-center w-full">
                            <input
                              type="text"
                              value={val}
                              onChange={(e) =>
                                handleCustomerCellChange(cust.id, col, e.target.value)
                              }
                              className={`w-full px-1.5 py-1 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-[#1a73e8] rounded-md focus:outline-hidden text-slate-800 transition-colors ${alignClass}`}
                            />
                            {/* Hover Copy Cell Button */}
                            {val && (
                              <button
                                onClick={() => onCopyText(val)}
                                className="absolute right-1 opacity-0 group-hover:opacity-100 p-1 bg-white border border-slate-200 text-[#1a73e8] hover:bg-blue-50 rounded shadow-2xs transition-all cursor-pointer"
                                title="Copy cell value"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      );
                    })}

                    {/* Row Actions */}
                    <td className="px-1 py-1 text-center align-middle">
                      <div className="flex items-center justify-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDuplicateRow(cust.id)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Duplicate this row"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRow(cust.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                          title="Delete this row"
                        >
                          <MinusCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row Bar */}
          <div className="p-2 bg-slate-50 border-t border-slate-200 flex justify-center">
            <button
              onClick={handleAddRow}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-blue-50 text-[#1a73e8] border border-blue-200 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Customer Row</span>
            </button>
          </div>
        </div>
      )}

      {/* Extra Notes Expandable Drawer */}
      {showExtraNotes && (
        <div className="p-3 bg-amber-50/40 border-t border-amber-200/80">
          <div className="text-[11px] font-semibold text-amber-800 mb-1 flex items-center gap-1">
            <InfoIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>Extra Info / Notes</span>
          </div>
          <textarea
            value={record.notes || ''}
            onChange={(e) => handleFieldChange('notes', e.target.value)}
            placeholder="Type extra notes, steps, passwords, or instructions for this E2E test data..."
            className="w-full h-16 p-2 bg-white border border-amber-200 focus:border-amber-400 rounded-lg text-xs text-slate-800 focus:outline-hidden resize-y shadow-2xs font-mono"
          />
        </div>
      )}
    </div>
  );
};
