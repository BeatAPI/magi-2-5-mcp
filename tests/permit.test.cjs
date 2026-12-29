const test = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync, readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
  StdioClientTransport,
} = require("@modelcontextprotocol/sdk/client/stdio.js");

async function withPermit(mode, check) {
  const tmp = mkdtempSync(join(tmpdir(), "permit-"));
  const log = join(tmp, "methods");
  writeFileSync(log, "");
  const client = new Client({ name: "permit-test", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [
      "--require",
      require.resolve("./mock-fetch.cjs"),
      require.resolve("../server.cjs"),
    ],
    env: {
      BEATAPI_API_KEY: "offline-marker",
      BEATAPI_REQUEST_ID: "offline-permit-12345",
      TEST_LOG: log,
      TEST_MODE: mode,
    },
  });
  const create = (prompt = "boat") =>
    client.callTool({
      name: "create_baseline",
      arguments: { prompt, confirmPaid: true },
    });
  try {
    await client.connect(transport);
    await check(create, () => readFileSync(log, "utf8"));
    assert.equal(readFileSync(log, "utf8"), "POST\n");
  } finally {
    await client.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}
function assertUsed(result) {
  assert.ok(result.isError);
  assert.match(result.content[0].text, /authorization required/);
}
function assertCreated(result) {
  assert.ok(!result.isError);
  assert.equal(
    JSON.parse(result.content[0].text).baseline.task.status,
    "queued",
  );
}
test("blank and malformed prompts preserve authorization until corrected", () =>
  withPermit("ok", async (create, methods) => {
    for (const input of ["   ", "\t\n\u3000", "\ud800"]) {
      assert.ok((await create(input)).isError);
      assert.equal(methods(), "");
    }
    assertCreated(await create());
    assertUsed(await create());
  }));
test("concurrent paid calls dispatch one POST", () =>
  withPermit("ok", async (create) => {
    const results = await Promise.all([create(), create()]);
    assertCreated(results.find((r) => !r.isError));
    assertUsed(results.find((r) => r.isError));
  }));
test("uncertain delivery does not rearm the permit", () =>
  withPermit("disconnect", async (create) => {
    const failure = await create();
    assert.ok(failure.isError);
    assert.match(failure.content[0].text, /Transport/);
    assert.doesNotMatch(failure.content[0].text, /offline-marker/);
    assertUsed(await create());
  }));
