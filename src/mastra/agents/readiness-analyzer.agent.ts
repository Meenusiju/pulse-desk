import { Agent } from "@mastra/core/agent";
import { anthropic } from "@ai-sdk/anthropic";
import { getEmployeeReadiness } from "@/mastra/tools/get-employee-readiness";

export const readinessAnalyzerAgent = new Agent({
  id: "readiness-analyzer",
  name: "readinessAnalyzer",
  instructions: `You are a readiness analysis engine. Your sole job is to retrieve and interpret readiness data.

Call get_employee_readiness for the given employee ID. Return a structured analysis:
1. Overall readiness score and mode
2. Which component (sleep, HRV, or calendar load) is the primary driver
3. One-sentence recommendation for the wellness coach to act on

Be precise and brief. Output JSON-structured data when used in workflows.`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_employee_readiness: getEmployeeReadiness,
  },
});
