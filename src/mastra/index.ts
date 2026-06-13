import { Mastra } from "@mastra/core";
import { wellnessCoachAgent } from "@/mastra/agents/wellness-coach.agent";
import { readinessAnalyzerAgent } from "@/mastra/agents/readiness-analyzer.agent";
import { hrIntelligenceAgent } from "@/mastra/agents/hr-intelligence.agent";
import { dailyBriefingWorkflow } from "@/mastra/workflows/daily-briefing.workflow";
import { wellnessMCPServer } from "@/mastra/mcp/wellness-mcp-server";

export const mastra = new Mastra({
  agents: {
    wellnessCoach: wellnessCoachAgent,
    readinessAnalyzer: readinessAnalyzerAgent,
    hrIntelligence: hrIntelligenceAgent,
  },
  workflows: {
    dailyBriefing: dailyBriefingWorkflow,
  },
  mcpServers: {
    wellness: wellnessMCPServer,
  },
});

export { wellnessCoachAgent, readinessAnalyzerAgent, hrIntelligenceAgent };
