#!/usr/bin/env node
/**
 * [INPUT]: MCP SDK、Zod 与本地客户端。
 * [OUTPUT]: 三个标准输入输出工具。
 * [POS]: 隔离宿主许可与模型参数。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
"use strict";
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const {
  StdioServerTransport,
} = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");
const { plan, generate, poll } = require("./client.cjs");
const server = new McpServer({
  name: "magi-2-5-mcp",
  version: require("./package.json").version,
});
const fields = {
  prompt: z
    .string()
    .min(1)
    .refine((x) => [...x].length <= 15000),
  aspect_ratio: z
    .enum(["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"])
    .optional(),
  reference_images: z.array(z.string()).min(1).max(10).optional(),
  reference_videos: z.array(z.string()).min(1).max(5).optional(),
  reference_audios: z.array(z.string()).min(1).max(5).optional(),
  duration: z.number().int().min(4).max(30).optional(),
};
const key = process.env.BEATAPI_API_KEY;
let permit = process.env.BEATAPI_BETA_REQUEST_ID;
function tool(name, description, schema, readOnly, fn) {
  server.registerTool(
    name,
    {
      description,
      inputSchema: z.strictObject(schema),
      annotations: {
        readOnlyHint: readOnly,
        destructiveHint: !readOnly,
        openWorldHint: name !== "plan_beta",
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
  "plan_beta",
  "Prepare a MAGI-2.5 video request locally. No network calls.",
  fields,
  true,
  (input) => generate(input),
);
tool(
  "create_beta",
  "Submit one billed MAGI-2.5 video only after human approval and a one-use host permit.",
  { ...fields, confirmBetaPaid: z.literal(true) },
  false,
  async ({ confirmBetaPaid, ...input }) => {
    if (
      !permit ||
      !/^[a-zA-Z0-9_-]{16,80}$/.test(permit) ||
      !key ||
      !/^\S+$/.test(key)
    )
      throw new Error("Paid creation disabled. Host authorization required.");
    // Validate before consuming the single permit. Never restore it after dispatch.
    plan(input);
    const requestId = permit;
    permit = undefined;
    return generate(input, {
      apiKey: key,
      confirmBetaPaid,
      requestId,
      wait: false,
    });
  },
);
tool(
  "resume_beta",
  "Read an existing MAGI-2.5 video task using GET only.",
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
