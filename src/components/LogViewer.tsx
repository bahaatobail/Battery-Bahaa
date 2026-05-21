/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { History, Trash2, CheckCircle, Settings, User } from 'lucide-react';
import { ActivityLog } from '../types';

interface LogViewerProps {
  logs: ActivityLog[];
  onClear: () => void;
}

export function LogViewer({ logs, onClear }: LogViewerProps) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-150 p-3.5 shadow-2xs flex flex-col h-full" id="activity-logger-panel">
      <div className="flex items-center justify-between mb-2 flex-shrink-0" id="logger-header">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-zinc-50 rounded-lg border border-zinc-100 text-zinc-600">
            <History className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-900 tracking-tight">Active Trace Log</h3>
          </div>
        </div>
        <button
          onClick={onClear}
          className="cursor-pointer text-[10px] flex items-center gap-1 px-2 py-1 text-zinc-500 hover:text-red-500 hover:bg-rose-50 border border-zinc-150 hover:border-rose-100 rounded-lg transition-colors font-medium"
          id="clear-logs-btn"
        >
          <Trash2 className="w-3" />
          <span>Clear Logs</span>
        </button>
      </div>

      {/* Logs Scroll Arena */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 scrollbar-thin" id="logs-scroll-area">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-zinc-300 py-12">
            <History className="w-10 h-10 stroke-1.5 mb-2 rotate-12 opacity-80" />
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Audit trail empty</p>
            <p className="text-[11px] text-zinc-400 max-w-[200px] mt-1 leading-normal">
              Adjust any slider or switch above to see efficiency increments.
            </p>
          </div>
        ) : (
          logs.map((log) => {
            const isSystem = log.type === 'system';
            const isSuccess = log.type === 'success';

            return (
              <div
                key={log.id}
                className={`text-slate-800 text-[11px] md:text-xs p-3 rounded-2xl border flex items-start gap-2.5 transition-colors ${
                  isSuccess
                    ? 'bg-emerald-50/50 border-emerald-100/50'
                    : isSystem
                    ? 'bg-zinc-50/70 border-zinc-100/50'
                    : 'bg-zinc-50/50 border-zinc-100/50'
                }`}
                id={`log-item-${log.id}`}
              >
                {/* Visual Label Icon */}
                <div className="flex-shrink-0 mt-0.5">
                  {isSuccess ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  ) : isSystem ? (
                    <Settings className="w-3.5 h-3.5 text-zinc-400" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-zinc-500" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-zinc-800">
                      {isSuccess ? 'System Sync' : isSystem ? 'Optimizer Engine' : 'User Setting'}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 bg-zinc-100/50 px-1.5 py-0.5 rounded-sm">
                      {log.timestamp}
                    </span>
                  </div>
                  <p className="text-zinc-600 mt-1 font-sans leading-normal font-medium select-text">
                    {log.message}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
