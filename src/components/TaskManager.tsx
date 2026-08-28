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
  Cpu,
  Search,
  Filter,
  Play,
  Terminal,
  Activity,
  Layers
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
  const [category, setCategory] = useState('SYS_CORE');

  const categories = ['SYS_CORE', 'DEV_OPS', 'NEURAL_AI', 'RESEARCH', 'BIO_HACK', 'PERSONAL'];

  const resetForm = () => {
    setTitle('');
    setNotes('');
    setEstPomodoros(1);
    setPriority('medium');
    setCategory('SYS_CORE');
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
    setCategory(task.category || 'SYS_CORE');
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
        id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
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
                particleCount: 60,
                spread: 60,
                origin: { y: 0.7 },
                colors: ['#00ff88', '#00f0ff', '#d946ef']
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
          <span className="px-2 py-0.5 text-[10px] font-techmono font-bold uppercase bg-[#ff2a5f]/15 text-[#ff2a5f] border border-[#ff2a5f]/50">
            [P0_CRITICAL]
          </span>
        );
      case 'medium':
        return (
          <span className="px-2 py-0.5 text-[10px] font-techmono font-bold uppercase bg-[#ffaa00]/15 text-[#ffaa00] border border-[#ffaa00]/50">
            [P1_ELEVATED]
          </span>
        );
      case 'low':
        return (
          <span className="px-2 py-0.5 text-[10px] font-techmono font-bold uppercase bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/50">
            [P2_ROUTINE]
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto pb-12">
      {/* Header & Telemetry Overview Deck */}
      <div className="bg-[#050a16] p-5 border-2 border-[#13274f] hud-card mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#13274f]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-[#00f0ff] animate-ping" />
              <h2 className="text-lg sm:text-xl font-orbitron font-extrabold text-white flex items-center gap-2 text-glow-cyan cyber-glitch-text" data-text="NEURAL TASK QUEUE">
                <span>{language === 'id' ? 'NEURAL TASK QUEUE' : 'NEURAL TASK QUEUE'}</span>
                <span className="text-xs font-techmono font-bold px-2 py-0.5 bg-[#02050c] text-[#00ff88] border border-[#00ff88]/40">
                  {completedTasksCount}/{tasks.length} COMPLETE
                </span>
              </h2>
            </div>
            <p className="text-xs font-techmono text-slate-400 mt-1">
              // ACTIVE SYNAPTIC WORKFLOW & TARGET DIRECTORY
            </p>
          </div>

          <button
            id="add-task-btn"
            onClick={handleStartAdd}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#00f0ff] hover:bg-[#4df5ff] text-[#02050c] font-chakra font-bold text-xs sm:text-sm hud-chamfer-btn shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all active:scale-95 cursor-pointer cyber-glitch-hover"
          >
            <Plus className="w-4 h-4" />
            <span>+ INITIALIZE TASK</span>
          </button>
        </div>

        {/* Telemetry Matrix Summary */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-4 text-center">
          <div className="p-3 bg-[#02050c] border border-[#13274f]">
            <span className="text-[10px] font-techmono text-slate-400 block uppercase">QUEUED NODES</span>
            <span className="text-lg font-orbitron font-bold text-white">{tasks.length}</span>
          </div>
          <div className="p-3 bg-[#02050c] border border-[#13274f]">
            <span className="text-[10px] font-techmono text-slate-400 block uppercase">RESOLVED</span>
            <span className="text-lg font-orbitron font-bold text-[#00ff88]">
              {completedTasksCount} / {tasks.length}
            </span>
          </div>
          <div className="p-3 bg-[#02050c] border border-[#13274f]">
            <span className="text-[10px] font-techmono text-slate-400 block uppercase">EST. SYNAPSES</span>
            <span className="text-lg font-orbitron font-bold text-[#00f0ff]">
              {totalPomodorosDone}/{totalPomodorosEst} ({Math.round(totalPomodorosEst * 25 / 60)}h)
            </span>
          </div>
        </div>
      </div>

      {/* Task Creation / Edit Form Console */}
      {isAddingTask && (
        <form
          onSubmit={handleSaveTask}
          className="bg-[#050a16] p-5 sm:p-6 border-2 border-[#00f0ff] shadow-[0_0_30px_rgba(0,240,255,0.2)] mb-5 hud-card animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#13274f]">
            <h3 className="font-orbitron font-bold text-sm text-[#00f0ff] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#00f0ff]" />
              <span>{editingTaskId ? '[ MODIFY_TASK_PARAMETERS ]' : '[ INITIALIZE_NEW_TASK_NODE ]'}</span>
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="p-1 text-slate-400 hover:text-[#ff2a5f] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-techmono font-bold uppercase tracking-wider text-[#00f0ff] mb-1">
                TARGET TASK DESIGNATION *
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Contoh: Selesaikan neural core deployment protocol"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#02050c] border border-[#13274f] text-sm text-white font-chakra focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)]"
              />
            </div>

            <div>
              <label className="block text-xs font-techmono font-bold uppercase tracking-wider text-[#00f0ff] mb-1">
                EXECUTION DIRECTIVES & NOTES
              </label>
              <textarea
                rows={2}
                placeholder="Tambahkan parameter, endpoint API, atau link spesifikasi..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#02050c] border border-[#13274f] text-sm text-white font-chakra focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Est Pomodoros */}
              <div>
                <label className="block text-xs font-techmono font-bold uppercase tracking-wider text-slate-300 mb-1">
                  SYNAPSE CYCLES (25m)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={estPomodoros}
                    onChange={(e) => setEstPomodoros(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] font-techmono font-bold text-sm text-[#00f0ff] focus:outline-none focus:border-[#00f0ff]"
                  />
                  <span className="text-xs font-techmono text-slate-400">({estPomodoros * 25}m)</span>
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-techmono font-bold uppercase tracking-wider text-slate-300 mb-1">
                  PRIORITY THREAT
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] font-techmono text-xs text-white focus:outline-none focus:border-[#00f0ff]"
                >
                  <option value="high">CRITICAL (P0)</option>
                  <option value="medium">ELEVATED (P1)</option>
                  <option value="low">ROUTINE (P2)</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-techmono font-bold uppercase tracking-wider text-slate-300 mb-1">
                  DOMAIN MATRIX
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] font-techmono text-xs text-white focus:outline-none focus:border-[#00f0ff]"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#13274f]">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-xs font-techmono font-bold text-slate-400 hover:text-white border border-transparent hover:border-[#13274f] transition-colors cursor-pointer"
              >
                ABORT
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 bg-[#00ff88] hover:bg-[#38ffa0] text-[#02050c] text-xs font-orbitron font-bold shadow-[0_0_15px_rgba(0,255,136,0.4)] transition-all cursor-pointer hud-chamfer-btn"
              >
                <Check className="w-4 h-4" />
                <span>COMMIT NODE</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter and Search Bar Console */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        {/* Filters */}
        <div className="flex items-center gap-1 bg-[#050a16] p-1 w-full sm:w-auto border border-[#13274f] hud-chamfer">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-techmono font-bold transition-all cursor-pointer hud-chamfer-btn ${
              filter === 'all'
                ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                : 'text-slate-400 hover:text-[#00f0ff] hover:bg-[#00f0ff]/10'
            }`}
          >
            ALL ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-techmono font-bold transition-all cursor-pointer hud-chamfer-btn ${
              filter === 'active'
                ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                : 'text-slate-400 hover:text-[#00f0ff] hover:bg-[#00f0ff]/10'
            }`}
          >
            ACTIVE ({tasks.filter((t) => !t.isCompleted).length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-techmono font-bold transition-all cursor-pointer hud-chamfer-btn ${
              filter === 'completed'
                ? 'bg-[#00ff88] text-[#02050c] shadow-[0_0_10px_rgba(0,255,136,0.4)]'
                : 'text-slate-400 hover:text-[#00ff88] hover:bg-[#00ff88]/10'
            }`}
          >
            RESOLVED ({completedTasksCount})
          </button>
        </div>

        {/* Search Input with Scanner Icon */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#00f0ff] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="SCAN TASK DATABASE..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-[#050a16] border border-[#13274f] text-xs text-white font-techmono focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)]"
          />
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="bg-[#050a16] p-8 text-center border-2 border-dashed border-[#13274f] hud-card">
            <Cpu className="w-10 h-10 text-[#00f0ff]/40 mx-auto mb-2 animate-pulse" />
            <p className="text-sm font-techmono font-bold text-slate-300">
              {searchQuery ? '[ NO_NODES_MATCH_SCAN_CRITERIA ]' : '[ TASK_QUEUE_EMPTY: STANDBY ]'}
            </p>
            {!searchQuery && (
              <button
                onClick={handleStartAdd}
                className="mt-3 text-xs font-techmono font-bold text-[#00f0ff] hover:underline cursor-pointer"
              >
                + INITIALIZE FIRST NODE
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isActive = activeTaskId === task.id;
            return (
              <div
                key={task.id}
                className={`relative bg-[#050a16] p-4 border transition-all hud-card ${
                  isActive
                    ? 'border-[#00f0ff] shadow-[0_0_20px_rgba(0,240,255,0.25)] bg-[#02050c]'
                    : 'border-[#13274f] hover:border-[#00f0ff]/50'
                }`}
              >
                {/* Node Status Indicator Pin */}
                <div 
                  className={`absolute -left-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 ${
                    isActive ? 'bg-[#00f0ff] shadow-[0_0_8px_rgba(0,240,255,1)] animate-ping' : 'bg-[#13274f]'
                  }`}
                />

                <div className="flex items-start justify-between gap-3">
                  {/* Left: Checkbox & Content */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => handleToggleComplete(task.id)}
                      className="mt-0.5 text-slate-500 hover:text-[#00ff88] transition-colors shrink-0 cursor-pointer"
                      title={task.isCompleted ? 'Batalkan Selesai' : t.markComplete}
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-[#00ff88] fill-[#00ff88]/20" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 hover:text-[#00f0ff]" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-sm font-chakra font-bold text-white break-words ${
                            task.isCompleted ? 'line-through text-slate-500' : ''
                          }`}
                        >
                          {task.title}
                        </span>

                        {isActive && (
                          <span className="px-2 py-0.5 text-[9px] font-techmono font-bold uppercase tracking-wider bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/40 animate-pulse">
                            [TARGET_ACTIVE]
                          </span>
                        )}
                      </div>

                      {task.notes && (
                        <p
                          className={`text-xs font-techmono text-slate-400 mb-2 whitespace-pre-wrap ${
                            task.isCompleted ? 'line-through opacity-60' : ''
                          }`}
                        >
                          // {task.notes}
                        </p>
                      )}

                      {/* Tags & Meta info */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {getPriorityBadge(task.priority)}

                        {task.category && (
                          <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-techmono font-bold bg-[#d946ef]/10 text-[#d946ef] border border-[#d946ef]/30">
                            <Tag className="w-3 h-3 text-[#d946ef]" />
                            <span>{task.category}</span>
                          </span>
                        )}

                        <span className="text-[11px] font-techmono text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#00f0ff]" />
                          <span>EST: {task.estPomodoros * 25}m</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Pomodoro Progress Counter & Actions */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="flex items-center gap-1 bg-[#02050c] px-2.5 py-1 border border-[#13274f]">
                      <button
                        onClick={() => handleIncrementPomodoro(task.id, -1)}
                        disabled={task.completedPomodoros <= 0}
                        className="text-slate-400 hover:text-white disabled:opacity-30 text-xs px-1 cursor-pointer font-techmono"
                        title="-1 Synapse"
                      >
                        -
                      </button>
                      <span className="text-xs font-techmono font-bold text-[#00f0ff] mx-0.5">
                        {task.completedPomodoros}/{task.estPomodoros} SYN
                      </span>
                      <button
                        onClick={() => handleIncrementPomodoro(task.id, 1)}
                        className="text-slate-400 hover:text-white text-xs px-1 font-bold cursor-pointer font-techmono"
                        title="+1 Synapse"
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
                          className="px-2.5 py-1 bg-[#00f0ff]/10 hover:bg-[#00f0ff] text-[#00f0ff] hover:text-[#02050c] text-xs font-techmono font-bold transition-all flex items-center gap-1 cursor-pointer border border-[#00f0ff]/30"
                          title="Fokuskan pada HUD Core"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>TARGET</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleStartEdit(task)}
                        className="p-1.5 text-slate-400 hover:text-[#00f0ff] hover:bg-[#13274f]/40 transition-colors cursor-pointer"
                        title={t.editTask}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 text-slate-400 hover:text-[#ff2a5f] hover:bg-[#ff2a5f]/10 transition-colors cursor-pointer"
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

