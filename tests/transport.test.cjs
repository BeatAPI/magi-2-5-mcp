const test = require("node:test"),
  assert = require("node:assert/strict");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
  StdioClientTransport,
} = require("@modelcontextprotocol/sdk/client/stdio.js");
test("stdio handshake, tool discovery, dry run, strict inputs and host lock", async () => {
  const client = new Client({ name: "test", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["server.cjs"],
    env: { BEATAPI_API_KEY: "", BEATAPI_REQUEST_ID: "" },
  });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), [
      "compare_migration",
      "create_baseline",
      "resume_baseline",
    ]);
    const call = (name, args) => client.callTool({ name, arguments: args });
    const preview = await call("compare_migration", { prompt: "boat" });
    const draft = JSON.parse(preview.content[0].text);
    assert.ok(draft.dryRun);
    assert.equal(draft.target.status, "coming_soon");
    assert.equal(draft.baseline.request.prompt, "boat");
    for (const args of [
      { prompt: "boat" },
      { prompt: "boat", confirmPaid: true },
      { prompt: "boat", confirmPaid: "true" },
    ])
      assert.ok((await call("create_baseline", args)).isError);
    assert.ok((await call("resume_baseline", { taskId: "../bad" })).isError);
    assert.ok(
      (await call("compare_migration", { prompt: "boat", model: "other" }))
        .isError,
    );
  } finally {
    await client.close();
  }
});
