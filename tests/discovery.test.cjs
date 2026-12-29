const test = require("node:test");
const assert = require("node:assert/strict");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
  StdioClientTransport,
} = require("@modelcontextprotocol/sdk/client/stdio.js");
test("discover and plan with no credentials", async () => {
  const client = new Client({ name: "offline-inspector", version: "1.0.0" });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [require.resolve("../server.cjs")],
      env: {},
    }),
  );
  try {
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    assert.deepEqual(names, ["create_beta", "plan_beta", "resume_beta"]);
    const plan = await client.callTool({
      name: "plan_beta",
      arguments: { prompt: "A paper boat in the rain." },
    });
    const { dryRun, request } = JSON.parse(plan.content[0].text);
    assert.equal(dryRun, true);
    assert.equal(request.model, "magi-2.5-beta");
    assert.ok(
      (
        await client.callTool({
          name: "create_beta",
          arguments: { prompt: "boat", confirmBetaPaid: true },
        })
      ).isError,
    );
    console.log(
      JSON.stringify({
        names,
        dryRun,
        model: request.model,
        paidDisabled: true,
      }),
    );
  } finally {
    await client.close();
  }
});
