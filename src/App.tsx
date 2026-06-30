import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Flame, 
  Layers, 
  Brain, 
  ShieldAlert, 
  Info, 
  Calendar, 
  HelpCircle,
  RefreshCw,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Task, DailyPlan, RescueModePlan, AIWorkloadRecommendation } from './types';
import { DEFAULT_TASKS } from './data/defaultTasks';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import DailyPlanWidget from './components/DailyPlanWidget';
import RescueModePanel from './components/RescueModePanel';
import RecommendationCard from './components/RecommendationCard';
import AILoader from './components/AILoader';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    // Try to load from localStorage first for smooth persistence
    try {
      const saved = localStorage.getItem('ai_productivity_tasks');
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [breakingDownTaskId, setBreakingDownTaskId] = useState<string | null>(null);
  const [dailyPlan, setDailyPlan] = useState<DailyPlan | null>(() => {
    try {
      const saved = localStorage.getItem('ai_productivity_daily_plan');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [generatingDailyPlan, setGeneratingDailyPlan] = useState(false);

  const [rescuePlan, setRescuePlan] = useState<RescueModePlan | null>(() => {
    try {
      const saved = localStorage.getItem('ai_productivity_rescue_plan');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [runningRescueMode, setRunningRescueMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [recommendation, setRecommendation] = useState<AIWorkloadRecommendation | null>(() => {
    try {
      const saved = localStorage.getItem('ai_productivity_recommendation');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);

  // Sync tasks to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('ai_productivity_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks to local storage:", e);
    }
  }, [tasks]);

  // Sync daily plan to localStorage
  useEffect(() => {
    try {
      if (dailyPlan) {
        localStorage.setItem('ai_productivity_daily_plan', JSON.stringify(dailyPlan));
      } else {
        localStorage.removeItem('ai_productivity_daily_plan');
      }
    } catch (e) {
      console.error("Failed to save daily plan:", e);
    }
  }, [dailyPlan]);

  // Sync rescue plan to localStorage
  useEffect(() => {
    try {
      if (rescuePlan) {
        localStorage.setItem('ai_productivity_rescue_plan', JSON.stringify(rescuePlan));
      } else {
        localStorage.removeItem('ai_productivity_rescue_plan');
      }
    } catch (e) {
      console.error("Failed to save rescue plan:", e);
    }
  }, [rescuePlan]);

  // Proactive Recommendation fetching
  const fetchRecommendation = async (currentTasks: Task[]) => {
    if (currentTasks.length === 0) {
      setRecommendation({
        currentWorkloadSummary: "Your queue is currently empty. Input high-impact objectives below and let the companion formulate your defense strategy.",
        highestRiskTask: "None",
        reasonForRisk: "No active workloads found in the workspace.",
        recommendedAction: "Establish a task entry to initiate AI-powered analysis.",
        aiConfidenceScore: 100,
      } as any);
      return;
    }

    setLoadingRecommendation(true);

    try {
      const response = await fetch('/api/recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: currentTasks })
      });

      if (!response.ok) {
        throw new Error("Failed to load live AI stress analytics.");
      }

      const result = await response.json();
      setRecommendation(result);

      // Sync custom AI reasonings back into the tasks safely!
      if (result.taskReasonings && result.taskReasonings.length > 0) {
        setTasks(prev => prev.map(t => {
          const matchingReasoning = result.taskReasonings.find((r: any) => r.taskId === t.id);
          if (matchingReasoning) {
            return { ...t, aiReasoning: matchingReasoning.reasoning };
          }
          return t;
        }));
      }

      try {
        localStorage.setItem('ai_productivity_recommendation', JSON.stringify(result));
      } catch (e) {
        console.error("Local storage sync error:", e);
      }
    } catch (err: any) {
      console.warn("Failed to update workload insights:", err);
    } finally {
      setLoadingRecommendation(false);
    }
  };

  // Trigger recommendation recalculation automatically when active tasks change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecommendation(tasks);
    }, 1200); // 1.2s debounce to prevent spamming on rapid additions/clicks

    return () => clearTimeout(timer);
  }, [tasks.length, tasks.filter(t => t.completed).length]);

  // Reset state to default tasks
  const handleResetToDefaults = () => {
    if (window.confirm("This will reset your task list and clear active AI plans. Continue?")) {
      setTasks(DEFAULT_TASKS);
      setDailyPlan(null);
      setRescuePlan(null);
      setErrorMessage(null);
    }
  };

  // Add a task
  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'completed' | 'subtasks' | 'aiBreakdownLoaded'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      completed: false,
      subtasks: [],
      aiBreakdownLoaded: false
    };
    setTasks(prev => [newTask, ...prev]);
  };

  // Toggle overall task status
  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const nextCompleted = !task.completed;
        // If completing the parent, automatically check all existing subtasks
        const updatedSubtasks = task.subtasks.map(sub => ({
          ...sub,
          completed: nextCompleted
        }));
        return {
          ...task,
          completed: nextCompleted,
          subtasks: updatedSubtasks
        };
      }
      return task;
    }));
  };

  // Toggle single subtask status
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const updatedSubtasks = task.subtasks.map(sub => {
          if (sub.id === subtaskId) {
            return { ...sub, completed: !sub.completed };
          }
          return sub;
        });
        
        // If all subtasks are completed, do we mark the parent completed?
        // Let's keep parent completion manual, but automatically uncheck parent if subtask is unchecked
        const anyUncompleted = updatedSubtasks.some(s => !s.completed);
        return {
          ...task,
          subtasks: updatedSubtasks,
          completed: !anyUncompleted ? task.completed : false
        };
      }
      return task;
    }));
  };

  // Delete task
  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    // Clean up corresponding items in rescue triage matrix if active
    if (rescuePlan) {
      setRescuePlan(prev => {
        if (!prev) return null;
        return {
          ...prev,
          triageMatrix: prev.triageMatrix.filter(item => item.taskId !== id)
        };
      });
    }
  };

  // Add a manual subtask
  const handleAddSubtask = (taskId: string, title: string, estimationMinutes: number) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const newSub = {
          id: `sub-${Date.now()}`,
          title,
          completed: false,
          estimationMinutes
        };
        return {
          ...task,
          subtasks: [...task.subtasks, newSub],
          aiBreakdownLoaded: true // marked as loaded since they customized it
        };
      }
      return task;
    }));
  };

  // AI Task Breakdown Button handler
  const handleTriggerBreakdown = async (taskId: string) => {
    const targetTask = tasks.find(t => t.id === taskId);
    if (!targetTask) return;

    setBreakingDownTaskId(taskId);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: targetTask })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status} breakdown failure.`);
      }

      const result = await response.json();
      
      setTasks(prev => prev.map(task => {
        if (task.id === taskId) {
          // Format returned breakdown into proper subtask objects
          const subtasks = result.subtasks.map((sub: any, idx: number) => ({
            id: `sub-ai-${Date.now()}-${idx}`,
            title: sub.title,
            completed: false,
            estimationMinutes: sub.estimationMinutes || 25
          }));
          return {
            ...task,
            subtasks,
            aiBreakdownLoaded: true,
            aiBreakdownTip: result.aiBreakdownTip,
            aiBreakdownDetails: result.aiBreakdownDetails
          };
        }
        return task;
      }));
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to trigger AI breakdown.");
    } finally {
      setBreakingDownTaskId(null);
    }
  };

  // AI Daily Plan Button handler
  const handleGenerateDailyPlan = async () => {
    const activeTasks = tasks.filter(t => !t.completed);
    if (activeTasks.length === 0) return;

    setGeneratingDailyPlan(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/daily-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: activeTasks })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status} planning failure.`);
      }

      const result = await response.json();
      setDailyPlan(result);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to generate AI Daily Plan.");
    } finally {
      setGeneratingDailyPlan(false);
    }
  };

  // Deadline Rescue Mode Button handler
  const handleTriggerRescueMode = async () => {
    const activeTasks = tasks.filter(t => !t.completed);
    if (activeTasks.length === 0) return;

    setRunningRescueMode(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/rescue-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: activeTasks })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status} rescue flow failure.`);
      }

      const result = await response.json();
      setRescuePlan(result);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to initialize Rescue Mode.");
    } finally {
      setRunningRescueMode(false);
    }
  };

  // Action methods triggered inside Rescue Mode Matrix:
  
  // De-escalate / reschedule a task
  const handleDeescalateTask = (taskId: string, newDate: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, deadline: newDate, priority: 'low' as const };
      }
      return t;
    }));

    // Soft update in local triage view
    if (rescuePlan) {
      setRescuePlan(prev => {
        if (!prev) return null;
        return {
          ...prev,
          triageMatrix: prev.triageMatrix.map(item => {
            if (item.taskId === taskId) {
              return {
                ...item,
                strategy: 'defer' as const,
                reason: "User manually pushed deadline back by 7 days. Backlog stress de-escalated."
              };
            }
            return item;
          })
        };
      });
    }
  };

  // Drop / Archive task completely
  const handleDropTask = (taskId: string) => {
    handleDeleteTask(taskId);
  };

  // Mark task completed directly from Rescue Mode
  const handleCompleteTask = (taskId: string) => {
    handleToggleTask(taskId);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 flex flex-col selection:bg-purple-100 selection:text-purple-700">
      
      {/* Dynamic Header */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-display font-bold text-slate-800 flex items-center gap-2 tracking-tight">
                AI Productivity Companion
                <span className="text-[10px] font-mono font-bold text-purple-600 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-full uppercase tracking-widest hidden sm:inline-block">
                  v2.4
                </span>
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 font-mono">
                Anchored to June 30, 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetToDefaults}
              className="text-xs text-slate-600 hover:text-slate-800 px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Reset tasks to system defaults"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Error notification banner if any API fails */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex gap-3 items-start max-w-3xl mx-auto animate-fade-in text-rose-800">
            <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-rose-700">System Constraint Encountered</p>
              <p className="text-[11px] text-rose-600 leading-normal">
                {errorMessage}
              </p>
              <p className="text-[10px] text-rose-500/80">
                Tip: Ensure you have added your <code className="bg-rose-100 px-1 py-0.5 rounded text-rose-800 font-mono">GEMINI_API_KEY</code> in the **Secrets** panel on the top-right of your AI Studio environment.
              </p>
            </div>
          </div>
        )}

        {/* Dynamic Warning Alert: Lagging Backlog detection */}
        {tasks.filter(t => !t.completed && t.deadline < '2026-06-30').length > 0 && !rescuePlan && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-7xl mx-auto shadow-sm">
            <div className="flex gap-3 items-start">
              <div className="p-1.5 bg-amber-100 border border-amber-200 rounded-lg text-amber-600 shrink-0">
                <Flame className="w-4 h-4 animate-bounce" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-amber-800">Urgency Spike Detected</p>
                <p className="text-[11px] text-amber-700">
                  Multiple high-priority active tasks are past their deadlines. It is highly recommended to activate **Deadline Rescue Mode** to triage.
                </p>
              </div>
            </div>
            <button
              onClick={handleTriggerRescueMode}
              disabled={runningRescueMode}
              className="bg-amber-500 hover:bg-amber-600 text-white text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap self-end md:self-auto cursor-pointer"
            >
              {runningRescueMode ? "Triaging..." : "Triage Backlog Now"}
            </button>
          </div>
        )}

        {/* Proactive AI Workload Stress Diagnostic Recommendation Card */}
        <RecommendationCard 
          recommendation={recommendation}
          loading={loadingRecommendation}
          onRefresh={() => fetchRecommendation(tasks)}
          hasTasks={tasks.length > 0}
        />

        {/* Layout Bento-grid: Structured for single-screen visual flow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANELS: Provision task & Current queue list (7 of 12 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <TaskInput onAddTask={handleAddTask} />
            
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-display font-bold text-slate-800 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-600" />
                  Active Task Queue
                </h2>
                <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200">
                  {tasks.length} total
                </span>
              </div>

              <TaskList 
                tasks={tasks}
                onToggleTask={handleToggleTask}
                onToggleSubtask={handleToggleSubtask}
                onDeleteTask={handleDeleteTask}
                onTriggerBreakdown={handleTriggerBreakdown}
                breakingDownTaskId={breakingDownTaskId}
                onAddSubtask={handleAddSubtask}
              />
            </div>
          </div>

          {/* RIGHT PANELS: Daily cron schedule & Rescue workspace (5 of 12 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Daily Chrono Planner Widget */}
            <DailyPlanWidget 
              dailyPlan={dailyPlan}
              loading={generatingDailyPlan}
              onGeneratePlan={handleGenerateDailyPlan}
              tasks={tasks}
            />

            {/* Quick manual tip box */}
            <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex gap-3 items-start">
              <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 leading-normal">
                <span className="font-semibold text-slate-800">How to use:</span> Input your goals for today, click <strong className="text-purple-600">Break Down Task</strong> inside any card to reveal dynamic AI actions, then trigger <strong className="text-purple-600">Chrono Daily Plan</strong> to synthesize your 8-hour schedule.
              </p>
            </div>
          </div>

        </div>

        {/* BOTTOM FULL-WIDTH PROTOCOL WORKSPACE: Deadline Rescue Mode (rendered at the bottom so it gets full visual space to handle critical tasks) */}
        <div className="border-t border-slate-200 pt-6">
          <RescueModePanel 
            rescuePlan={rescuePlan}
            loading={runningRescueMode}
            onTriggerRescue={handleTriggerRescueMode}
            tasks={tasks}
            onDeescalateTask={handleDeescalateTask}
            onDropTask={handleDropTask}
            onCompleteTask={handleCompleteTask}
          />
        </div>

      </main>

      {/* Humble Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-400 mt-auto">
        <p>© 2026 AI Productivity Companion • Built in Google AI Studio • Active UTC Clock</p>
      </footer>

      {/* Global AI Processing Overlay / Loader */}
      {(breakingDownTaskId !== null || generatingDailyPlan || runningRescueMode || loadingRecommendation) && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xl max-w-sm w-full">
            <AILoader 
              messages={[
                breakingDownTaskId !== null ? "Estimating effort..." :
                generatingDailyPlan ? "Optimizing schedule..." :
                runningRescueMode ? "Generating rescue strategy..." :
                "Analyzing workload...",
                "Synthesizing cognitive metrics...",
                "Synchronizing timeline defenses..."
              ]} 
              intervalMs={2000}
            />
          </div>
        </div>
      )}
    </div>
  );
}
