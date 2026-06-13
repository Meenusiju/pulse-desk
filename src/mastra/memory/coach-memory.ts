import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

export const coachMemory = new Memory({
  storage: new LibSQLStore({
    id: "pulsedesk-memory",
    url: process.env.MASTRA_DB_URL ?? ":memory:",
    authToken: process.env.TURSO_AUTH_TOKEN,
  }),
  options: {
    lastMessages: 20,
  },
});
