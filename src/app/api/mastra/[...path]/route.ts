import { NextResponse } from "next/server";

// Mastra REST API is available at localhost:4111 when running `npm run mastra:dev`
// In production, tools and agents are called directly via Next.js routes
export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "Mastra API is registered. Run `npm run mastra:dev` to access the Mastra playground at localhost:4111.",
    agents: ["wellnessCoach", "readinessAnalyzer", "hrIntelligence"],
    workflows: ["dailyBriefing"],
    mcpServers: ["wellness"],
  });
}

export async function POST() {
  return NextResponse.json({ status: "ok" });
}
