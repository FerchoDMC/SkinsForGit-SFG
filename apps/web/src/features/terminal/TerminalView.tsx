import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Send, Trash2, ShieldCheck, Loader2 } from 'lucide-react';
import { useRepositoryStore } from '../../app/store/repositoryStore.js';
import { api, TerminalExecResult } from '../../services/api.js';

interface OutputLog {
  id: string;
  command: string;
  timestamp: string;
  result?: TerminalExecResult;
  loading?: boolean;
}

const QUICK_COMMANDS = [
  'git status',
  'git log --oneline -n 10',
  'git branch -a',
  'git diff',
  'git remote -v',
  'git tag'
];

export const TerminalView: React.FC = () => {
  const { currentRepo } = useRepositoryStore();
  const [inputCommand, setInputCommand] = useState('');
  const [logs, setLogs] = useState<OutputLog[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [executing, setExecuting] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleRunCommand = async (cmdToRun?: string) => {
    const targetCmd = cmdToRun || inputCommand.trim();
    if (!targetCmd || executing) return;

    const logId = String(Date.now());
    const timestamp = new Date().toLocaleTimeString();

    const newLog: OutputLog = {
      id: logId,
      command: targetCmd,
      timestamp,
      loading: true
    };

    setLogs((prev) => [...prev, newLog]);
    setInputCommand('');
    setExecuting(true);

    if (!commandHistory.includes(targetCmd)) {
      setCommandHistory((prev) => [...prev, targetCmd]);
    }
    setHistoryIndex(-1);

    try {
      const res = await api.executeTerminalCommand(targetCmd);
      setLogs((prev) =>
        prev.map((item) => (item.id === logId ? { ...item, loading: false, result: res } : item))
      );
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setLogs((prev) =>
        prev.map((item) =>
          item.id === logId
            ? {
                ...item,
                loading: false,
                result: {
                  success: false,
                  command: targetCmd,
                  stdout: '',
                  stderr: errorMsg,
                  exitCode: 1,
                  error: errorMsg
                }
              }
            : item
        )
      );
    } finally {
      setExecuting(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleRunCommand();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx < commandHistory.length) {
        setHistoryIndex(nextIdx);
        setInputCommand(commandHistory[commandHistory.length - 1 - nextIdx] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputCommand(commandHistory[commandHistory.length - 1 - nextIdx] || '');
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInputCommand('');
      }
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono animate-fade-in pb-12">
      {/* Header */}
      <div className="border-b border-[var(--sfg-border)] pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--sfg-primary)] tracking-wider">Scoped Git Terminal</h2>
          <p className="text-xs text-[var(--sfg-muted)] mt-1">
            Execute whitelisted Git commands safely scoped to target repository <span className="text-[var(--sfg-text)] font-semibold">{currentRepo?.path || 'Not selected'}</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLogs([])}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--sfg-surface)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-xs transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-[var(--sfg-muted)]" />
            <span>Clear Buffer</span>
          </button>
        </div>
      </div>

      {/* Quick Whitelisted Command Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-[10px] text-[var(--sfg-muted)] font-bold uppercase shrink-0">Quick Commands:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            onClick={() => handleRunCommand(cmd)}
            disabled={executing || !currentRepo}
            className="px-2.5 py-1 rounded bg-[var(--sfg-surface)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-xs text-[var(--sfg-primary)] font-semibold transition shrink-0 disabled:opacity-50"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Main Terminal Window */}
      <div className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-black overflow-hidden shadow-2xl flex flex-col min-h-[480px]">
        {/* Terminal Header Bar */}
        <div className="px-4 py-2 bg-[var(--sfg-surface)] border-b border-[var(--sfg-border)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <TerminalIcon className="w-4 h-4 text-[var(--sfg-primary)]" />
            <span className="font-bold text-[var(--sfg-text)]">
              SFG Terminal — {currentRepo?.name || 'Local Session'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            <ShieldCheck className="w-3 h-3" />
            <span>SAFE SCOPED SHELL</span>
          </div>
        </div>

        {/* Terminal Output Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs font-mono">
          <div className="text-[10px] text-[var(--sfg-muted)] border-b border-white/10 pb-2">
            SFG Scoped Terminal v1.0.0 — Security Whitelist Active.
            <br />
            Allowed commands: status, log, branch, diff, show, remote, tag.
          </div>

          {logs.map((log) => (
            <div key={log.id} className="space-y-1.5">
              <div className="flex items-center gap-2 text-[var(--sfg-muted)]">
                <span className="text-emerald-400 font-bold">$</span>
                <span className="text-[var(--sfg-text)] font-bold">{log.command}</span>
                <span className="text-[9px] ml-auto opacity-50">{log.timestamp}</span>
              </div>

              {log.loading ? (
                <div className="flex items-center gap-2 text-[var(--sfg-primary)] text-xs pl-4">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing command...</span>
                </div>
              ) : log.result ? (
                <div className="pl-4 space-y-1">
                  {log.result.stdout && (
                    <pre className="text-emerald-400 whitespace-pre-wrap">{log.result.stdout}</pre>
                  )}
                  {log.result.stderr && (
                    <pre className="text-amber-400 whitespace-pre-wrap">{log.result.stderr}</pre>
                  )}
                  {log.result.error && (
                    <p className="text-red-400 font-bold">Error: {log.result.error}</p>
                  )}
                </div>
              ) : null}
            </div>
          ))}

          <div ref={bottomRef} />
        </div>

        {/* Terminal Prompt Input Line */}
        <div className="p-3 bg-[var(--sfg-surface)] border-t border-[var(--sfg-border)] flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm">$</span>
          <input
            ref={inputRef}
            type="text"
            value={inputCommand}
            onChange={(e) => setInputCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={executing || !currentRepo}
            placeholder={currentRepo ? "Type 'git status' or 'git log'..." : 'Open a repository to use terminal...'}
            className="flex-1 bg-transparent border-0 text-xs text-[var(--sfg-text)] focus:outline-none placeholder-[var(--sfg-muted)]/50 font-mono"
          />
          <button
            onClick={() => handleRunCommand()}
            disabled={executing || !inputCommand.trim() || !currentRepo}
            className="p-1.5 rounded bg-[var(--sfg-primary)] text-black font-bold text-xs hover:opacity-90 transition disabled:opacity-30"
            title="Execute"
          >
            {executing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
