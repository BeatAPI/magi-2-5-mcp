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
    env: {
      BEATAPI_API_KEY: "offline-marker",
      BEATAPI_REQUEST_ID: "old-baseline-permit",
      BEATAPI_BETA_REQUEST_ID: "",
    },
  });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), [
      "create_beta",
      "plan_beta",
      "resume_beta",
    ]);
    const call = (name, args) => client.callTool({ name, arguments: args });
    assert.ok(
      (await call("create_baseline", { prompt: "boat", confirmPaid: true }))
        .isError,
    );
    assert.ok(
      (await call("create_beta", { prompt: "boat", confirmPaid: true }))
        .isError,
    );
    const refs = await call("plan_beta", {
      prompt: "@image1",
      reference_images: ["https://img.example.org/a"],
    });
    assert.deepEqual(
      JSON.parse(refs.content[0].text).request.reference_images,
      ["https://img.example.org/a"],
    );
    const preview = await call("plan_beta", { prompt: "boat" });
    const draft = JSON.parse(preview.content[0].text);
    assert.ok(draft.dryRun);
    assert.equal(draft.request.model, "magi-2.5-beta");
    assert.equal(draft.request.prompt, "boat");
    for (const args of [
      { prompt: "boat" },
      { prompt: "boat", confirmBetaPaid: true },
      { prompt: "boat", confirmBetaPaid: "true" },
    ])
      assert.ok((await call("create_beta", args)).isError);
    assert.ok((await call("resume_beta", { taskId: "../bad" })).isError);
    assert.ok(
      (await call("plan_beta", { prompt: "boat", model: "other" })).isError,
    );
  } finally {
    await client.close();
  }
});
