# MAGI-2.5 MCP Server

MAGI-2.5 is Sand.ai's 1080p synced-audio video generation model (released December 28, 2026) for 4–30 second clips, `@video1` remakes, and shot extensions.
The stdio MCP server exposes three tools for planning, submitting and checking video tasks for the [MAGI-2.5 API](https://beatapi.io/magi-2-5-api), following the [MAGI-2.5 API documentation](https://beatapi.io/docs/api-reference/video-api/magi-2-5).

[MAGI-2.5 video examples and prompts](https://beatapi.io/magi-2-5-prompts) · [API pricing](https://beatapi.io/pricing) · [Video walkthrough](#video-walkthrough)

![MAGI-2.5 MCP Server](cover.png)

## MAGI-2.5 API specs

| Setting | Value |
| --- | --- |
| Model ID | `magi-2.5-beta` |
| Duration | 4–30 whole seconds (default 5) |
| Resolution | 1080p |
| Aspect ratios | 16:9 (default), 9:16, 1:1, 4:3, 3:4, 21:9 |
| Synced audio | Always on, included at no extra cost |
| Multimodal references | Up to 10 images, 5 videos and 5 audio clips at no extra cost |
| Pricing | $1.20 per clip for any supported duration (December 2026) |
| Failed-job refund | Automatic 100% refund for failed or moderation-blocked jobs |

The `magi-2.5-beta` model accepts 1–15,000 prompt characters. Setting `generate_audio: false` returns HTTP 400. Use the [MAGI-2 API](https://beatapi.io/magi-2-api) for silent clips or fixed start and end frames.

## Video walkthrough

[![MAGI-2.5 API Beta | $1.20 per 1080p Video with Sound, Pricing & Python Guide](https://i.ytimg.com/vi/uOxIEkwsLIw/maxresdefault.jpg)](https://www.youtube.com/watch?v=uOxIEkwsLIw)

Watch the 3m25s English walkthrough on YouTube: [MAGI-2.5 API Beta | $1.20 per 1080p Video with Sound, Pricing & Python Guide](https://www.youtube.com/watch?v=uOxIEkwsLIw)

- `00:00` MAGI-2.5 API Live Overview
- `00:35` MAGI-2.5 vs MAGI-2 (482B Open Weights)
- `01:20` Real Pricing & Multi-Model Routing Math
- `02:10` MAGI-2.5 Beta API Request & Limits
- `02:50` Quick Start & Migration Links

Russian version (3m24s): [MAGI-2.5 API Beta | 120 ₽/видео в 1080p со звуком, цены и пример на Python](https://www.youtube.com/watch?v=UN4KIm1tjnQ)

## MCP tools

| Tool | Action | Read-only | Spends credits | Host permit |
| --- | --- | --- | --- | --- |
| `plan_beta` | Validate locally without a key | Yes | No | None |
| `create_beta` | Submit one task and return its ID | No | Yes | Single use |
| `resume_beta` | Read an existing task with the API key | Yes | No | None |

## Connect over stdio

From a trusted 0.2.1 checkout with Node.js 22.14+, run `npm ci --ignore-scripts` and `npm run inspect:offline`. The inspection checks tool discovery and planning without credentials.

### Claude Desktop and Cursor

Add the server to the client's MCP configuration. Replace the absolute path with your checkout.

```json
{
  "mcpServers": {
    "magi-video": {
      "command": "node",
      "args": ["/absolute/path/to/magi-2-5-mcp/server.cjs"]
    }
  }
}
```

### Claude Code and CLI

```sh
claude mcp add --transport stdio magi-video -- node /absolute/path/to/magi-2-5-mcp/server.cjs
claude mcp list
```

Other stdio clients can launch `node /absolute/path/to/magi-2-5-mcp/server.cjs` directly. Call `plan_beta` with `{"prompt":"Track a paper boat in the rain."}`. Expect `dryRun: true`, `request.model: "magi-2.5-beta"` and five seconds.

## Approve one paid task

1. Review the exact `plan_beta` draft, reference permissions and current [API pricing](https://beatapi.io/pricing). Obtain explicit approval for one clip.
2. Start a private process with `BEATAPI_API_KEY` and a fresh UUID in `BEATAPI_BETA_REQUEST_ID` from host secret storage. Call `create_beta` with the reviewed input plus `"confirmBetaPaid": true`. Validation errors preserve the permit. The first valid call consumes the permit before dispatch. Remove the permit before restarting.
3. Save `task.id` privately. For a pending task, call `resume_beta` with `taskId` and the returned `delay`. Read `task.urls` on success.

After HTTP 409, timeout or uncertain delivery, check task history. Never resubmit automatically. A local timeout does not cancel a remote task. Polling uses `GET /v1/tasks/{task_id}` with an eight-second default interval for pending jobs, at most 60 reads in ten minutes and a 20-second request limit.

Keep keys, prompts, IDs and media links private. Generated URLs last at least 72 hours. Save the MP4 to your own storage.

## Upgrade from 0.1.0 to 0.2.0

Replace `compare_migration`, `create_baseline` and `resume_baseline` with `plan_beta`, `create_beta` and `resume_beta`. Discard old task IDs and permissions. Neither `BEATAPI_REQUEST_ID` nor `confirmPaid` authorizes a submission.

## Companion MAGI-2.5 repositories

| Repository | Use |
| --- | --- |
| [magi-2-5-api](https://github.com/BeatAPI/magi-2-5-api) | Python and TypeScript SDK |
| [magi-2-5-mcp](https://github.com/BeatAPI/magi-2-5-mcp) | MCP tools over stdio |
| [n8n-nodes-magi-2-5](https://github.com/BeatAPI/n8n-nodes-magi-2-5) | Manual n8n workflow |
| [comfyui-magi-2-5](https://github.com/BeatAPI/comfyui-magi-2-5) | ComfyUI workflow node |
| [awesome-magi-2-5-prompts](https://github.com/BeatAPI/awesome-magi-2-5-prompts) | 1080p examples and bilingual prompts |
| [open-weight video API economics benchmark](https://github.com/BeatAPI/open-weight-video-api-economics-benchmark) | Self-hosting cost comparisons |

## Glama

[![BeatAPI/magi-2-5-mcp MCP server](https://glama.ai/mcp/servers/BeatAPI/magi-2-5-mcp/badges/score.svg)](https://glama.ai/mcp/servers/BeatAPI/magi-2-5-mcp)
