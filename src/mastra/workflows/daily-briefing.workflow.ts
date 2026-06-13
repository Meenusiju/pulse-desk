import { createWorkflow, createStep } from "@mastra/core/workflows";
import { z } from "zod";
import { readinessAnalyzerAgent } from "@/mastra/agents/readiness-analyzer.agent";
import { wellnessCoachAgent } from "@/mastra/agents/wellness-coach.agent";

// Step 1 — Readiness analysis
const analyzeReadinessStep = createStep({
  id: "analyze-readiness",
  description: "Retrieve and analyze the employee's readiness score",
  inputSchema: z.object({ employeeId: z.string() }),
  outputSchema: z.object({ employeeId: z.string(), readinessAnalysis: z.string() }),
  execute: async ({ inputData }) => {
    const { employeeId } = inputData;
    const result = await readinessAnalyzerAgent.generate(
      `Analyze the readiness for employee ${employeeId} and return a structured summary.`
    );
    return { employeeId, readinessAnalysis: result.text };
  },
});

// Step 2 — Coaching based on readiness
const coachingStep = createStep({
  id: "generate-coaching",
  description: "Generate personalised daily coaching message based on readiness",
  inputSchema: z.object({ employeeId: z.string(), readinessAnalysis: z.string() }),
  outputSchema: z.object({ employeeId: z.string(), coachingMessage: z.string() }),
  execute: async ({ inputData }) => {
    const { employeeId, readinessAnalysis } = inputData;
    const result = await wellnessCoachAgent.generate(
      `Based on this readiness analysis for ${employeeId}: "${readinessAnalysis}"\n\nGenerate a personalised morning wellness briefing. Keep it under 150 words.`,
      {
        memory: {
          resource: employeeId,
          thread: `briefing-${employeeId}-${new Date().toISOString().split("T")[0]}`,
        },
      }
    );
    return { employeeId, coachingMessage: result.text };
  },
});

// Step 3 — Notify (inline — avoids tool.execute() type issues)
const notifyStep = createStep({
  id: "send-morning-brief",
  description: "Deliver the morning briefing notification to the employee",
  inputSchema: z.object({ employeeId: z.string(), coachingMessage: z.string() }),
  outputSchema: z.object({ notificationId: z.string(), delivered: z.boolean() }),
  execute: async ({ inputData }) => {
    const { employeeId, coachingMessage } = inputData;
    const notificationId = `notif_${Date.now()}`;
    console.log("[PulseDesk Morning Brief]", {
      notificationId,
      employeeId,
      type: "morning-brief",
      message: coachingMessage,
      sentAt: new Date().toISOString(),
    });
    return { notificationId, delivered: true };
  },
});

export const dailyBriefingWorkflow = createWorkflow({
  id: "daily-briefing",
  inputSchema: z.object({ employeeId: z.string() }),
  outputSchema: z.object({ notificationId: z.string(), delivered: z.boolean() }),
})
  .then(analyzeReadinessStep)
  .then(coachingStep)
  .then(notifyStep)
  .commit();
