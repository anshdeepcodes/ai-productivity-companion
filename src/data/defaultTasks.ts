import { Task } from "../types";

export const DEFAULT_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Finalize Quarterly Budget Report",
    description: "Review expenditures with finance team and prepare visual deck for board presentation.",
    priority: "high",
    deadline: "2026-06-29", // Yesterday (overdue to trigger Rescue Mode!)
    completed: false,
    category: "Finance",
    aiReasoning: "Urgency critical because this was due 24 hours ago. Delay blocks downstream executive reviews.",
    subtasks: [
      { id: "sub-1-1", title: "Consolidate Q2 spreadsheets", completed: true, estimationMinutes: 45 },
      { id: "sub-1-2", title: "Verify ledger discrepancies", completed: false, estimationMinutes: 30 },
      { id: "sub-1-3", title: "Design slide templates", completed: false, estimationMinutes: 60 }
    ],
    aiBreakdownLoaded: true,
    aiBreakdownTip: "Double-check the rounding formula on the pivot table. Break down the design step to prevent perfectionism stall.",
    aiBreakdownDetails: {
      estimatedTotalTime: 135,
      difficulty: "hard",
      suggestedOrder: ["Consolidate Q2 spreadsheets", "Verify ledger discrepancies", "Design slide templates"],
      timeline: [
        "9:00 AM - Spreadsheet reconciliation",
        "10:15 AM - Discrepancy resolving",
        "11:00 AM - Slides final draft"
      ]
    }
  },
  {
    id: "task-2",
    title: "Deploy Auth System Refactor",
    description: "Switch legacy session cookies to modern secure JWT tokens with Refresh Tokens flow.",
    priority: "high",
    deadline: "2026-06-30", // Today!
    completed: false,
    category: "Engineering",
    aiReasoning: "High Priority because only 14 hours remain today and estimated remaining implementation effort is 1.5 hours.",
    subtasks: [
      { id: "sub-2-1", title: "Implement token endpoints in Express", completed: true, estimationMinutes: 45 },
      { id: "sub-2-2", title: "Verify JWT token validation middleware", completed: true, estimationMinutes: 20 },
      { id: "sub-2-3", title: "Test token refresh flow on client logout", completed: false, estimationMinutes: 40 }
    ],
    aiBreakdownLoaded: true,
    aiBreakdownTip: "Conduct a manual token hijacking check in a local browser session first to find edge cases quickly.",
    aiBreakdownDetails: {
      estimatedTotalTime: 105,
      difficulty: "medium",
      suggestedOrder: ["Implement token endpoints", "Verify middleware validation", "Test refresh tokens"],
      timeline: [
        "1:00 PM - Code endpoint logic",
        "1:45 PM - Run verification script",
        "2:15 PM - Manual login/logout simulation"
      ]
    }
  },
  {
    id: "task-3",
    title: "Draft Technical Blog Post on AI Agents",
    description: "Write an introductory article about state management in server-side AI applications.",
    priority: "medium",
    deadline: "2026-07-03", // Future
    completed: false,
    category: "Marketing",
    aiReasoning: "Medium Priority because deadline is in 3 days. We recommend 45 minutes of daily drafting to avoid stress.",
    subtasks: [],
    aiBreakdownLoaded: false
  },
  {
    id: "task-4",
    title: "Update API Documentation & Schemas",
    description: "Document new parameters added in v2 endpoints for developers.",
    priority: "low",
    deadline: "2026-07-08", // Future
    completed: true,
    category: "Engineering",
    aiReasoning: "Low Priority because task is already completed successfully.",
    subtasks: [
      { id: "sub-4-1", title: "Generate Swagger schema files", completed: true, estimationMinutes: 30 },
      { id: "sub-4-2", title: "Commit changes to main developer portal repo", completed: true, estimationMinutes: 15 }
    ],
    aiBreakdownLoaded: true,
    aiBreakdownTip: "Autogenerate description text blocks directly from source code comments to save time.",
    aiBreakdownDetails: {
      estimatedTotalTime: 45,
      difficulty: "easy",
      suggestedOrder: ["Generate Swagger schemas", "Commit changes"],
      timeline: [
        "Completed in 45 minutes total."
      ]
    }
  }
];

