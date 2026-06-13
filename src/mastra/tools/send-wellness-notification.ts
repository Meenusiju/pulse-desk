import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const sendWellnessNotification = createTool({
  id: "send_wellness_notification",
  description:
    "Send a simulated wellness notification to an employee via their preferred channel (in-app, email, or Slack). Returns delivery confirmation.",
  inputSchema: z.object({
    employeeId: z.string().describe("The employee ID, e.g. emp_001"),
    type: z
      .enum(["break-reminder", "challenge-update", "coach-nudge", "morning-brief"])
      .describe("Type of notification to send"),
    message: z.string().describe("The notification message content"),
    channel: z
      .enum(["in-app", "email-simulation", "slack-simulation"])
      .optional()
      .describe("Delivery channel (default: in-app)"),
  }),
  outputSchema: z.object({
    notificationId: z.string(),
    employeeId: z.string(),
    type: z.string(),
    channel: z.string(),
    message: z.string(),
    sentAt: z.string(),
    deliveryStatus: z.enum(["delivered", "simulated"]),
  }),
  execute: async (inputData) => {
    const { employeeId, type, message, channel = "in-app" } = inputData;

    const notification = {
      notificationId: `notif_${Date.now()}`,
      employeeId,
      type,
      channel,
      message,
      sentAt: new Date().toISOString(),
      deliveryStatus: "simulated" as const,
    };

    console.log("[PulseDesk Notification]", JSON.stringify(notification, null, 2));

    return notification;
  },
});
