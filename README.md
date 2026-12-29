# MAGI-2.5 Beta | MCP server

[BeatAPI overview](https://beatapi.io/magi-2-5-api) · **[Beta API docs](https://beatapi.io/docs/api-reference/video-api/magi-2-5-beta)** | Earlier coverage · [GitBook](https://beatapi.gitbook.io/beatapi/model-guides/magi-2-5-api-guide) · [Spotify EP18](https://open.spotify.com/episode/4Ocvc2pnZ9D3D5NZxC58st) · [Zenodo preprint](https://zenodo.org/records/25748790)

Ask your assistant to preview a video request locally. In 0.2.0, **only `create_beta` can spend credits**. It requires human approval and a one-use permit from the host.

![MAGI-2.5 API for MCP](cover.png)

## Preview a shot over stdio

Use Node.js 22.14+ in a trusted 0.2.0 checkout. Install dependencies with `npm ci --ignore-scripts`. Run `npm run inspect:offline` to check tool discovery and planning without a key. Connect your private MCP client using the absolute server path.

```json
{
  "mcpServers": {
    "magi-beta": {
      "command": "node",
      "args": ["/absolute/path/to/magi-2-5-mcp/server.cjs"]
    }
  }
}
```

The configuration above runs from source. Registry publication is pending. With a trusted 0.2.0 package installed, use its `magi-2-5-mcp` executable as the command with no arguments.

Call `plan_beta` with `{"prompt":"A paper boat in the rain."}`. Look for `dryRun: true`, `request.model` equal to `magi-2.5-beta` and a five-second duration. Optional `reference_images`, `reference_videos` and `reference_audios` take arrays of public HTTPS URLs (up to 10 images, 5 videos and 5 audio clips). Planning checks inputs locally without fetching media, current prices or service status.

## Migrate from 0.1.0

Replace `compare_migration`, `create_baseline` and `resume_baseline` with the three Beta tools. Discard old baseline permissions. Neither `BEATAPI_REQUEST_ID` nor `confirmPaid` authorizes Beta. Never pass an old MAGI-2 task to the new tools.

1. Use `plan_beta` to review the exact inputs. Check [current pricing](https://api.beatapi.io/v1/pricing) and obtain human approval for one video. Never grant unattended paid access.
2. Only after approval, start a private server process with `BEATAPI_API_KEY` and a fresh UUID in `BEATAPI_BETA_REQUEST_ID` from the host’s secret manager. Call `create_beta` with the same inputs plus `"confirmBetaPaid": true`. Invalid input leaves the permit intact. The first valid submission consumes it before dispatch, even if delivery is uncertain. Clear it from the host before restarting. Never reuse a permit.
3. Save the returned `task.id` privately. For a pending job, pass it as `taskId` with the returned `delay` to `resume_beta`. This uses GET only and needs the key and a Beta task ID. No payment permit is needed. The default delay is eight seconds. Read `task.urls` on success.

If a submission is interrupted or times out, check task history before taking any further action. Never resubmit automatically. Polling stops after 60 reads or ten minutes, with a 20-second limit per request. A local timeout does not cancel a remote job. Keep keys, prompts, IDs and output links private. No paid generation was tested for this guide.

[Self-hosting cost study · replication files (v2026.12.1)](https://github.com/BeatAPI/open-weight-video-api-economics-benchmark/releases/tag/v2026.12.1) · [BeatAPI gallery](https://beatapi.io/magi-2-5-prompts)

## Glama

[![BeatAPI/magi-2-5-mcp MCP server](https://glama.ai/mcp/servers/BeatAPI/magi-2-5-mcp/badges/score.svg)](https://glama.ai/mcp/servers/BeatAPI/magi-2-5-mcp)
