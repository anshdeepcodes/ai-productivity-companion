import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to lazily initialize or get Gemini client safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it via the Settings > Secrets menu.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// AI Task Breakdown Endpoint
app.post("/api/breakdown", async (req, res) => {
  try {
    const { task } = req.body;
    if (!task || !task.title) {
      return res.status(400).json({ error: "Task title is required." });
    }

    const ai = getGeminiClient();
    const prompt = `You are an elite productivity strategist.
Break down this task into exactly 3 to 6 logical, highly actionable subtasks with estimated time in minutes.
Also, classify the total complexity of this task and construct a sequential timeline.
Provide a single high-impact psychological or productivity tip (under 30 words) for accomplishing this specific task (e.g. using cognitive reframing, standard habits, or memory hacks).

Task Title: ${task.title}
Task Description: ${task.description || "No description provided"}
Priority: ${task.priority || "medium"}
Deadline: ${task.deadline || "No deadline set"}

Ensure your output matches the responseSchema exactly. Keep subtask titles clear, punchy, and beginner-friendly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subtasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Punchy, action-oriented subtask title." },
                  estimationMinutes: { type: Type.INTEGER, description: "Estimated duration in minutes. Range: 5 to 120." }
                },
                required: ["title", "estimationMinutes"]
              },
              description: "List of breakdown subtasks."
            },
            aiBreakdownTip: { 
              type: Type.STRING, 
              description: "A single, highly specific psychological or productivity strategy under 30 words." 
            },
            aiBreakdownDetails: {
              type: Type.OBJECT,
              properties: {
                estimatedTotalTime: { type: Type.INTEGER, description: "Sum of all estimated subtask minutes." },
                difficulty: { 
                  type: Type.STRING, 
                  description: "Must be exactly 'easy', 'medium', 'hard', or 'extreme'." 
                },
                suggestedOrder: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Chronological sequence of subtask names to tackle."
                },
                timeline: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Staged hours outline, e.g. ['0-30 mins: Read outline', '30-90 mins: Write code']."
                }
              },
              required: ["estimatedTotalTime", "difficulty", "suggestedOrder", "timeline"]
            }
          },
          required: ["subtasks", "aiBreakdownTip", "aiBreakdownDetails"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI model.");
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Breakdown Error:", error);
    return res.status(500).json({ 
      error: error.message || "Failed to generate AI breakdown. Make sure your GEMINI_API_KEY is configured." 
    });
  }
});

// AI Daily Plan Endpoint
app.post("/api/daily-plan", async (req, res) => {
  try {
    const { tasks } = req.body;
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({ error: "At least one task is required to build a daily plan." });
    }

    const ai = getGeminiClient();
    
    // Format tasks for model prompt with enhanced priorities & deadlines
    const tasksSummary = tasks.map((t, idx) => {
      const subtasksStr = t.subtasks && t.subtasks.length > 0 
        ? t.subtasks.map((s: any) => `  - ${s.title} (${s.estimationMinutes}m)`).join("\n") 
        : "  - No specific subtasks yet";
      return `${idx + 1}. [${t.priority.toUpperCase()} PRIORITY] "${t.title}"
   Description: ${t.description || "N/A"}
   Deadline: ${t.deadline || "N/A"}
   Completed: ${t.completed ? "Yes" : "No"}
   Subtasks:
${subtasksStr}`;
    }).join("\n\n");

    const prompt = `You are an expert cognitive designer and productivity planner.
Create a beautifully balanced chronological 8-hour daily schedule starting from 9:00 AM based on the user's current task list, their priorities, deadlines, and remaining estimated effort.
Integrate real focus blocks (deep work), lighter administration tasks, rest breaks (Pomodoro/cognitive recovery), and a brief review period.

Tasks for Today:
${tasksSummary}

Strict Guidelines:
1. Align the schedule items Chronologically.
2. Group tasks or subtasks logically based on priority and deadline pressure.
3. Keep focus blocks under 90 minutes.
4. Provide highly specific "productivity hacks" or cognitive tips for each time slot (e.g. "hydrate before", "binaural beats", "standing desk", "zero distractions").
5. Return a calculated overall focus ratio (e.g., "75% deep focus, 25% recovery").
6. Provide an inspiring, bespoke, highly personalized productivity quote/advice targeted at their unique mix of tasks.

Ensure the output matches the responseSchema exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timeSlot: { type: Type.STRING, description: "Time window, e.g. '09:00 - 10:30' or '11:00 - 11:30'" },
                  taskTitle: { type: Type.STRING, description: "Task title, break name, or focus topic." },
                  focusType: { 
                    type: Type.STRING, 
                    description: "Must be exactly 'deep_work', 'light_task', 'break', or 'review'." 
                  },
                  hacks: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING }, 
                    description: "1-2 brief behavioral hacks or setup tips for this slot." 
                  }
                },
                required: ["timeSlot", "taskTitle", "focusType", "hacks"]
              }
            },
            focusRatio: { 
              type: Type.STRING, 
              description: "Summary ratio of deep work to breaks/light tasks, e.g. '70/30' or '80/20'." 
            },
            aiProductivityQuote: { 
              type: Type.STRING, 
              description: "A customized, powerful stoic advice or motivating sentence based on their work load." 
            }
          },
          required: ["timeline", "focusRatio", "aiProductivityQuote"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI model.");
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Daily Plan Error:", error);
    return res.status(500).json({ 
      error: error.message || "Failed to generate AI Daily Plan. Make sure your GEMINI_API_KEY is configured." 
    });
  }
});

// AI Proactive Recommendation & Reasoning Endpoint
app.post("/api/recommendation", async (req, res) => {
  try {
    const { tasks } = req.body;
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.json({
        currentWorkloadSummary: "Your queue is currently empty. Input high-impact objectives below and let the companion formulate your defense strategy.",
        highestRiskTask: "None",
        reasonForRisk: "No active workloads found in the workspace.",
        recommendedAction: "Establish a task entry to initiate AI-powered analysis.",
        aiConfidenceScore: 100,
        taskReasonings: []
      });
    }

    const ai = getGeminiClient();

    const tasksSummary = tasks.map((t, idx) => {
      const subCount = t.subtasks ? t.subtasks.length : 0;
      const completedSubCount = t.subtasks ? t.subtasks.filter((s: any) => s.completed).length : 0;
      return `ID: ${t.id} | Title: "${t.title}" | Priority: ${t.priority.toUpperCase()} | Deadline: ${t.deadline} | Completed: ${t.completed ? "Yes" : "No"} | Subtasks: ${completedSubCount}/${subCount}`;
    }).join("\n");

    const prompt = `You are a high-performance executive coach. Analyze the user's active backlog below.
Provide:
1. A highly professional, motivating workload summary of their current situation (under 50 words).
2. The exact title of the highest risk task (this should be the task closest to/past its deadline with highest remaining effort).
3. The structural reason why this task is at highest risk.
4. One single highly recommended immediate task action to rescue their scope.
5. An AI confidence score (50 to 100) on how likely they are to succeed if they take this step.
6. A custom reasoning string for EACH active task. Explain the logical 'why' behind its priority or urgency.
   IMPORTANT: For each task reasoning, explain exactly why it holds its priority level based on deadline proximity and estimated effort.
   Example pattern: "High priority because only 12 hours remain and estimated effort is 3 hours." or "Medium priority because deadline is 3 days away, offering comfortable pacing."

Active tasks:
${tasksSummary}

Ensure the output matches the responseSchema exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            currentWorkloadSummary: { type: Type.STRING },
            highestRiskTask: { type: Type.STRING },
            reasonForRisk: { type: Type.STRING },
            recommendedAction: { type: Type.STRING },
            aiConfidenceScore: { type: Type.INTEGER },
            taskReasonings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING },
                  reasoning: { type: Type.STRING }
                },
                required: ["taskId", "reasoning"]
              }
            }
          },
          required: ["currentWorkloadSummary", "highestRiskTask", "reasonForRisk", "recommendedAction", "aiConfidenceScore", "taskReasonings"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI model.");
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Recommendation Error:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate AI recommendations."
    });
  }
});

// Deadline Rescue Mode Endpoint (Premium Hackathon Report Edition)
app.post("/api/rescue-mode", async (req, res) => {
  try {
    const { tasks } = req.body;
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({ error: "No tasks provided to triage." });
    }

    const ai = getGeminiClient();

    const tasksSummary = tasks.map((t, idx) => {
      const subs = t.subtasks ? t.subtasks.map((s: any) => `- ${s.title} (${s.completed ? 'Done' : 'Pending'})`).join(", ") : "None";
      return `ID: ${t.id} | Title: "${t.title}" | Priority: ${t.priority.toUpperCase()} | Deadline: ${t.deadline} | Completed: ${t.completed ? "Yes" : "No"} | Subtasks: ${subs}`;
    }).join("\n");

    const prompt = `You are a high-stakes crisis manager and productivity architect. The user is severely overwhelmed with multiple deadlines or lagging task backlog.
We need a comprehensive, highly tactical rescue blueprint.

Perform a ruthless triage of their tasks. Map them into the following strategic categories:
- 'execute_now': Critical-urgency, high-impact tasks that MUST be completed or heavily processed immediately.
- 'delegate_or_automate': Tasks that can be automated with tools/AI, templated, or simplified.
- 'defer': Tasks that have soft deadlines or lower impact and should be pushed to next week.
- 'drop': Unimportant tasks that should be removed from their scope entirely.

Current Tasks:
${tasksSummary}

Instructions:
1. Calculate a comprehensive Risk Score (0-100) of their current backlog.
2. Formulate a precise reasoning ('whyInDanger') detailing exactly why they are currently slipping behind.
3. List the titles of tasks to postpone to free up focus today ('tasksToPostpone').
4. List the titles of tasks that must be finished today ('tasksToCompleteToday').
5. Construct a new optimized hourly schedule of activities ('newOptimizedSchedule') to reclaim control.
6. Estimate the statistical probability of finishing on time (0 to 100) if they follow this schedule.
7. Provide an individual tactic/strategy for each task inside 'triageMatrix'.
8. Create 3 to 4 sequential physical "survival steps" to execute over the next 2 hours.
9. Write a calming, direct, powerful stoic coaching message.

Ensure the output matches the responseSchema exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            urgencyLevel: { 
              type: Type.STRING, 
              description: "Must be exactly 'moderate', 'high', or 'critical'." 
            },
            riskScore: { 
              type: Type.INTEGER, 
              description: "Score from 0 to 100 on threat level." 
            },
            whyInDanger: { 
              type: Type.STRING, 
              description: "Core bottleneck diagnostic analysis." 
            },
            tasksToPostpone: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of task titles that should be rescheduled immediately."
            },
            tasksToCompleteToday: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of task titles that must be completed today."
            },
            newOptimizedSchedule: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Hourly timetable recommendation for today."
            },
            estimatedProbabilityOfFinishing: { 
              type: Type.INTEGER, 
              description: "Calculated probability percentage from 0 to 100." 
            },
            triageMatrix: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING, description: "The ID of the task." },
                  taskTitle: { type: Type.STRING, description: "The title of the task." },
                  strategy: { 
                    type: Type.STRING, 
                    description: "Must be exactly 'execute_now', 'delegate_or_automate', 'defer', or 'drop'." 
                  },
                  reason: { type: Type.STRING, description: "Tactical explanation of this assignment." }
                },
                required: ["taskId", "taskTitle", "strategy", "reason"]
              }
            },
            survivalSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Action-packed survival steps for the next 120 minutes."
            },
            coachingMessage: { 
              type: Type.STRING, 
              description: "Direct, supportive, non-hype executive coach dispatch." 
            }
          },
          required: [
            "urgencyLevel", 
            "riskScore", 
            "whyInDanger", 
            "tasksToPostpone", 
            "tasksToCompleteToday", 
            "newOptimizedSchedule", 
            "estimatedProbabilityOfFinishing", 
            "triageMatrix", 
            "survivalSteps", 
            "coachingMessage"
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI model.");
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (error: any) {
    console.error("Rescue Mode Error:", error);
    return res.status(500).json({ 
      error: error.message || "Failed to trigger Rescue Mode. Make sure your GEMINI_API_KEY is configured." 
    });
  }
});

// Serve frontend build or handle Dev mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite middleware in development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static assets from built dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Productivity companion running on http://localhost:${PORT}`);
  });
}

startServer();
