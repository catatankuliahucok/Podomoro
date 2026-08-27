import React, { useState } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  CheckSquare,
  Circle, 
  Trash2, 
  Edit3, 
  Target, 
  Check, 
  X, 
  Clock, 
  Sparkles, 
  Tag,
  Workflow,
  Search,
  Filter,
  Play
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language, Task, TaskPriority } from '../types';
import { translations } from '../utils/translations';

interface TaskManagerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  activeTaskId: string | null;
  setActiveTaskId: (id: string | null) => void;
  language: Language;
  onSelectTaskAndFocus?: (task: Task) => void;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  setTasks,
  activeTaskId,
  setActiveTaskId,
  language,
  onSelectTaskAndFocus,
}) => {
  const t = translations[language];
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [estPomodoros, setEstPomodoros] = useState(1);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('Umum');

  const categories = ['Umum', 'Belajar', 'Pekerjaan', 'Proyek', 'Kesehatan', 'Pribadi'];

  const resetForm = () => {
    setTitle('');
    setNotes('');
    setEstPomodoros(1);
    setPriority('medium');
    setCategory('Umum');
    setIsAddingTask(false);
    setEditingTaskId(null);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsAddingTask(true);
  };

  const handleStartEdit = (task: Task) => {
    setTitle(task.title);
    setNotes(task.notes || '');
    setEstPomodoros(task.estPomodoros);
    setPriority(task.priority);
    setCategory(task.category || 'Umum');
    setEditingTaskId(task.id);
    setIsAddingTask(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTaskId) {
      // Update existing task
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                title: title.trim(),
                notes: notes.trim() || undefined,
                estPomodoros,
                priority,
                category,
              }
            : task
        )
      );
    } else {
      // Create new task
      const newTask: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title: title.trim(),
        notes: notes.trim() || undefined,
        estPomodoros,
        completedPomodoros: 0,
        isCompleted: false,
        createdAt: Date.now(),
        priority,
        category,
      };
      setTasks((prev) => [newTask, ...prev]);
      if (!activeTaskId) {
        setActiveTaskId(newTask.id);
      }
    }

    resetForm();
  };

  const handleDeleteTask = (id: string) => {
    if (confirm(t.confirmDelete)) {
      setTasks((prev) => prev.filter((task) => task.id !== id));
      if (activeTaskId === id) {
        setActiveTaskId(null);
      }
    }
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          const nextState = !task.isCompleted;
          if (nextState) {
            try {
              confetti({
                particleCount: 50,
                spread: 50,
                origin: { y: 0.7 },
              });
            } catch {
              // fallback
            }
          }
          return { ...task, isCompleted: nextState };
        }
        return task;
      })
    );
  };

  const handleIncrementPomodoro = (id: string, delta: number) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          const newCompleted = Math.max(0, task.completedPomodoros + delta);
          return { ...task, completedPomodoros: newCompleted };
        }
        return task;
      })
    );
  };

  // Filter Tasks
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active' && task.isCompleted) return false;
    if (filter === 'completed' && !task.isCompleted) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchNotes = (task.notes || '').toLowerCase().includes(q);
      const matchCategory = (task.category || '').toLowerCase().includes(q);
      return matchTitle || matchNotes || matchCategory;
    }
    return true;
  });

  const totalPomodorosEst = tasks.reduce((sum, t) => sum + t.estPomodoros, 0);
  const totalPomodorosDone = tasks.reduce((sum, t) => sum + t.completedPomodoros, 0);
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;

  const getPriorityBadge = (p: TaskPriority) => {
    switch (p) {
      case 'high':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-[#FF6D5A]/15 text-[#e64a35] dark:text-[#ff8a7a] border border-[#FF6D5A]/30">
            {t.priorityHigh}
          </span>
        );
      case 'medium':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
            {t.priorityMedium}
          </span>
        );
      case 'low':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
            {t.priorityLow}
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto pb-12">
      {/* Header & Stats Overview Bar */}
      <div className="bg-white dark:bg-[#141B2D] rounded-2xl p-5 border border-slate-200 dark:border-[#283248] shadow-xs mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#283248]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#FF6D5A] animate-pulse" />
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{t.tasks}</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1F2942] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#283248]">
                  {completedTasksCount}/{tasks.length} DONE
                </span>
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              // TASK WORKFLOW QUEUE & FOCUS MANAGER
            </p>
          </div>

          <button
            id="add-task-btn"
            onClick={handleStartAdd}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#FF6D5A]/25 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ {t.addTask}</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 text-center">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-100 dark:border-[#283248]">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">{t.summaryTasks}</span>
            <span className="text-lg font-mono font-black text-slate-900 dark:text-white">{tasks.length}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-100 dark:border-[#283248]">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">{t.summaryDone}</span>
            <span className="text-lg font-mono font-black text-[#24C789]">
              {completedTasksCount} / {tasks.length}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-100 dark:border-[#283248]">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">{t.summaryEst}</span>
            <span className="text-lg font-mono font-black text-[#FF6D5A]">
              🍅 {totalPomodorosDone}/{totalPomodorosEst} ({Math.round(totalPomodorosEst * 25 / 60)}h)
            </span>
          </div>
        </div>
      </div>

      {/* Task Creation / Edit Form Modal/Card */}
      {isAddingTask && (
        <form
          onSubmit={handleSaveTask}
          className="bg-white dark:bg-[#141B2D] rounded-3xl p-5 sm:p-6 border-2 border-[#FF6D5A]/50 shadow-xl shadow-[#FF6D5A]/10 mb-5 animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-[#283248]">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF6D5A]" />
              <span>{editingTaskId ? t.editTask : t.addTask}</span>
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                {t.taskTitle} *
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Contoh: Selesaikan konfigurasi deployment workflow"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6D5A]/40 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                {t.taskNotes}
              </label>
              <textarea
                rows={2}
                placeholder="Tambahkan parameter, link referensi, atau checklist..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6D5A]/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Est Pomodoros */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  {t.estPomodoros} (🍅 25m)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={estPomodoros}
                    onChange={(e) => setEstPomodoros(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] font-mono font-bold text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6D5A]/40"
                  />
                  <span className="text-xs font-mono text-slate-400">({estPomodoros * 25}m)</span>
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  {t.priority}
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6D5A]/40"
                >
                  <option value="high">{t.priorityHigh} (P0)</option>
                  <option value="medium">{t.priorityMedium} (P1)</option>
                  <option value="low">{t.priorityLow} (P2)</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  {t.category}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6D5A]/40"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#283248]">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1F2942] transition-colors cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white text-xs font-bold shadow-md shadow-[#FF6D5A]/25 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{t.save} Node</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        {/* Filters */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#141B2D] p-1 rounded-xl w-full sm:w-auto border border-slate-200 dark:border-[#283248]">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
              filter === 'all'
                ? 'bg-white dark:bg-[#1F2942] text-[#FF6D5A] shadow-xs ring-1 ring-black/5 dark:ring-white/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.all} ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
              filter === 'active'
                ? 'bg-white dark:bg-[#1F2942] text-[#FF6D5A] shadow-xs ring-1 ring-black/5 dark:ring-white/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.active} ({tasks.filter((t) => !t.isCompleted).length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
              filter === 'completed'
                ? 'bg-white dark:bg-[#1F2942] text-[#24C789] shadow-xs ring-1 ring-black/5 dark:ring-white/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.completed} ({completedTasksCount})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari task node..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#141B2D] border border-slate-200 dark:border-[#283248] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6D5A]/40"
          />
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="bg-white dark:bg-[#141B2D] rounded-2xl p-8 text-center border border-slate-200 dark:border-[#283248]">
            <Workflow className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {searchQuery ? 'Tidak ada tugas yang cocok dengan pencarian' : t.emptyTasks}
            </p>
            {!searchQuery && (
              <button
                onClick={handleStartAdd}
                className="mt-3 text-xs font-mono font-bold text-[#FF6D5A] hover:underline cursor-pointer"
              >
                + Tambah Task Node Baru
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isActive = activeTaskId === task.id;
            return (
              <div
                key={task.id}
                className={`relative bg-white dark:bg-[#141B2D] rounded-2xl p-4 border transition-all ${
                  isActive
                    ? 'border-[#FF6D5A] shadow-md shadow-[#FF6D5A]/10 ring-2 ring-[#FF6D5A]/20 bg-slate-50/50 dark:bg-[#182036]'
                    : 'border-slate-200 dark:border-[#283248] hover:border-slate-300 dark:hover:border-[#374567]'
                }`}
              >
                {/* Node Connector Pin */}
                <div 
                  className={`absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white dark:border-[#0E1322] ${
                    isActive ? 'bg-[#FF6D5A]' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                />

                <div className="flex items-start justify-between gap-3">
                  {/* Left: Checkbox & Content */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => handleToggleComplete(task.id)}
                      className="mt-0.5 text-slate-400 hover:text-[#24C789] transition-colors shrink-0 cursor-pointer"
                      title={task.isCompleted ? 'Batalkan Selesai' : t.markComplete}
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-[#24C789] fill-[#24C789]/20" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 hover:text-slate-600" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-sm font-bold text-slate-900 dark:text-white break-words ${
                            task.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''
                          }`}
                        >
                          {task.title}
                        </span>

                        {isActive && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-[#FF6D5A]/15 text-[#FF6D5A] border border-[#FF6D5A]/30 animate-pulse">
                            ACTIVE NODE
                          </span>
                        )}
                      </div>

                      {task.notes && (
                        <p
                          className={`text-xs text-slate-500 dark:text-slate-400 mb-2 whitespace-pre-wrap ${
                            task.isCompleted ? 'line-through opacity-70' : ''
                          }`}
                        >
                          {task.notes}
                        </p>
                      )}

                      {/* Tags & Meta info */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {getPriorityBadge(task.priority)}

                        {task.category && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#7E5BEF]/10 text-[#7E5BEF] dark:text-[#a28af7] border border-[#7E5BEF]/25">
                            <Tag className="w-3 h-3 text-[#7E5BEF]" />
                            <span>{task.category}</span>
                          </span>
                        )}

                        <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Est: {task.estPomodoros * 25}m</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Pomodoro Progress Counter & Actions */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#1F2942] px-2.5 py-1 rounded-xl border border-slate-200 dark:border-[#283248]">
                      <button
                        onClick={() => handleIncrementPomodoro(task.id, -1)}
                        disabled={task.completedPomodoros <= 0}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30 text-xs px-1 cursor-pointer"
                        title="-1 Pomodoro"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 mx-0.5">
                        🍅 {task.completedPomodoros}/{task.estPomodoros}
                      </span>
                      <button
                        onClick={() => handleIncrementPomodoro(task.id, 1)}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xs px-1 font-bold cursor-pointer"
                        title="+1 Pomodoro"
                      >
                        +
                      </button>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      {!isActive && !task.isCompleted && (
                        <button
                          onClick={() => {
                            setActiveTaskId(task.id);
                            if (onSelectTaskAndFocus) {
                              onSelectTaskAndFocus(task);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#FF6D5A]/10 hover:bg-[#FF6D5A] text-[#FF6D5A] hover:text-white text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer"
                          title="Fokuskan pada Timer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Fokus</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleStartEdit(task)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2942] transition-colors cursor-pointer"
                        title={t.editTask}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title={t.deleteTask}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

