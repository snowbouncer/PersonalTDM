import React, { useState, useEffect, useRef } from 'react';
import { Edit2, Save, Copy, ExternalLink, Info as InfoIcon, Link as LinkIcon, FileText } from 'lucide-react';
import { extractUrls, formatUrl } from '../lib/storage';

interface QuickNotesProps {
  notes: string[];
  globalNotes?: string;
  notesHeight: string;
  onUpdateNotes: (newNotes: string[], newHeight?: string) => void;
  onUpdateGlobalNotes: (text: string) => void;
  onUpdateNotesHeight?: (newHeight: string) => void;
  onCopyText: (text: string) => void;
}

export const QuickNotes: React.FC<QuickNotesProps> = ({
  notes,
  globalNotes = '',
  notesHeight,
  onUpdateNotes,
  onUpdateGlobalNotes,
  onUpdateNotesHeight,
  onCopyText,
}) => {
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [infoEditText, setInfoEditText] = useState('');

  const infoRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  // Sync both containers to notesHeight prop whenever it changes
  useEffect(() => {
    const h = notesHeight || '90px';
    if (infoRef.current && infoRef.current.style.height !== h) {
      infoRef.current.style.height = h;
    }
    if (notesRef.current && notesRef.current.style.height !== h) {
      notesRef.current.style.height = h;
    }
  }, [notesHeight]);

  // Handle box height adjustments via ResizeObserver so both boxes stay same size and persist
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;

    let saveTimer: NodeJS.Timeout;
    let isProgrammatic = false;

    const observer = new ResizeObserver((entries) => {
      if (isProgrammatic) return;

      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        const h = target.offsetHeight;
        if (h >= 35) {
          const heightStr = `${h}px`;

          isProgrammatic = true;
          if (target === infoRef.current && notesRef.current) {
            notesRef.current.style.height = heightStr;
          } else if (target === notesRef.current && infoRef.current) {
            infoRef.current.style.height = heightStr;
          }

          requestAnimationFrame(() => {
            isProgrammatic = false;
          });

          if (onUpdateNotesHeight) {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(() => {
              onUpdateNotesHeight(heightStr);
            }, 300);
          }
        }
      }
    });

    if (infoRef.current) observer.observe(infoRef.current);
    if (notesRef.current) observer.observe(notesRef.current);

    return () => {
      clearTimeout(saveTimer);
      observer.disconnect();
    };
  }, [onUpdateNotesHeight]);

  const handleToggleInfoEdit = () => {
    if (isEditingInfo) {
      // Save Info
      const lines = infoEditText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      onUpdateNotes(lines);
      setIsEditingInfo(false);
    } else {
      // Open Info edit mode
      setInfoEditText(notes.join('\n'));
      setIsEditingInfo(true);
    }
  };

  const handleOpenLink = (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanUrl = formatUrl(url);
    if (cleanUrl) {
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex-shrink-0">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 w-full">
        {/* Left Column (50%): Info Section */}
        <div className="flex flex-col min-w-0 max-w-full">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <InfoIcon className="w-3.5 h-3.5 text-[#1a73e8]" />
              <span>Info</span>
            </div>
            <button
              onClick={handleToggleInfoEdit}
              style={{ fontSize: 'var(--fs-buttons, 11px)' }}
              className="p-1.5 text-[#1a73e8] bg-blue-50 hover:bg-blue-100 active:bg-blue-200 border border-blue-200 rounded-md transition-colors cursor-pointer"
              title={isEditingInfo ? "Save Info" : "Edit Info"}
            >
              {isEditingInfo ? (
                <Save className="w-3.5 h-3.5" />
              ) : (
                <Edit2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Resizable Info Container */}
          <div
            ref={infoRef}
            style={{ height: notesHeight || '90px', minHeight: '45px', maxHeight: '35vh' }}
            className="relative border border-slate-200 rounded-lg p-1.5 bg-slate-50/50 resize-y overflow-y-auto overflow-x-hidden flex flex-col min-w-0 max-w-full"
          >
            {isEditingInfo ? (
              <textarea
                value={infoEditText}
                onChange={(e) => setInfoEditText(e.target.value)}
                placeholder="Type quick info snippets, customer references, or URLs (e.g. https://portal.company.com)..."
                className="w-full flex-1 min-h-0 p-2 border-0 focus:outline-hidden bg-white rounded text-xs font-mono text-slate-800 leading-relaxed resize-none shadow-inner min-w-0 max-w-full break-all"
                autoFocus
              />
            ) : (
              <div className="space-y-1 flex-1 min-h-0 min-w-0 max-w-full">
                {notes.length === 0 ? (
                  <div className="text-xs text-slate-400 italic p-2 text-center">
                    No info items found. Click "Edit Info" to add snippets or links.
                  </div>
                ) : (
                  notes.map((note, index) => {
                    const urls = extractUrls(note);
                    const hasUrl = urls.length > 0;

                    return (
                      <div
                        key={index}
                        className="group flex items-center justify-between gap-2 px-2.5 py-1 rounded-md bg-white border border-slate-100 hover:border-slate-300 hover:bg-blue-50/40 transition-colors text-xs min-w-0 max-w-full"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {hasUrl ? (
                            <LinkIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                          )}

                          <span className="truncate text-slate-700 font-medium font-sans min-w-0 flex-1 break-all">
                            {note}
                          </span>
                        </div>

                        {/* Actions for Info Line */}
                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
                          {hasUrl && (
                            <button
                              onClick={(e) => handleOpenLink(urls[0], e)}
                              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors cursor-pointer"
                              title={`Open ${urls[0]} in new tab`}
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open Link</span>
                            </button>
                          )}

                          <button
                            onClick={() => onCopyText(note)}
                            className="p-1 rounded text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Copy text to clipboard"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (50%): Notes Section */}
        <div className="flex flex-col min-w-0 max-w-full">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <FileText className="w-3.5 h-3.5 text-[#1a73e8]" />
              <span>Notes</span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">Auto-saved workspace notes</span>
          </div>

          {/* Full Resizable Text Area for Notes */}
          <textarea
            ref={notesRef}
            value={globalNotes}
            onChange={(e) => onUpdateGlobalNotes(e.target.value)}
            placeholder="Type general notes, scratchpad info, or instructions here..."
            style={{ height: notesHeight || '90px', minHeight: '45px', maxHeight: '35vh' }}
            className="w-full p-2 border border-slate-200 rounded-lg focus:outline-hidden text-xs text-slate-800 leading-relaxed resize-y font-sans shadow-2xs bg-white min-w-0 max-w-full break-all"
          />
        </div>
      </div>
    </div>
  );
};
