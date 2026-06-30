export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  estimationMinutes: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  deadline: string; // YYYY-MM-DD
  completed: boolean;
  category?: string;
  subtasks: SubTask[];
  aiReasoning?: string; // e.g. "High Priority because only 12 hours remain and estimated effort is 3 hours."
  aiBreakdownLoaded?: boolean;
  aiBreakdownTip?: string;
  aiBreakdownDetails?: {
    estimatedTotalTime: number;
    difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
    suggestedOrder: string[];
    timeline: string[];
  };
}

export interface DailyPlanItem {
  timeSlot: string; // e.g. "09:00 - 10:30"
  taskTitle: string;
  focusType: 'deep_work' | 'light_task' | 'break' | 'review';
  hacks: string[];
}

export interface DailyPlan {
  timeline: DailyPlanItem[];
  focusRatio: string; // e.g., "75% deep focus, 25% recovery"
  aiProductivityQuote: string;
}

export interface RescueTriageItem {
  taskId: string;
  taskTitle: string;
  strategy: 'execute_now' | 'delegate_or_automate' | 'defer' | 'drop';
  reason: string;
}

export interface RescueModePlan {
  urgencyLevel: 'moderate' | 'high' | 'critical';
  riskScore: number; // 0-100
  whyInDanger: string;
  tasksToPostpone: string[];
  tasksToCompleteToday: string[];
  newOptimizedSchedule: string[];
  estimatedProbabilityOfFinishing: number; // percentage (e.g., 75)
  triageMatrix: RescueTriageItem[];
  survivalSteps: string[]; // Step-by-step for the next 2 hours
  coachingMessage: string;
}

export interface AIWorkloadRecommendation {
  currentWorkloadSummary: string;
  highestRiskTask: string;
  reasonForRisk: string;
  recommendedAction: string;
  aiConfidenceScore: number; // percentage
}
