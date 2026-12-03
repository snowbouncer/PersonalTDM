import React, { useState } from 'react';
import {
  X,
  FileBarChart,
  Calendar,
  CalendarDays,
  CalendarRange,
  Download,
  Copy,
  Check,
  Clock,
  FileSpreadsheet
} from 'lucide-react';
import { E2ERecord } from '../types';

interface ReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: E2ERecord[];
  onShowToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

type ReportType = 'daily' | 'weekly' | 'custom';

export const ReportsModal: React.FC<ReportsModalProps> = ({
  isOpen,
  onClose,
  records,
  onShowToast
}) => {
  if (!isOpen) return null;

  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [reportType, setReportType] = useState<ReportType>('daily');
  const [dailyDate, setDailyDate] = useState<string>(getTodayStr());
  const [weeklyDate, setWeeklyDate] = useState<string>(getTodayStr());
  const [startDate, setStartDate] = useState<string>(getTodayStr());
  const [endDate, setEndDate] = useState<string>(getTodayStr());

  const [generatedReport, setGeneratedReport] = useState<{
    title: string;
    periodLabel: string;
    records: E2ERecord[];
    totalHours: number;
  } | null>(null);

  const [copied, setCopied] = useState(false);

  // Helper function to calculate Sunday to Saturday week range from any given date
  const getWeekRange = (dateStr: string) => {
    if (!dateStr) return { start: '', end: '', startFormatted: '', endFormatted: '' };
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);

    const dayOfWeek = dt.getDay(); // 0 is Sunday, 6 is Saturday
    const sun = new Date(dt);
    sun.setDate(dt.getDate() - dayOfWeek);

    const sat = new Date(sun);
    sat.setDate(sun.getDate() + 6);

    const formatYMD = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    return {
      start: formatYMD(sun),
      end: formatYMD(sat),
      startFormatted: sun.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      endFormatted: sat.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    };
  };

  const isGenerateEnabled = () => {
    if (reportType === 'daily') return Boolean(dailyDate);
    if (reportType === 'weekly') return Boolean(weeklyDate);
    if (reportType === 'custom') return Boolean(startDate && endDate && startDate <= endDate);
    return false;
  };

  const handleGenerateReport = () => {
    if (!isGenerateEnabled()) return;

    let filtered: E2ERecord[] = [];
    let title = '';
    let periodLabel = '';

    if (reportType === 'daily') {
      filtered = records.filter((r) => r.date === dailyDate);
      title = `Daily Report`;
      periodLabel = `For ${dailyDate}`;
    } else if (reportType === 'weekly') {
      const range = getWeekRange(weeklyDate);
      filtered = records.filter((r) => r.date >= range.start && r.date <= range.end);
      title = `Weekly Report`;
      periodLabel = `For Week ${range.start} to ${range.end} (Sun - Sat)`;
    } else if (reportType === 'custom') {
      filtered = records.filter((r) => r.date >= startDate && r.date <= endDate);
      title = `Custom Period Report`;
      periodLabel = `For ${startDate} to ${endDate}`;
    }

    // Sort by date ascending
    filtered.sort((a, b) => a.date.localeCompare(b.date));

    // Calculate total hours
    const total = filtered.reduce((acc, rec) => {
      const val = parseFloat(rec.timeSpent ? String(rec.timeSpent) : '0');
      return acc + (isNaN(val) ? 0 : val);
    }, 0);

    setGeneratedReport({
      title,
      periodLabel,
      records: filtered,
      totalHours: total,
    });
  };

  const handleCopyAll = () => {
    if (!generatedReport) return;

    let text = `${generatedReport.title} - ${generatedReport.periodLabel}\n`;
    text += `Hours Summary: ${generatedReport.totalHours.toFixed(2)} Hours\n\n`;
    text += `E2E ID\tDate\tStatus\tTime Spent (in Hrs)\tInfo\n`;

    generatedReport.records.forEach((r) => {
      const e2eId = r.e2eId || '-';
      const date = r.date || '-';
      const status = r.status || 'Open';
      const spent = r.timeSpent !== undefined && r.timeSpent !== '' ? r.timeSpent : '0';
      const info = (r.info || '-').replace(/[\r\n\t]/g, ' ');

      text += `${e2eId}\t${date}\t${status}\t${spent}\t${info}\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      if (onShowToast) onShowToast('Report copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleExportExcel = () => {
    if (!generatedReport) return;

    let csv = `"${generatedReport.title} - ${generatedReport.periodLabel}"\n`;
    csv += `"Hours Summary: ${generatedReport.totalHours.toFixed(2)} Hours"\n\n`;
    csv += `"E2E ID","Date","Status","Time Spent (in Hrs)","Info"\n`;

    generatedReport.records.forEach((r) => {
      const e2eId = (r.e2eId || '-').replace(/"/g, '""');
      const date = (r.date || '-').replace(/"/g, '""');
      const status = (r.status || 'Open').replace(/"/g, '""');
      const spent = r.timeSpent !== undefined && r.timeSpent !== '' ? r.timeSpent : '0';
      const info = (r.info || '-').replace(/"/g, '""').replace(/[\r\n]/g, ' ');

      csv += `"${e2eId}","${date}","${status}","${spent}","${info}"\n`;
    });

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filenameSafe = generatedReport.periodLabel
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_');
    a.download = `Report_${filenameSafe}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    if (onShowToast) onShowToast('Excel/CSV Report saved to downloads!', 'success');
  };

  const weekRange = getWeekRange(weeklyDate);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-[1200px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-[#1a73e8] border border-blue-100">
              <FileBarChart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-800">Generate E2E Report</h2>
              <p className="text-xs text-slate-500">Filter records, view hours spent summary, and export to Excel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Report Type Selector Tabs */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Select Report Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setReportType('daily')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-all ${
                  reportType === 'daily'
                    ? 'bg-blue-50 border-[#1a73e8] text-[#1a73e8] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Daily Report</span>
              </button>

              <button
                type="button"
                onClick={() => setReportType('weekly')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-all ${
                  reportType === 'weekly'
                    ? 'bg-blue-50 border-[#1a73e8] text-[#1a73e8] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                <span>Weekly Report</span>
              </button>

              <button
                type="button"
                onClick={() => setReportType('custom')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-all ${
                  reportType === 'custom'
                    ? 'bg-blue-50 border-[#1a73e8] text-[#1a73e8] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CalendarRange className="w-4 h-4" />
                <span>Custom Period</span>
              </button>
            </div>
          </div>

          {/* Date Picker Configurations */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            {reportType === 'daily' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                  Select Date:
                </label>
                <input
                  type="date"
                  value={dailyDate}
                  onChange={(e) => setDailyDate(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-hidden focus:border-[#1a73e8]"
                />
              </div>
            )}

            {reportType === 'weekly' && (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                    Select Any Date in Week:
                  </label>
                  <input
                    type="date"
                    value={weeklyDate}
                    onChange={(e) => setWeeklyDate(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-hidden focus:border-[#1a73e8]"
                  />
                </div>
                {weeklyDate && (
                  <p className="text-xs text-blue-700 font-medium bg-blue-50/80 p-2 rounded-md border border-blue-100 inline-block">
                    Week Range (Sun - Sat): <span className="font-bold">{weekRange.start}</span> to{' '}
                    <span className="font-bold">{weekRange.end}</span>
                  </p>
                )}
              </div>
            )}

            {reportType === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Date:
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-hidden focus:border-[#1a73e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date:
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-hidden focus:border-[#1a73e8]"
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-200/80 flex justify-end">
              <button
                type="button"
                disabled={!isGenerateEnabled()}
                onClick={handleGenerateReport}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-xs ${
                  isGenerateEnabled()
                    ? 'bg-[#1a73e8] hover:bg-blue-700 text-white cursor-pointer active:scale-95'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <FileBarChart className="w-4 h-4" />
                <span>Generate Report</span>
              </button>
            </div>
          </div>

          {/* Generated Report Output Section */}
          {generatedReport && (
            <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-xs space-y-4 animate-in fade-in duration-200">
              {/* Report Title & Summary Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    {generatedReport.title} {generatedReport.periodLabel}
                  </h3>
                  <span className="text-xs text-slate-500">
                    Total E2E Records Found: {generatedReport.records.length}
                  </span>
                </div>

                {/* Hours Summary Badge */}
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-2xs">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>Hours Summary: {generatedReport.totalHours.toFixed(2)} Hours</span>
                </div>
              </div>

              {/* Report Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-[300px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                    <tr>
                      <th className="px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200 text-center">E2E ID</th>
                      <th className="px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200 text-center">Date</th>
                      <th className="px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200 text-center">Status</th>
                      <th className="px-3.5 py-2 font-semibold text-slate-700 border-r border-slate-200 text-center">Time Spent (in Hrs)</th>
                      <th className="px-3.5 py-2 font-semibold text-slate-700 text-center">Info</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {generatedReport.records.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3.5 py-6 text-center text-slate-500 italic">
                          No matching records found for this selected period.
                        </td>
                      </tr>
                    ) : (
                      generatedReport.records.map((r) => {
                        const spentNum = parseFloat(r.timeSpent ? String(r.timeSpent) : '0');
                        const displaySpent = isNaN(spentNum) ? '0' : spentNum.toFixed(2);
                        return (
                          <tr key={r.id} className="hover:bg-slate-50/80">
                            <td className="px-3.5 py-2 font-medium text-slate-800 border-r border-slate-200">
                              {r.e2eId || '-'}
                            </td>
                            <td className="px-3.5 py-2 text-slate-600 border-r border-slate-200">
                              {r.date || '-'}
                            </td>
                            <td className="px-3.5 py-2 border-r border-slate-200">
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                                {r.status || 'Open'}
                              </span>
                            </td>
                            <td className="px-3.5 py-2 font-semibold text-slate-800 text-right border-r border-slate-200">
                              {displaySpent}
                            </td>
                            <td className="px-3.5 py-2 text-slate-600 max-w-[200px] truncate">
                              {r.info || '-'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Export Action Controls */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 active:bg-slate-300 rounded-xl text-xs font-semibold transition-colors border border-slate-200 shadow-2xs cursor-pointer"
                  title="Copy formatted table and summary to clipboard"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy All'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white active:bg-emerald-800 rounded-xl text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                  title="Export and download report as Excel/CSV file"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Save as Excel</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
