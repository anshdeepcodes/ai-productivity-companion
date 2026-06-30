import React from 'react';
import { 
  AlertTriangle, 
  Sparkles, 
  ShieldAlert, 
  ListTodo, 
  Trash2, 
  CalendarClock, 
  Flame, 
  CheckCircle,
  HelpCircle,
  Volume2,
  Zap
} from 'lucide-react';
import { RescueModePlan, Task } from '../types';

interface RescueModePanelProps {
  rescuePlan: RescueModePlan | null;
  loading: boolean;
  onTriggerRescue: () => void;
  tasks: Task[];
  onDeescalateTask: (taskId: string, newDate: string) => void;
  onDropTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
}

export default function RescueModePanel({
  rescuePlan,
  loading,
  onTriggerRescue,
  tasks,
  onDeescalateTask,
  onDropTask,
  onCompleteTask
}: RescueModePanelProps) {
  
  const overdueCount = tasks.filter(t => !t.completed && t.deadline < '2026-06-30').length;
  const criticalCount = tasks.filter(t => !t.completed && t.priority === 'high').length;

  return (
    <div className="bg-white border border-rose-100/80 rounded-2xl p-6 relative overflow-hidden transition-all duration-300 shadow-sm">
      {/* Decorative background glow for intense crisis mood */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-rose-50 p-1.5 rounded-lg border border-rose-100 text-rose-500">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <h2 className="text-xl font-display font-bold text-slate-800 tracking-tight">
              Deadline Rescue Mode
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Drown out executive dysfunction. Instantly isolate immediate steps, auto-triage backlog, and rescue your daily scope.
          </p>
        </div>

        <button
          onClick={onTriggerRescue}
          disabled={loading || tasks.filter(t => !t.completed).length === 0}
          className="w-full md:w-auto bg-rose-600 hover:bg-rose-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-medium text-xs px-5 py-2.5 rounded-xl border border-rose-200/20 flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
        >
          <Flame className={`w-4 h-4 ${loading ? 'animate-bounce' : ''}`} />
          {loading ? 'Processing Triage...' : 'Activate AI Rescue Protocol'}
        </button>
      </div>

      {/* Status Warning Panel when not active */}
      {!rescuePlan && !loading && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 text-center max-w-xl mx-auto space-y-4">
          <div className="flex justify-center gap-4 text-slate-400">
            <div className="text-center">
              <p className="text-2xl font-mono font-bold text-rose-500">{overdueCount}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Overdue Tasks</p>
            </div>
            <div className="h-8 w-px bg-slate-200 self-center" />
            <div className="text-center">
              <p className="text-2xl font-mono font-bold text-amber-500">{criticalCount}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">High Priority</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {overdueCount > 0 
              ? `Warning: You have ${overdueCount} overdue items that are lagging in your backlog. Trigger the Rescue Mode to get a streamlined cognitive triage and defense protocol.` 
              : "No extreme crisis detected currently, but you can trigger Rescue Mode anytime you feel overstimulated or blocked with decision paralysis."}
          </p>
        </div>
      )}

      {/* Loading state indicator */}
      {loading && (
        <div className="space-y-4 max-w-md mx-auto text-center py-8">
          <div className="relative inline-flex">
            <div className="w-12 h-12 border-2 border-rose-100 border-t-rose-500 rounded-full animate-spin" />
            <Sparkles className="w-5 h-5 text-rose-500 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-700">Consulting Cognitive Strategist...</p>
            <p className="text-[11px] text-slate-400 animate-pulse">Running semantic urgency triage matrix & creating micro-survival steps.</p>
          </div>
        </div>
      )}

      {/* Loaded Rescue Plan Details */}
      {rescuePlan && !loading && (
        <div className="space-y-6">
          
          {/* Premium Executive Rescue Report Summary Box */}
          <div className="bg-gradient-to-br from-rose-50/20 via-slate-50 to-white border border-rose-100 rounded-xl p-6 shadow-sm relative overflow-hidden">
            {/* Decorative background glows */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-[60px] pointer-events-none" />

            {/* Header: AI Icon and Confidence Score */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-3">
                {/* 1. AI ICON */}
                <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center relative shrink-0 shadow-sm">
                  <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500" />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-widest text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                    AI SYSTEM CRITIQUE
                  </span>
                  <h3 className="text-base font-bold text-slate-800 font-display mt-0.5 tracking-tight">
                    Backlog Integrity & Recovery Dispatch
                  </h3>
                </div>
              </div>

              {/* 2. CONFIDENCE SCORE */}
              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 self-start sm:self-auto">
                <div className="text-left">
                  <p className="text-[8px] font-mono text-slate-400 uppercase">Recovery Probability</p>
                  <p className="text-[10px] font-semibold text-slate-700">Confidence Score</p>
                </div>
                <span className="text-base font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-lg">
                  {rescuePlan.estimatedProbabilityOfFinishing}%
                </span>
              </div>
            </div>

            {/* Content: Reasoning & Suggested Action split */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* 3. REASONING Block (Diagnostic bottleneck) */}
              <div className="md:col-span-7 space-y-2">
                <span className="text-[9px] font-mono text-rose-500 uppercase tracking-widest block font-bold">Diagnostic Bottleneck (Reasoning)</span>
                <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-inner">
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {rescuePlan.whyInDanger}
                  </p>
                </div>
                
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[9px] font-mono text-slate-400 uppercase">Backlog Severity:</span>
                  <span className="text-[9px] font-mono font-bold uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100">
                    {rescuePlan.riskScore}% Stress
                  </span>
                </div>
              </div>

              {/* 4. SUGGESTED ACTION Block */}
              <div className="md:col-span-5 bg-gradient-to-r from-cyan-50/20 to-white border border-cyan-100 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 text-[8px] font-mono font-bold text-cyan-500/40 uppercase tracking-widest p-1.5 select-none pointer-events-none">
                  ACTION DIRECTIVE
                </div>
                
                <div>
                  <p className="text-[10px] font-mono text-cyan-600 uppercase tracking-wider font-bold mb-1">Recommended Backlog Intervention</p>
                  <p className="text-xs text-slate-700 font-medium leading-relaxed">
                    Triage active tasks immediately. Deliver today's critical items (e.g. "{rescuePlan.tasksToCompleteToday?.[0] || 'Urgent Goals'}") and postpone lower-priority elements to reduce risk.
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-100 text-[10px] text-cyan-600 font-mono flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 animate-pulse text-cyan-600 shrink-0" />
                  Execute the 2-Hour Recovery Schedule below.
                </div>
              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Column 1: Coaching Bubble & Urgent 2-Hour Plan (Left 5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Urgent Level Indicator */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                rescuePlan.urgencyLevel === 'critical' 
                  ? 'bg-rose-50 border-rose-100 text-rose-700' 
                  : rescuePlan.urgencyLevel === 'high' 
                  ? 'bg-amber-50 border-amber-100 text-amber-700' 
                  : 'bg-blue-50 border-blue-100 text-blue-700'
              }`}>
                <span className="text-xs font-semibold uppercase tracking-wider">Calculated Backlog Stress</span>
                <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200">
                  {rescuePlan.urgencyLevel}
                </span>
              </div>

              {/* Stoic Coaching Advice */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 relative pt-5">
                <div className="absolute -top-2.5 left-5 px-2 bg-white border border-slate-150 text-[9px] font-mono font-bold uppercase tracking-wider text-rose-500 rounded">
                  Tactical Coach Dispatch
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic pt-1">
                  "{rescuePlan.coachingMessage}"
                </p>
              </div>

              {/* Strategic Focus Directives */}
              <div className="bg-white border border-slate-150 rounded-xl p-4 space-y-3 shadow-sm">
                <div>
                  <h4 className="text-[11px] font-mono font-bold text-emerald-600 uppercase tracking-wider mb-1.5">Deliver Immediately Today</h4>
                  <div className="space-y-1.5">
                    {rescuePlan.tasksToCompleteToday && rescuePlan.tasksToCompleteToday.length > 0 ? (
                      rescuePlan.tasksToCompleteToday.map((t, i) => (
                        <div key={i} className="text-xs text-emerald-700 flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded-lg">
                          <CheckCircle className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                          <span className="truncate font-medium">{t}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No tasks highlighted for today.</p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-[11px] font-mono font-bold text-amber-600 uppercase tracking-wider mb-1.5">Safe to Postpone / Reschedule</h4>
                  <div className="space-y-1.5">
                    {rescuePlan.tasksToPostpone && rescuePlan.tasksToPostpone.length > 0 ? (
                      rescuePlan.tasksToPostpone.map((t, i) => (
                        <div key={i} className="text-xs text-amber-700 flex items-center gap-1.5 bg-amber-50 border border-amber-100 px-2.5 py-1.5 rounded-lg">
                          <CalendarClock className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                          <span className="truncate font-medium">{t}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No items recommended for postponement.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Immediate 2-Hour Survival Protocol */}
              <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
                  Next 2-Hour Action Sandbox
                </h3>
                <div className="space-y-2">
                  {rescuePlan.survivalSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start text-xs text-slate-600">
                      <span className="bg-rose-100 text-rose-700 border border-rose-200 font-mono font-bold w-5 h-5 rounded flex items-center justify-center shrink-0 text-[10px]">
                        {idx + 1}
                      </span>
                      <span className="leading-tight pt-0.5">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Triage Matrix Action Board (Right 7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Hourly Optimized Schedule */}
              {rescuePlan.newOptimizedSchedule && rescuePlan.newOptimizedSchedule.length > 0 && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-mono font-bold text-purple-600 uppercase tracking-wider flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-purple-500" />
                    Optimized Hourly Schedule Timeline
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {rescuePlan.newOptimizedSchedule.map((schedLine, idx) => (
                      <div key={idx} className="flex gap-2 items-center text-xs text-slate-600 bg-white border border-slate-100 px-3 py-1.5 rounded-lg shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                        <span className="truncate">{schedLine}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ListTodo className="w-3.5 h-3.5 text-purple-500" />
                Dynamic Task Triage Matrix
              </h3>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {rescuePlan.triageMatrix.map((item) => {
                  const isTaskCompleted = !tasks.find(t => t.id === item.taskId)?.completed;
                  // Determine strategy coloring
                  const stratDetails = {
                    execute_now: {
                      label: 'Execute Immediately',
                      color: 'border-rose-200 bg-rose-50/50 text-rose-700',
                      dot: 'bg-rose-500',
                      actionBtn: 'Complete Now'
                    },
                    delegate_or_automate: {
                      label: 'Simplify / Automate',
                      color: 'border-cyan-200 bg-cyan-50/50 text-cyan-700',
                      dot: 'bg-cyan-500',
                      actionBtn: 'Automate / Simplify'
                    },
                    defer: {
                      label: 'Reschedule (Defer)',
                      color: 'border-amber-200 bg-amber-50/50 text-amber-700',
                      dot: 'bg-amber-500',
                      actionBtn: 'Move to Next Week'
                    },
                    drop: {
                      label: 'Drop / Archive',
                      color: 'border-slate-200 bg-slate-50 text-slate-500',
                      dot: 'bg-slate-400',
                      actionBtn: 'Drop Task'
                    }
                  }[item.strategy] || {
                    label: 'General',
                    color: 'border-slate-200 bg-white text-slate-700',
                    dot: 'bg-slate-400',
                    actionBtn: 'Resolve'
                  };

                  return (
                    <div 
                      key={item.taskId} 
                      className={`border rounded-xl p-3.5 transition-all space-y-2 ${stratDetails.color}`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${stratDetails.dot}`} />
                          <h4 className="text-xs font-semibold uppercase tracking-wider">
                            {stratDetails.label}
                          </h4>
                        </div>

                        {/* Display Action Button corresponding to strategic recommendation */}
                        <div className="flex gap-1.5">
                          {item.strategy === 'execute_now' && (
                            <button
                              onClick={() => onCompleteTask(item.taskId)}
                              className="bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              Mark Done
                            </button>
                          )}
                          {item.strategy === 'defer' && (
                            <button
                              onClick={() => onDeescalateTask(item.taskId, '2026-07-07')}
                              className="bg-amber-500 hover:bg-amber-400 text-white px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              De-escalate (7d)
                            </button>
                          )}
                          {item.strategy === 'delegate_or_automate' && (
                            <button
                              onClick={() => onDeescalateTask(item.taskId, '2026-07-02')}
                              className="bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              Simplify Date
                            </button>
                          )}
                          {(item.strategy === 'drop' || item.strategy === 'delegate_or_automate') && (
                            <button
                              onClick={() => onDropTask(item.taskId)}
                              className="bg-slate-200 hover:bg-rose-600 hover:text-white text-slate-700 border border-slate-300 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              Purge
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-xs font-bold text-slate-800">{item.taskTitle}</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed bg-white p-2 rounded-lg border border-slate-150">
                        <span className="font-semibold text-slate-700">Why: </span>
                        {item.reason}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
