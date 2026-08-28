import React, { useState } from 'react';
import { 
  BarChart3, 
  Flame, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  RotateCcw, 
  Download,
  Calendar,
  Activity,
  Terminal,
  Cpu,
  Radio,
  Layers,
  Zap
} from 'lucide-react';
import { FocusSessionLog, Language, Task } from '../types';
import { translations } from '../utils/translations';
import { calculateDailyStats, calculateStreak } from '../services/storageService';

interface AnalyticsViewProps {
  logs: FocusSessionLog[];
  tasks: Task[];
  onResetLogs: () => void;
  language: Language;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  logs,
  tasks,
  onResetLogs,
  language,
}) => {
  const t = translations[language];
  const [timeRange, setTimeRange] = useState<7 | 14 | 30>(7);

  const streak = calculateStreak(logs);
  const dailyStats = calculateDailyStats(logs, timeRange);

  // Today stats
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = logs.filter((l) => l.dateString === todayStr && l.mode === 'pomodoro');
  const todayFocusMinutes = todayLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const todaySessionsCount = todayLogs.length;

  // All-time stats
  const pomodoroLogs = logs.filter((l) => l.mode === 'pomodoro');
  const totalFocusMinutes = pomodoroLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);
  const totalCompletedTasks = tasks.filter((task) => task.isCompleted).length;

  // Find maximum focus minutes for chart scaling
  const maxMinutesInChart = Math.max(...dailyStats.map((d) => d.focusMinutes), 50);

  // Export JSON handler
  const handleExportData = () => {
    const data = {
      exportDate: new Date().toISOString(),
      systemArchitecture: 'Neural Matrix HUD v2.6',
      logs,
      tasks,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neural_matrix_telemetry_${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 pb-12">
      {/* Header Deck (Execution Telemetry) */}
      <div className="bg-[#050a16] p-5 border-2 border-[#13274f] hud-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#13274f]">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#00ff88] animate-ping" />
              <h2 className="text-lg sm:text-xl font-orbitron font-extrabold text-white flex items-center gap-2 text-glow-cyan">
                <span>{language === 'id' ? 'TELEMETRI BIO-NEURAL' : 'NEURAL TELEMETRY'}</span>
                <span className="text-xs font-techmono font-bold px-2 py-0.5 bg-[#02050c] text-[#00f0ff] border border-[#00f0ff]/40">
                  REAL-TIME MATRIX
                </span>
              </h2>
            </div>
            <p className="text-xs font-techmono text-slate-400 mt-1">
              // REAL-TIME FOCUS SYNAPSE METRICS & COGNITIVE LOGS
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportData}
              className="px-3.5 py-1.5 bg-[#02050c] hover:bg-[#13274f] text-[#00f0ff] hover:text-white text-xs font-techmono font-bold flex items-center gap-1.5 transition-all border border-[#00f0ff]/40 shadow-[0_0_10px_rgba(0,240,255,0.2)] cursor-pointer hud-chamfer-btn"
              title={t.exportData}
            >
              <Download className="w-3.5 h-3.5 text-[#00f0ff]" />
              <span>DUMP LOGS (.json)</span>
            </button>
          </div>
        </div>

        {/* 4-Grid Key Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          {/* Today Focus */}
          <div className="p-3.5 bg-[#02050c] border border-[#00f0ff]/40 shadow-[0_0_15px_rgba(0,240,255,0.1)]">
            <div className="flex items-center justify-between text-[#00f0ff] mb-1">
              <span className="text-[10px] font-techmono font-bold uppercase">TODAY FOCUS</span>
              <Clock className="w-4 h-4 text-[#00f0ff]" />
            </div>
            <div className="text-xl font-orbitron font-black text-white">
              {todayFocusMinutes} <span className="text-xs font-normal text-slate-400 font-techmono">min</span>
            </div>
            <div className="text-[10px] font-techmono text-slate-400 mt-0.5">
              {todaySessionsCount} SYNAPSES
            </div>
          </div>

          {/* Streak */}
          <div className="p-3.5 bg-[#02050c] border border-[#ffaa00]/40 shadow-[0_0_15px_rgba(255,170,0,0.1)]">
            <div className="flex items-center justify-between text-[#ffaa00] mb-1">
              <span className="text-[10px] font-techmono font-bold uppercase">STREAK LOCK</span>
              <Flame className="w-4 h-4 text-[#ffaa00]" />
            </div>
            <div className="text-xl font-orbitron font-black text-white">
              {streak} <span className="text-xs font-normal text-slate-400 font-techmono">DAYS</span>
            </div>
            <div className="text-[10px] font-techmono text-[#ffaa00] mt-0.5">
              ACTIVE MATRIX
            </div>
          </div>

          {/* Total Focus Time */}
          <div className="p-3.5 bg-[#02050c] border border-[#d946ef]/40 shadow-[0_0_15px_rgba(217,70,239,0.1)]">
            <div className="flex items-center justify-between text-[#d946ef] mb-1">
              <span className="text-[10px] font-techmono font-bold uppercase">TOTAL TIME</span>
              <Zap className="w-4 h-4 text-[#d946ef]" />
            </div>
            <div className="text-xl font-orbitron font-black text-white">
              {totalFocusHours} <span className="text-xs font-normal text-slate-400 font-techmono">hrs</span>
            </div>
            <div className="text-[10px] font-techmono text-slate-400 mt-0.5">
              {pomodoroLogs.length} TOTAL CYCLES
            </div>
          </div>

          {/* Completed Tasks */}
          <div className="p-3.5 bg-[#02050c] border border-[#00ff88]/40 shadow-[0_0_15px_rgba(0,255,136,0.1)]">
            <div className="flex items-center justify-between text-[#00ff88] mb-1">
              <span className="text-[10px] font-techmono font-bold uppercase">RESOLVED NODES</span>
              <CheckCircle2 className="w-4 h-4 text-[#00ff88]" />
            </div>
            <div className="text-xl font-orbitron font-black text-white">
              {totalCompletedTasks} <span className="text-xs font-normal text-slate-400 font-techmono">NODES</span>
            </div>
            <div className="text-[10px] font-techmono text-[#00ff88] mt-0.5">
              OF {tasks.length} QUEUED
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Bar Chart Section */}
      <div className="bg-[#050a16] p-5 border-2 border-[#13274f] hud-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="font-orbitron font-bold text-sm text-[#00f0ff] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#00f0ff]" />
              <span>[ SYNAPTIC_CHRONO_HISTOGRAM ]</span>
            </h3>
            <p className="text-xs font-techmono text-slate-400 mt-0.5">
              // DAILY COGNITIVE ACTIVATION DURATION IN MINUTES
            </p>
          </div>

          <div className="flex items-center gap-1 bg-[#02050c] p-1 border border-[#13274f] text-xs font-techmono font-bold">
            <button
              onClick={() => setTimeRange(7)}
              className={`px-2.5 py-1 transition-all cursor-pointer hud-chamfer-btn ${
                timeRange === 7
                  ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              7 D
            </button>
            <button
              onClick={() => setTimeRange(14)}
              className={`px-2.5 py-1 transition-all cursor-pointer hud-chamfer-btn ${
                timeRange === 14
                  ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              14 D
            </button>
            <button
              onClick={() => setTimeRange(30)}
              className={`px-2.5 py-1 transition-all cursor-pointer hud-chamfer-btn ${
                timeRange === 30
                  ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              30 D
            </button>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="h-56 flex items-end justify-between gap-1.5 sm:gap-3 pt-6 pb-2 px-2 border-b border-[#13274f] bg-[#02050c]/80">
          {dailyStats.map((item, idx) => {
            const heightPercent = Math.max(6, Math.round((item.focusMinutes / maxMinutesInChart) * 100));
            const isToday = item.dateString === todayStr;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 absolute -top-10 bg-[#02050c] border border-[#00f0ff] text-[#00f0ff] text-[10px] font-techmono font-bold py-1 px-2 shadow-[0_0_15px_rgba(0,240,255,0.3)] pointer-events-none transition-opacity whitespace-nowrap z-20">
                  {item.focusMinutes}m • {item.completedSessions} SYN ({item.dateString})
                </div>

                {/* Bar Value text if > 0 */}
                {item.focusMinutes > 0 && (
                  <span className="text-[10px] font-techmono font-bold text-[#00f0ff] mb-0.5">
                    {item.focusMinutes}m
                  </span>
                )}

                {/* Animated Sci-Fi Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full max-w-[36px] transition-all duration-500 border-t-2 ${
                    item.focusMinutes > 0
                      ? isToday
                        ? 'bg-gradient-to-t from-[#00f0ff]/20 to-[#00f0ff] border-[#00f0ff] shadow-[0_0_15px_rgba(0,240,255,0.6)]'
                        : 'bg-gradient-to-t from-[#00ff88]/20 to-[#00ff88]/80 border-[#00ff88] shadow-[0_0_10px_rgba(0,255,136,0.3)]'
                      : 'bg-[#050a16] border-[#13274f]'
                  }`}
                />

                {/* Date Label */}
                <span
                  className={`text-[9px] font-techmono truncate w-full text-center ${
                    isToday ? 'font-bold text-[#00f0ff]' : 'text-slate-500'
                  }`}
                >
                  {formatDateLabel(item.dateString)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Session History Log Console */}
      <div className="bg-[#050a16] p-5 border-2 border-[#13274f] hud-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#00f0ff]" />
            <h3 className="font-orbitron font-bold text-sm text-white">
              [ NEURAL_EXECUTION_AUDIT_LOG ]
            </h3>
          </div>

          {logs.length > 0 && (
            <button
              onClick={() => {
                if (confirm(t.resetStatsConfirm)) {
                  onResetLogs();
                }
              }}
              className="text-xs font-techmono text-[#ff2a5f] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>PURGE LOGS</span>
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <p className="text-xs font-techmono text-slate-500 text-center py-6">
            // NO TELEMETRY DATA LOGGED. INITIATE FOCUS SESSION TO RECORD.
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {[...logs].reverse().slice(0, 15).map((log) => {
              const timeString = new Date(log.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-2.5 bg-[#02050c] border border-[#13274f] text-xs font-techmono hover:border-[#00f0ff]/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 bg-[#00f0ff] rotate-45" />
                    <div>
                      <p className="font-bold text-white font-chakra text-sm">
                        {log.mode === 'pomodoro'
                          ? log.taskTitle || 'SYNAPTIC FOCUS'
                          : log.mode === 'shortBreak'
                          ? 'RECHARGE'
                          : 'DEEP CYCLE'}
                      </p>
                      <p className="text-[10px] font-techmono text-slate-400">
                        {log.dateString} // {timeString}
                      </p>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 bg-[#00f0ff]/10 text-[#00f0ff] font-techmono font-bold text-xs border border-[#00f0ff]/40">
                    +{log.durationMinutes}M
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};


