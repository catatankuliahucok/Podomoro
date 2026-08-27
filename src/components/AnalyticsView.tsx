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
  Cpu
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
      logs,
      tasks,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `podomoro_telemetry_${todayStr}.json`;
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
      {/* Header Card (Execution Telemetry) */}
      <div className="bg-white dark:bg-[#141B2D] rounded-2xl p-5 border border-slate-200 dark:border-[#283248] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#283248]">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#24C789] animate-pulse" />
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{t.analytics}</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1F2942] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#283248]">
                  TELEMETRY
                </span>
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              // REAL-TIME FOCUS EXECUTION METRICS & WORKFLOW STATS
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportData}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#1F2942] hover:bg-slate-200 dark:hover:bg-[#283554] text-slate-700 dark:text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-[#283248] cursor-pointer"
              title={t.exportData}
            >
              <Download className="w-3.5 h-3.5 text-[#FF6D5A]" />
              <span>{t.exportData} (.json)</span>
            </button>
          </div>
        </div>

        {/* 4-Grid Key Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          {/* Today Focus */}
          <div className="p-3.5 rounded-xl bg-[#FF6D5A]/10 border border-[#FF6D5A]/25">
            <div className="flex items-center justify-between text-[#FF6D5A] mb-1">
              <span className="text-xs font-mono font-bold uppercase">{t.todayFocus}</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
              {todayFocusMinutes} <span className="text-xs font-normal text-slate-400 font-sans">m</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              {todaySessionsCount} {t.session} Nodes
            </div>
          </div>

          {/* Streak */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
            <div className="flex items-center justify-between text-amber-500 mb-1">
              <span className="text-xs font-mono font-bold uppercase">{t.streak}</span>
              <Flame className="w-4 h-4 fill-amber-500" />
            </div>
            <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
              {streak} <span className="text-xs font-normal text-slate-400 font-sans">hari</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              🔥 ACTIVE STREAK
            </div>
          </div>

          {/* Total Focus Time */}
          <div className="p-3.5 rounded-xl bg-[#7E5BEF]/10 border border-[#7E5BEF]/25">
            <div className="flex items-center justify-between text-[#7E5BEF] dark:text-[#a28af7] mb-1">
              <span className="text-xs font-mono font-bold uppercase">Total Time</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
              {totalFocusHours} <span className="text-xs font-normal text-slate-400 font-sans">jam</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              {pomodoroLogs.length} total cycles
            </div>
          </div>

          {/* Completed Tasks */}
          <div className="p-3.5 rounded-xl bg-[#24C789]/10 border border-[#24C789]/25">
            <div className="flex items-center justify-between text-[#24C789] mb-1">
              <span className="text-xs font-mono font-bold uppercase">{t.summaryDone}</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-xl font-mono font-black text-slate-900 dark:text-white">
              {totalCompletedTasks} <span className="text-xs font-normal text-slate-400 font-sans">nodes</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              dari {tasks.length} total queue
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Bar Chart Section */}
      <div className="bg-white dark:bg-[#141B2D] rounded-2xl p-5 border border-slate-200 dark:border-[#283248] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#FF6D5A]" />
              <span>{t.weeklyChart}</span>
            </h3>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              // DAILY EXECUTION DURATION IN MINUTES
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0E1322] p-1 rounded-xl text-xs font-mono font-semibold border border-slate-200 dark:border-[#283248]">
            <button
              onClick={() => setTimeRange(7)}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                timeRange === 7
                  ? 'bg-white dark:bg-[#1F2942] text-[#FF6D5A] shadow-xs ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              7 D
            </button>
            <button
              onClick={() => setTimeRange(14)}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                timeRange === 14
                  ? 'bg-white dark:bg-[#1F2942] text-[#FF6D5A] shadow-xs ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              14 D
            </button>
            <button
              onClick={() => setTimeRange(30)}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                timeRange === 30
                  ? 'bg-white dark:bg-[#1F2942] text-[#FF6D5A] shadow-xs ring-1 ring-black/5 dark:ring-white/10'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              30 D
            </button>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="h-56 flex items-end justify-between gap-1.5 sm:gap-3 pt-6 pb-2 px-2 border-b border-slate-100 dark:border-[#283248]">
          {dailyStats.map((item, idx) => {
            const heightPercent = Math.max(8, Math.round((item.focusMinutes / maxMinutesInChart) * 100));
            const isToday = item.dateString === todayStr;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 absolute -top-10 bg-[#0E1322] border border-[#283248] text-white text-[10px] font-mono font-bold py-1 px-2 rounded-lg shadow-xl pointer-events-none transition-opacity whitespace-nowrap z-20">
                  {item.focusMinutes}m • {item.completedSessions} sessions ({item.dateString})
                </div>

                {/* Bar Value text if > 0 */}
                {item.focusMinutes > 0 && (
                  <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                    {item.focusMinutes}m
                  </span>
                )}

                {/* Animated Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full max-w-[36px] rounded-t-xl transition-all duration-500 ${
                    item.focusMinutes > 0
                      ? isToday
                        ? 'bg-[#FF6D5A] shadow-md shadow-[#FF6D5A]/30'
                        : 'bg-[#FF6D5A]/50 hover:bg-[#FF6D5A]/80'
                      : 'bg-slate-100 dark:bg-[#1F2942]'
                  }`}
                />

                {/* Date Label */}
                <span
                  className={`text-[10px] font-mono truncate w-full text-center ${
                    isToday ? 'font-bold text-[#FF6D5A]' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {formatDateLabel(item.dateString)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Session History Log */}
      <div className="bg-white dark:bg-[#141B2D] rounded-2xl p-5 border border-slate-200 dark:border-[#283248] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#7E5BEF]" />
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              {t.sessionHistory}
            </h3>
          </div>

          {logs.length > 0 && (
            <button
              onClick={() => {
                if (confirm(t.resetStatsConfirm)) {
                  onResetLogs();
                }
              }}
              className="text-xs font-mono text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.resetStats}</span>
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 text-center py-6">
            {t.noHistory}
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
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200/60 dark:border-[#283248] text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">
                      {log.mode === 'pomodoro' ? '🍅' : log.mode === 'shortBreak' ? '☕' : '🌙'}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white font-mono">
                        {log.mode === 'pomodoro'
                          ? log.taskTitle || t.pomodoro
                          : log.mode === 'shortBreak'
                          ? t.shortBreak
                          : t.longBreak}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400">
                        {log.dateString} • {timeString}
                      </p>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-md bg-[#FF6D5A]/15 text-[#FF6D5A] font-mono font-bold text-[11px] border border-[#FF6D5A]/30">
                    +{log.durationMinutes}m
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

