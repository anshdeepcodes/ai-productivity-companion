import React from 'react';
import { 
  Calendar, 
  Clock, 
  Sparkles, 
  Coffee, 
  Brain, 
  CheckCircle, 
  Flame, 
  Workflow, 
  Compass,
  ArrowRight
} from 'lucide-react';
import { DailyPlan, Task } from '../types';

interface DailyPlanWidgetProps {
  dailyPlan: DailyPlan | null;
  loading: boolean;
  onGeneratePlan: () => void;
  tasks: Task[];
}

export default function DailyPlanWidget({
  dailyPlan,
  loading,
  onGeneratePlan,
  tasks
}: DailyPlanWidgetProps) {
  
  const pendingTasks = tasks.filter(t => !t.completed);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm relative overflow-hidden">
      {/* Decorative background glow for focus flow state */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-purple-50 p-1.5 rounded-lg border border-purple-100 text-purple-600">
              <Calendar className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-display font-bold text-slate-800 tracking-tight">
              AI Chrono Daily Plan
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Synthesize an 8-hour tactical schedule. Syncs your active backlog with optimized rest, deep-focus windows, and behavioral rituals.
          </p>
        </div>

        <button
          onClick={onGeneratePlan}
          disabled={loading || pendingTasks.length === 0}
          className="bg-purple-600 hover:bg-purple-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-medium text-xs px-5 py-2.5 rounded-xl border border-purple-200/20 flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          <Sparkles className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Synthesizing...' : 'Generate AI Daily Plan'}
        </button>
      </div>

      {/* Warning/Intro Panel when no plan loaded */}
      {!dailyPlan && !loading && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 text-center space-y-4">
          <Workflow className="w-10 h-10 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-700">Synchronize Your Day</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Our dynamic cognitive scheduler uses Gemini to allocate your active backlog into healthy 60-90m focus sprints interleaved with recovery micro-breaks.
            </p>
          </div>
          {pendingTasks.length === 0 && (
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-lg max-w-xs mx-auto">
              Add at least one active task to begin.
            </p>
          )}
        </div>
      )}

      {/* Loading state indicator */}
      {loading && (
        <div className="py-12 space-y-4 text-center max-w-md mx-auto">
          <div className="relative inline-flex">
            <div className="w-12 h-12 border-2 border-purple-100 border-t-purple-600 rounded-full animate-spin" />
            <Brain className="w-5 h-5 text-purple-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-purple-700">Structuring Time Matrix...</p>
            <p className="text-[11px] text-slate-500 animate-pulse">Running circadian matching algorithms & parsing cognitive load metrics.</p>
          </div>
        </div>
      )}

      {/* Loaded Plan Details */}
      {dailyPlan && !loading && (
        <div className="space-y-6">
          
          {/* Executive AI Synthesis Report Panel */}
          <div className="bg-gradient-to-br from-purple-50/20 via-slate-50 to-white border border-purple-100 rounded-xl p-5 relative overflow-hidden shadow-sm">
            {/* Ambient background glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

            {/* Header: AI Icon and Confidence Score */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                {/* AI Icon */}
                <div className="w-9 h-9 rounded-lg bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4.5 h-4.5 text-purple-600 animate-pulse" />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-widest text-purple-600 uppercase bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                    AI CHRONO CALIBRATION
                  </span>
                  <h4 className="text-xs font-semibold text-slate-700 font-display mt-0.5">Scheduling Analysis & Balance Matrix</h4>
                </div>
              </div>

              {/* Confidence Score */}
              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-3.5 py-1.5 self-start sm:self-auto">
                <div className="text-left">
                  <p className="text-[8px] font-mono text-slate-400 uppercase">Integrity Index</p>
                  <p className="text-[10px] font-semibold text-slate-700">Confidence Score</p>
                </div>
                <span className="text-sm font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-lg">
                  94%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Reasoning Block */}
              <div className="md:col-span-7 space-y-2">
                <span className="text-[9px] font-mono text-purple-600 uppercase tracking-widest block font-bold">Stoic Design Compass (Reasoning)</span>
                <p className="text-xs text-slate-600 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-100 shadow-inner">
                  "{dailyPlan.aiProductivityQuote}"
                </p>
                
                {/* Sub-indicator */}
                <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                  <span>Focus Ratio: <strong className="text-purple-600 font-bold font-mono">{dailyPlan.focusRatio}</strong></span>
                  <span>•</span>
                  <span>Target: Chronological Flow Preservation</span>
                </div>
              </div>

              {/* Suggested Action Block */}
              <div className="md:col-span-5 bg-gradient-to-r from-cyan-50/30 to-white border border-cyan-100 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 text-[8px] font-mono font-bold text-cyan-500/40 uppercase tracking-widest p-1.5 select-none pointer-events-none">
                  SUGGESTED ACTION
                </div>
                
                <div>
                  <p className="text-[10px] font-mono text-cyan-600 uppercase tracking-wider font-bold mb-1">Recommended Starting Protocol</p>
                  <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
                    {(() => {
                      const firstWorkItem = dailyPlan.timeline.find(item => item.focusType === 'deep_work' || item.focusType === 'light_task');
                      return firstWorkItem 
                        ? `Initiate the deep-focus block for "${firstWorkItem.taskTitle}" starting at ${firstWorkItem.timeSlot}. Prepare using optimal setup rituals.`
                        : `Commit to the chronological sequence starting with "${dailyPlan.timeline[0]?.taskTitle}" at ${dailyPlan.timeline[0]?.timeSlot}.`;
                    })()}
                  </p>
                </div>

                <div className="mt-3 text-[10px] text-cyan-600 font-mono flex items-center gap-1">
                  <Coffee className="w-3 h-3 text-cyan-600 animate-pulse" />
                  Apply cognitive breaks as scheduled.
                </div>
              </div>
            </div>

          </div>

          {/* Chronological Vertical Timeline */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Tactical Chrono Schedule</h3>
            
            <div className="relative border-l border-slate-150 ml-3.5 pl-5 space-y-4">
              {dailyPlan.timeline.map((item, index) => {
                // Determine focusType styles
                const styleMap = {
                  deep_work: {
                    bg: 'bg-indigo-50 border-indigo-100 text-indigo-700',
                    dot: 'border-indigo-400 bg-white',
                    badge: 'Deep Focus Sprint',
                    icon: <Brain className="w-3.5 h-3.5 text-indigo-600" />
                  },
                  light_task: {
                    bg: 'bg-amber-50 border-amber-100 text-amber-700',
                    dot: 'border-amber-400 bg-white',
                    badge: 'Administrative Sprint',
                    icon: <Workflow className="w-3.5 h-3.5 text-amber-600" />
                  },
                  break: {
                    bg: 'bg-emerald-50 border-emerald-100 text-emerald-700',
                    dot: 'border-emerald-400 bg-white',
                    badge: 'Cognitive Off-ramp (Break)',
                    icon: <Coffee className="w-3.5 h-3.5 text-emerald-600" />
                  },
                  review: {
                    bg: 'bg-blue-50 border-blue-100 text-blue-700',
                    dot: 'border-blue-400 bg-white',
                    badge: 'Calibration & Review',
                    icon: <Compass className="w-3.5 h-3.5 text-blue-600" />
                  }
                }[item.focusType] || {
                  bg: 'bg-slate-50 border-slate-100 text-slate-700',
                  dot: 'border-slate-300 bg-white',
                  badge: 'Task Slot',
                  icon: <Brain className="w-3.5 h-3.5 text-slate-500" />
                };

                return (
                  <div key={index} className="relative group">
                    {/* Floating timeline dot */}
                    <div className={`absolute -left-[26px] top-1.5 w-3 h-3 rounded-full border-2 transition-transform duration-300 group-hover:scale-125 ${styleMap.dot}`} />
                    
                    {/* Time Slot Header */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
                      <span className="font-mono text-purple-600 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-purple-500" />
                        {item.timeSlot}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border capitalize ${styleMap.bg} flex items-center gap-1`}>
                        {styleMap.icon}
                        {styleMap.badge}
                      </span>
                    </div>

                    {/* Task Title content */}
                    <div className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-3.5 transition-all shadow-sm">
                      <p className="text-xs font-semibold text-slate-700">
                        {item.taskTitle}
                      </p>

                      {/* Hacks or habits list */}
                      {item.hacks && item.hacks.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                          {item.hacks.map((hack, hIdx) => (
                            <span 
                              key={hIdx} 
                              className="text-[10px] text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1"
                            >
                              <ArrowRight className="w-2.5 h-2.5 text-purple-500" />
                              {hack}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
