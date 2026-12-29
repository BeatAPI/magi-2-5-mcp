# MAGI-2.5 API migration | MCP server

[BeatAPI overview](https://beatapi.io/magi-2-5-api) · **[Beta API docs](https://beatapi.io/docs/api-reference/video-api/magi-2-5-beta)** | Earlier coverage · [GitBook](https://beatapi.gitbook.io/beatapi/model-guides/magi-2-5-api-guide) · [Spotify EP18](https://open.spotify.com/episode/4Ocvc2pnZ9D3D5NZxC58st) · [Zenodo preprint](https://zenodo.org/records/25748790)

Ask your assistant for an offline migration checklist over MCP. **This tool cannot submit MAGI-2.5 Beta jobs.** Approve a paid comparison only if you want a MAGI-2 baseline.

![MAGI-2.5 migration checklist for MCP server](cover.png)

## Inspect a migration plan over stdio

In a source checkout, use Node.js 22.14+ and run `npm ci --ignore-scripts`. Connect a private MCP client with the absolute path to this server.

```json
{
  "mcpServers": {
    "magi-migration": {
      "command": "node",
      "args": ["/absolute/path/to/magi-2-5-mcp/server.cjs"]
    }
  }
}
```

1. Call `compare_migration` with `{"prompt":"Track a paper boat through a stone arch in soft rain."}`. Review the target checklist and the proposed baseline request offline.
2. To record a paid baseline for this comparison, review the price, require host confirmation, and inject BEATAPI_API_KEY and a fresh UUID in BEATAPI_REQUEST_ID through the host's secret manager. Call `create_baseline` with the same brief and `confirmPaid` set to true. Invalid input preserves the permit. The first valid attempt consumes it, even if delivery is uncertain. Clear the permit before restarting.
3. For a pending baseline, pass its returned ID and delay to `resume_baseline` as `taskId` and `delay`. Only the credential is needed. The result pairs the readiness checklist with the updated task. Keep the original brief privately. Allow ten minutes plus overhead in your host or resume by ID later.

Run `npm test` for offline protocol and concurrency checks. Never grant paid access to an unattended assistant.

## Read the migration report

Use the same shot brief to decide what you can carry forward. For a paper boat passing under an arch, record whether it stays in frame and whether the rain sound matches the scene. Keep those observations with your brief for a future comparison. No MAGI-2.5 output has been measured here.

| Check on 2026-12-29 | MAGI-2.5 target | MAGI-2 baseline |
| --- | --- | --- |
| Role in this planner | Migration checklist | Optional paid comparison |
| Request | Verify the current request fields before migration | This planner uses text, 4–30 whole seconds, 16:9, 1080p and synchronized audio |
| Price | Check current pricing for the selected version | $0.64 for eight seconds at the listed rate |
| Result | No submission, task or video | Optional paid task with a private URL on success |

The planner uses a fixed `target.status` value. It does not check service availability. Use `target.verifyBeforeMigration` as a checklist. Only `baseline.request` contains a request body. For a paid comparison, `baseline.task` contains the task state instead. Never assume the target will accept the same fields. Recheck the official contract and pricing before using either side.

[Self-hosting cost study · replication files (v2026.12.1)](https://github.com/BeatAPI/open-weight-video-api-economics-benchmark/releases/tag/v2026.12.1) · [BeatAPI gallery](https://beatapi.io/magi-2-5-prompts)

## Avoid duplicate charges

A paid comparison submits one baseline request. Use a fresh UUID for each separately approved job. Within 24 hours, the same idempotency key and byte-identical request can replay a successful response. On an interrupted submission or HTTP 409, check task history before doing anything else. On HTTP 401 check the credential, on 402 check the balance, and on 429 wait before checking again.

Polling follows the server delay, with an eight-second fallback, up to 60 reads or ten minutes. Each request has a 20-second limit. Failure or an unexpected response stops the client. A local timeout does not cancel a submitted job. Protect the brief, task ID, key and output URL. The client never downloads the video.
