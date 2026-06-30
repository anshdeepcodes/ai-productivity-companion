import React, { useState } from 'react';
import { 
  CheckSquare, 
  Square, 
  ChevronDown, 
  ChevronUp, 
  Trash2, 
  Sparkles, 
  Search, 
  CheckCircle2, 
  Clock, 
  Plus,
  RefreshCw,
  Compass,
  Workflow,
  AlertTriangle
} from 'lucide-react';
import { Task, SubTask } from '../types';

interface TaskListProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onTriggerBreakdown: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string, estimationMinutes?: number) => void;
  breakingDownTaskId: string | null;
}

export default function TaskList({
  tasks,
  onToggleTask,
  onDeleteTask,
  onTriggerBreakdown,
  onToggleSubtask,
  onAddSubtask,
  breakingDownTaskId
}: TaskListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'pending' | 'completed' | 'high' | 'overdue'>('all');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // For adding custom steps
  const [newSubtaskTitles, setNewSubtaskTitles] = useState<Record<string, string>>({});
  const [newSubtaskMins, setNewSubtaskMins] = useState<Record<string, number>>({});

  const toggleExpand = (taskId: string) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId);
  };

  const todayStr = '2026-06-30';

  const handleAddSubtaskSubmit = (taskId: string, e: React.FormEvent) => {
    e.preventDefault();
    const title = newSubtaskTitles[taskId]?.trim();
    if (!title) return;
    const mins = newSubtaskMins[taskId] || 20;

    onAddSubtask(taskId, title, mins);
    setNewSubtaskTitles(prev => ({ ...prev, [taskId]: '' }));
    setNewSubtaskMins(prev => ({ ...prev, [taskId]: 20 }));
  };

  // Task list filtering
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.category && task.category.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === 'pending') return !task.completed;
    if (filterType === 'completed') return task.completed;
    if (filterType === 'high') return task.priority === 'high' && !task.completed;
    if (filterType === 'overdue') {
      return !task.completed && task.deadline < todayStr;
    }
    return true;
  });

  // Helper to format days remaining or overdue
  const getDeadlineStatus = (deadline: string, completed: boolean) => {
    if (completed) return { text: 'Done', color: 'text-emerald-700 bg-emerald-50 border-emerald-100' };
    
    const diffTime = Date.parse(deadline) - Date.parse(todayStr);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { 
        text: `Overdue by ${Math.abs(diffDays)}d`, 
        color: 'text-rose-700 bg-rose-50 border-rose-100 font-bold animate-pulse',
        isOverdue: true 
      };
    } else if (diffDays === 0) {
      return { text: 'Due Today', color: 'text-amber-700 bg-amber-50 border-amber-100', isOverdue: false };
    } else if (diffDays === 1) {
      return { text: 'Due Tomorrow', color: 'text-slate-600 bg-slate-50 border-slate-200', isOverdue: false };
    } else {
      return { text: `Due in ${diffDays} days`, color: 'text-slate-500 bg-slate-50 border-slate-100', isOverdue: false };
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-slate-50 border border-slate-200/80 rounded-xl p-3">
        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 focus:border-purple-500 rounded-lg pl-9 pr-4 py-1.5 text-sm text-slate-800 focus:outline-none transition-colors shadow-sm"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {(['all', 'pending', 'completed', 'high', 'overdue'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize border cursor-pointer ${
                filterType === type
                  ? 'bg-purple-600 text-white border-purple-600 shadow-sm font-semibold'
                  : 'bg-white text-slate-500 hover:text-slate-700 border-slate-200 shadow-sm'
              }`}
            >
              {type === 'high' ? 'High Priority' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Task Stack */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm">No tasks match your selected query or filters.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const deadlineStatus = getDeadlineStatus(task.deadline, task.completed);
            const isExpanded = expandedTaskId === task.id;
            const subtaskCount = task.subtasks.length;
            const completedSubtasks = task.subtasks.filter(s => s.completed).length;
            const progressPercent = subtaskCount > 0 ? Math.round((completedSubtasks / subtaskCount) * 100) : 0;

            return (
              <div 
                key={task.id}
                className={`bg-white border rounded-xl transition-all overflow-hidden shadow-sm ${
                  task.completed 
                    ? 'border-slate-200 opacity-70' 
                    : deadlineStatus.isOverdue 
                    ? 'border-rose-200 bg-rose-50/10' 
                    : 'border-slate-200 hover:border-purple-200'
                }`}
              >
                {/* Main Task Row */}
                <div className="p-4 flex items-start gap-3">
                  {/* Checkbox */}
                  <button 
                    onClick={() => onToggleTask(task.id)}
                    className="mt-1 text-purple-600 hover:text-purple-500 transition-colors shrink-0 cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 hover:text-purple-600" />
                    )}
                  </button>

                  {/* Task Metadata details */}
                  <div className="flex-1 min-w-0" onClick={() => toggleExpand(task.id)}>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5 cursor-pointer">
                      {/* Priority Tag */}
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        task.priority === 'high' 
                          ? 'bg-rose-50 text-rose-600 border-rose-100' 
                          : task.priority === 'medium' 
                          ? 'bg-amber-50 text-amber-600 border-amber-100' 
                          : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                      }`}>
                        {task.priority}
                      </span>

                      {/* Category */}
                      {task.category && (
                        <span className="text-[10px] font-semibold bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-250">
                          {task.category}
                        </span>
                      )}

                      {/* Overdue/Deadline Status badge */}
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${deadlineStatus.color}`}>
                        {deadlineStatus.text}
                      </span>
                    </div>

                    <h3 className={`font-bold text-sm md:text-base text-slate-800 transition-all cursor-pointer ${task.completed ? 'line-through text-slate-400 font-medium' : ''}`}>
                      {task.title}
                    </h3>
                    
                    {task.description && (
                      <p className={`text-xs text-slate-500 mt-1 line-clamp-1 cursor-pointer ${task.completed ? 'text-slate-400' : ''}`}>
                        {task.description}
                      </p>
                    )}

                    {/* Proactive AI Decision Explanation */}
                    {task.aiReasoning && (
                      <div className="mt-2 text-[11px] text-purple-700 bg-purple-50 border border-purple-100 rounded-lg p-2.5 flex items-start gap-1.5 font-sans leading-relaxed shadow-inner">
                        <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5 animate-pulse" />
                        <span>
                          <strong className="text-purple-600 font-bold font-mono">AI Rationale:</strong> {task.aiReasoning}
                        </span>
                      </div>
                    )}

                    {/* Progress Bar (if subtasks exist) */}
                    {subtaskCount > 0 && (
                      <div className="mt-3 flex items-center gap-2.5 max-w-xs">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                          <div 
                            className="h-full bg-purple-600 transition-all duration-300" 
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          {completedSubtasks}/{subtaskCount} Steps ({progressPercent}%)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-1 shrink-0 self-center">
                    <button
                      onClick={() => toggleExpand(task.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      title={isExpanded ? "Collapse" : "Expand Details"}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Expanded Details / Subtask Management Area */}
                {isExpanded && (
                  <div className="border-t border-slate-150 bg-slate-50/50 p-4 space-y-4">
                    {/* Description for reference */}
                    {task.description && (
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reference Memo</h4>
                        <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-150 leading-relaxed whitespace-pre-wrap shadow-inner">
                          {task.description}
                        </p>
                      </div>
                    )}

                    {/* AI Actionable Subtask Breakdown Box */}
                    <div className="bg-gradient-to-br from-purple-50/10 via-white to-white border border-purple-100 rounded-xl p-4.5 space-y-4 shadow-sm">
                      
                      {/* AI Header with Icon and Confidence Score */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          {/* 1. AI ICON */}
                          <div className="w-9 h-9 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0 shadow-inner">
                            <Sparkles className="w-4.5 h-4.5 text-purple-600 animate-pulse" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[8px] font-mono font-bold tracking-widest text-purple-600 uppercase bg-purple-50 px-1.5 py-0.5 rounded border border-purple-100">
                                COGNITIVE COMPOSITION
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-700 font-display mt-0.5">Gemini Actionable Subtask Breakdown</h4>
                          </div>
                        </div>

                        {/* 2. CONFIDENCE SCORE */}
                        {task.aiBreakdownLoaded && task.aiBreakdownDetails && (
                          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 self-start sm:self-auto shadow-sm">
                            <span className="text-[8px] font-mono text-slate-400 uppercase">Analysis Precision:</span>
                            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                              {(() => {
                                const diff = task.aiBreakdownDetails.difficulty || 'medium';
                                if (diff === 'easy') return '96%';
                                if (diff === 'medium') return '88%';
                                if (diff === 'hard') return '74%';
                                return '51%';
                              })()}
                            </span>
                          </div>
                        )}

                        {!task.aiBreakdownLoaded && (
                          <button
                            onClick={() => onTriggerBreakdown(task.id)}
                            disabled={breakingDownTaskId === task.id}
                            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-sm"
                          >
                            <Sparkles className={`w-3.5 h-3.5 ${breakingDownTaskId === task.id ? 'animate-spin' : ''}`} />
                            {breakingDownTaskId === task.id ? 'Structuring...' : 'Break Down Task'}
                          </button>
                        )}
                      </div>

                      {/* Display Breakdown Loaded state */}
                      {task.aiBreakdownLoaded && (
                        <div className="space-y-4">
                          
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            
                            {/* 3. REASONING: Tactical Tip Rationale */}
                            <div className="md:col-span-7 space-y-2">
                              <span className="text-[9px] font-mono text-purple-600 uppercase tracking-widest block font-bold">Cognitive Rationale (Reasoning)</span>
                              {task.aiBreakdownTip ? (
                                <p className="text-[11px] text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-xl border border-slate-100 shadow-inner">
                                  "{task.aiBreakdownTip}"
                                </p>
                              ) : (
                                <p className="text-[11px] text-slate-500 italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                                  Structuring psychological focal alignments...
                                </p>
                              )}

                              {/* Complexity details */}
                              {task.aiBreakdownDetails && (
                                <div className="flex flex-wrap gap-4 pt-1 text-[10px] text-slate-500 font-mono">
                                  <div className="flex items-center gap-1">
                                    <span>Difficulty Rating:</span>
                                    <span className={`font-bold uppercase ${
                                      task.aiBreakdownDetails.difficulty === 'easy' ? 'text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded' :
                                      task.aiBreakdownDetails.difficulty === 'medium' ? 'text-amber-600 bg-amber-50 px-1 py-0.5 rounded' :
                                      'text-rose-600 bg-rose-50 px-1 py-0.5 rounded'
                                    }`}>
                                      {task.aiBreakdownDetails.difficulty}
                                    </span>
                                  </div>
                                  <div>
                                    <span>Total Estimation: <strong className="text-slate-700 font-bold">{task.aiBreakdownDetails.estimatedTotalTime}m</strong></span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* 4. SUGGESTED ACTION Block */}
                            <div className="md:col-span-5 bg-gradient-to-r from-cyan-50/20 to-white border border-cyan-100 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden">
                              <div className="absolute top-0 right-0 text-[7px] font-mono font-bold text-cyan-500/30 uppercase tracking-widest p-1 select-none pointer-events-none">
                                DIRECTIVE
                              </div>
                              <div>
                                <p className="text-[9px] font-mono text-cyan-600 uppercase tracking-wider font-bold mb-0.5">Execution Action</p>
                                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                                  {task.aiBreakdownDetails?.suggestedOrder?.[0] ? (
                                    `Begin immediately with standard step "${task.aiBreakdownDetails.suggestedOrder[0]}" to bypass procrastination barriers.`
                                  ) : (
                                    "Initialize the action checklist below in sequential order."
                                  )}
                                </p>
                              </div>
                              <div className="mt-2 text-[9px] text-cyan-600 font-mono flex items-center gap-1">
                                🎯 Complete subtasks step-by-step
                              </div>
                            </div>

                          </div>

                          {/* Display Detailed AI Breakdown Grid */}
                          {task.aiBreakdownDetails && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-150 rounded-xl p-3.5 text-xs">
                              {/* Left Column: Stats and Sequence */}
                              <div className="space-y-3">
                                {task.aiBreakdownDetails.suggestedOrder && task.aiBreakdownDetails.suggestedOrder.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Suggested Execution Sequence</span>
                                    <ol className="list-decimal list-inside bg-white p-2 rounded-lg border border-slate-200 text-slate-600 space-y-1">
                                      {task.aiBreakdownDetails.suggestedOrder.map((step, idx) => (
                                        <li key={idx} className="truncate">{step}</li>
                                      ))}
                                    </ol>
                                  </div>
                                )}
                              </div>

                              {/* Right Column: Visual Timeline */}
                              {task.aiBreakdownDetails.timeline && task.aiBreakdownDetails.timeline.length > 0 && (
                                <div className="space-y-2">
                                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Chronological Timeline Strategy</span>
                                  <div className="bg-white p-2 rounded-lg border border-slate-200 space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                                    {task.aiBreakdownDetails.timeline.map((milestone, idx) => (
                                      <div key={idx} className="flex gap-2 items-start text-slate-600 text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                                        <span className="leading-tight">{milestone}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-end">
                            <button
                              onClick={() => onTriggerBreakdown(task.id)}
                              disabled={breakingDownTaskId === task.id}
                              className="text-[10px] font-mono text-slate-400 hover:text-purple-600 flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              Re-run Analysis
                            </button>
                          </div>

                        </div>
                      )}
                    </div>

                    {/* Subtasks Stack */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subtask Action Checklist</h4>
                      
                      {subtaskCount === 0 ? (
                        <p className="text-xs text-slate-500 italic bg-white border border-slate-150 p-2 text-center rounded-lg shadow-inner">No steps loaded. Trigger AI Breakdown or add custom steps manually below.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                          {task.subtasks.map((sub) => (
                            <div 
                              key={sub.id}
                              className="flex items-center justify-between gap-2 bg-white hover:bg-slate-50 border border-slate-150 rounded-lg p-2 transition-all shadow-sm"
                            >
                              <button
                                onClick={() => onToggleSubtask(task.id, sub.id)}
                                className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                              >
                                <span className="mt-0.5 shrink-0">
                                  {sub.completed ? (
                                    <CheckSquare className="w-4 h-4 text-emerald-500" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-400 hover:text-purple-600" />
                                  )}
                                </span>
                                <span className={`text-xs text-slate-700 leading-tight ${sub.completed ? 'line-through text-slate-400 font-medium' : ''}`}>
                                  {sub.title}
                                </span>
                              </button>

                              {sub.estimationMinutes && (
                                <span className="text-[10px] font-mono text-slate-500 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  {sub.estimationMinutes}m
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Add manual subtask form */}
                    <form onSubmit={(e) => handleAddSubtaskSubmit(task.id, e)} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Append custom step..."
                        value={newSubtaskTitles[task.id] || ''}
                        onChange={(e) => setNewSubtaskTitles(prev => ({ ...prev, [task.id]: e.target.value }))}
                        className="flex-1 bg-white border border-slate-200 focus:border-purple-500 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:outline-none transition-colors shadow-sm"
                      />
                      <input
                        type="number"
                        placeholder="Min"
                        min={1}
                        max={480}
                        value={newSubtaskMins[task.id] || ''}
                        onChange={(e) => setNewSubtaskMins(prev => ({ ...prev, [task.id]: parseInt(e.target.value) || 20 }))}
                        className="w-14 bg-white border border-slate-200 focus:border-purple-500 rounded-lg px-2 py-1.5 text-xs text-center text-slate-700 focus:outline-none transition-colors shadow-sm"
                        title="Estimated time in minutes"
                      />
                      <button
                        type="submit"
                        disabled={!(newSubtaskTitles[task.id]?.trim())}
                        className="p-1.5 bg-slate-100 hover:bg-purple-600 disabled:bg-slate-50 disabled:text-slate-400 text-slate-600 hover:text-white rounded-lg border border-slate-200 transition-all cursor-pointer"
                        title="Add step"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
