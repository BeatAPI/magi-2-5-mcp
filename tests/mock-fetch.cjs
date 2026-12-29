// Preloaded only in the test server. Never forward a request.
const { appendFileSync } = require("node:fs");
const { setTimeout: sleep } = require("node:timers/promises");
global.fetch = async (_url, options) => {
  if (JSON.parse(options.body).model !== "magi-2.5-beta")
    throw Error("Unexpected model");
  appendFileSync(process.env.TEST_LOG, options.method + "\n");
  await sleep(50);
  if (process.env.TEST_MODE === "disconnect") throw new Error("offline-marker");
  return {
    status: 201,
    json: async () => ({
      data: {
        id: "task_demo",
        task_kind: "video",
        capability_id: require("../client.cjs").MODEL,
        status: "queued",
        poll_after_seconds: 8,
      },
    }),
  };
};
