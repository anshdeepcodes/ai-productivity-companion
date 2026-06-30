# AI Productivity Companion: Project Brief & Architecture

A premium full-stack cognitive workflow coordinator and smart scheduler designed to eradicate executive dysfunction, defeat procrastination barriers, and rescue overwhelmed professionals from complex deadline paralysis.

---

## 1. Problem Statement Selected

### The Challenge: "Cognitive Paralysis under Backlog Accumulation"
Modern knowledge workers, developers, and designers are constantly exposed to information overload. When a backlog of tasks grows and deadlines approach, individuals suffer from **decision fatigue** and **executive dysfunction**. 

Key aspects of this psychological bottleneck include:
*   **Decomposition Inertia**: High-level goals (e.g., *"Design Landing Page V2"*) are too abstract, triggering immediate procrastination because the brain cannot easily identify the next atomic step.
*   **Circadian Mismatch**: Standard calendars treat all hours as equal. They do not account for cognitive fatigue, leading to burnout by scheduling high-focus sprints when cognitive resources are depleted.
*   **Overwhelm Panic**: When multiple critical deadlines overlap, instead of triaging rationally, users experience a freeze state ("deadline paralysis"), resulting in overdue deliverables.
*   **Lack of Priority Rationalization**: Traditional todo lists fail to explain *why* something is important, treating all priority levels as static indicators rather than dynamic, context-aware factors.

---

## 2. Solution Overview

The **AI Productivity Companion** is an advanced cognitive workflow manager. Operating as a full-stack, client-server application, it acts as an intelligent assistant that transforms a chaotic backlog into a structured, executable roadmap.

By utilizing **Gemini 3.5 Flash** with precise JSON Schema matching via the `@google/genai` SDK, the companion provides:
*   **Proactive Focus Diagnostics**: Continuously scans the task queue to explain the priority of every single task, evaluates stress risks, and identifies the single highest-risk goal with actionable explanations.
*   **Goal Decomposition (Task Breakdown)**: Deconstructs abstract objectives into actionable, micro-estimated subtasks, providing personalized psychological hacks and custom timelines to bypass starting friction.
*   **AI Chrono Daily Plan**: Synthesizes an optimized 8-hour daily schedule starting at 09:00 AM. It intelligently interleaves deep-focus blocks (under 90 minutes) with cognitive recovery windows, administrative sprints, and visual calibration.
*   **Deadline Rescue Protocol**: An emergency triage panel designed for extreme overstimulation. It maps tasks into the *Eisenhower Triage Matrix* (Execute, Defer, Automate/Simplify, Drop), calculates a backlog risk index, and builds a strict **2-Hour Survival Plan** backed by calming stoic coaching advice.

---

## 3. Key Features

| Feature Module | User-Facing Value | Underlying AI / Engineering Mechanism |
| :--- | :--- | :--- |
| **Proactive Diagnostic Report** | Provides real-time stress assessment and shows decision-engine confidence scores. | Lazily called server-side analyzer utilizing model parameters to compute risk weights. |
| **Actionable Subtask Breakdown** | Decomposes abstract titles into 3-6 steps with minute estimations, suggested order, and psychological tips. | Direct structured parsing utilizing standard enum definitions and specific subtask constraints. |
| **AI Chrono Daily Plan** | Outputs a beautifully structured, chronological schedule matching circadian rhythms. | Contextual prompt injection matching current dates, priorities, and remaining effort into a balanced 8-hour block. |
| **Deadline Rescue Mode** | An aggressive "crisis" board dividing tasks into tactical protocols to reduce immediate scope. | Prompt-driven crisis triage utilizing strict classification schema (`execute_now`, `defer`, `delegate_or_automate`, `drop`). |
| **Adaptive Task Matrix** | Allows manual modification, adding custom milestones, deletion, and completing tasks on the fly. | Interactive React frontend synchronization coupled with lightweight local persistence. |

---

## 4. Key Workflows & Data Orchestration

### A. Dynamic Task Breakdown Workflow
When a user clicks **"Break Down Task"** inside a card, the application routes the request through the Express backend to Gemini, ensuring zero API key exposure to the browser.

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant Express as Express Backend
    participant Gemini as Google Gemini API
    
    User->>Express: POST /api/breakdown { task }
    Note over Express: Lazily retrieves securely stored GEMINI_API_KEY
    Express->>Gemini: generateContent(gemini-3.5-flash) with Strict responseSchema
    Note over Gemini: Computes 3-6 actionable steps,<br/>duration, timeline, and<br/>cognitive hack.
    Gemini-->>Express: Returns JSON matching responseSchema
    Express-->>User: Returns compiled JSON payload
    Note over User: Renders custom timeline & sequence with entry transition
```

---

### B. Deadline Rescue & Backlog Triage Workflow
When the backlog contains multiple overdue tasks, or the user is mentally blocked, they trigger the **Deadline Rescue Mode**.

```mermaid
flowchart TD
    A[User triggers AI Rescue Protocol] --> B{Are there active tasks?}
    B -- No --> C[Display Empty State Warning]
    B -- Yes --> D[Express Server gathers all active Tasks, priorities, and deadlines]
    D --> E[Gemini API evaluates Stress level and maps Triage Matrix]
    E --> F[Gemini estimates completion probability & builds Next 2-Hour survival steps]
    F --> G[Frontend renders Tactical Coach dispatch & Action Board]
    G --> H[User executes: Mark Done, Postpone, De-escalate, or Purge task]
```

---

## 5. System Architecture

The application is built using a **fully decoupled Client-Server architecture** to keep sensitive keys hidden and ensure heavy processing is done asynchronously on the server.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE (React)                        │
│                                                                        │
│   ┌─────────────────────┐   ┌──────────────────┐   ┌───────────────┐   │
│   │   Task Input Form   │   │  Task Queue list │   │  Rescue Panel │   │
│   └─────────────────────┘   └──────────────────┘   └───────────────┘   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP JSON Payload
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        EXPRESS BACKEND (Node.js)                       │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                        LAZY API CLIENT                         │   │
│   │            (Extracts GEMINI_API_KEY from Sandbox env)          │   │
│   └───────────────────────────────┬────────────────────────────────┘   │
│                                   │ Secure API Handshake
│                                   ▼
│   ┌───────────────┐ ┌───────────────┐ ┌────────────────┐ ┌─────────────┐   │
│   │ /api/breakdown│ │/api/daily-plan│ │/api/recommend  │ │/api/rescue  │   │
│   └───────┬───────┘ └───────┬───────┘ └───────┬────────┘ └───────┬─────┘   │
└───────────┼─────────────────┼─────────────────┼──────────────────┼─────┘
            ▼                 ▼                 ▼                  ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       GOOGLE GEMINI ENGINE                             │
│                                                                        │
│                    Model Selected: gemini-3.5-flash                    │
│                                                                        │
│       • Strict responseSchema matching                                 │
│       • Structured JSON-Mime-Type rendering                            │
│       • Subsecond response generation with zero lag                    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Technologies Used

*   **Runtime Environment**: Node.js (with full ES6 Module support and `tsx` execution).
*   **Frontend Library**: React 19 (Hooks, Contexts, and pure modular components).
*   **Build Bundler**: Vite 6 + ESbuild (compiles server files into self-contained `dist/server.cjs` for lightning-fast container startup).
*   **Styling Engine**: Tailwind CSS v4 (incorporates modern fluid variables, elegant typography matching, and safe responsive styling).
*   **Visual Assets & Icons**: Lucide React (complete clean geometric iconography).
*   **Animation Engine**: Motion (`motion/react` layout animations, fade-ins, and step-by-step staggering).

---

## 7. Google Technologies Utilized

### A. Google Gemini API (`@google/genai`)
The application is built entirely on the modern, next-generation `@google/genai` SDK. It utilizes **Gemini 3.5 Flash** (`gemini-3.5-flash`), which provides:
1.  **Low Latency**: Renders subtask breakdowns and daily plans in under 1 second.
2.  **Structured JSON Schemas**: Every response matches strict TypeScript interfaces. The backend enforces these interfaces using `responseMimeType: "application/json"` and `responseSchema` definitions, preventing any parsing crashes.

### B. Google AI Studio
*   Used for initial prompt prototyping, context tuning, and system instruction design.
*   Enforces secure **Secrets Management** — all API keys are maintained outside of the codebase using `process.env.GEMINI_API_KEY`, keeping your production client completely secure.

### C. Google Cloud Run
*   The application is fully containerized and hosted on Google Cloud Run.
*   Configured behind an Nginx reverse proxy routing all traffic exclusively to Port `3000`.
*   Supports scale-to-zero operations, ensuring zero resource waste when idle, and booting up instantaneously upon incoming HTTP requests.
