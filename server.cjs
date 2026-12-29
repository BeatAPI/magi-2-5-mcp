#!/usr/bin/env node
"use strict";
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const {
  StdioServerTransport,
} = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");
const { plan, compare, poll } = require("./client.cjs");
const server = new McpServer({
  name: "magi-2-5-mcp",
  version: require("./package.json").version,
});
const fields = {
  prompt: z.string().min(1).max(15000),
  duration: z.number().int().min(4).max(30).optional(),
};
const key = process.env.BEATAPI_API_KEY;
let permit = process.env.BEATAPI_REQUEST_ID;
function tool(name, description, schema, readOnly, fn) {
  server.registerTool(
    name,
    {
      description,
      inputSchema: z.strictObject(schema),
      annotations: {
        readOnlyHint: readOnly,
        destructiveHint: !readOnly,
        openWorldHint: name !== "compare_migration",
      },
    },
    async (args) => {
      try {
        return {
          content: [{ type: "text", text: JSON.stringify(await fn(args)) }],
        };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: error.message }],
        };
      }
    },
  );
}
tool(
  "compare_migration",
  "Plan MAGI-2.5 migration against MAGI-2 locally. No charge.",
  fields,
  true,
  (input) => compare(input),
);
tool(
  "create_baseline",
  "MAGI-2.5 migration report with one paid MAGI-2 baseline. Requires human approval and a one-use host permit.",
  { ...fields, confirmPaid: z.literal(true) },
  false,
  async ({ confirmPaid, ...input }) => {
    if (!permit || !key)
      throw new Error("Paid creation disabled. Host authorization required.");
    // Validate before consuming the single permit. Never restore it after dispatch.
    plan(input);
    const requestId = permit;
    permit = undefined;
    return compare(input, { apiKey: key, confirmPaid, requestId, wait: false });
  },
);
tool(
  "resume_baseline",
  "Update a MAGI-2.5 migration report by reading the existing MAGI-2 baseline task.",
  {
    taskId: z.string().regex(/^task_[A-Za-z0-9_-]{1,128}$/),
    delay: z.number().int().min(0).max(600).optional(),
  },
  true,
  (args) => poll(args.taskId, key, args.delay ?? 8),
);
server.connect(new StdioServerTransport()).catch(() => {
  console.error("Unable to start MCP transport");
  process.exitCode = 1;
});
