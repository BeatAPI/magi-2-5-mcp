# magi-2-5-mcp - MAGI-2.5 API 集成
Node.js 22.14+ + MCP SDK + Zod

server.cjs - 标准输入输出工具与宿主单次许可
server.json - 工具注册信息与环境变量说明
client.cjs - 视频请求校验、提交与只读查询
Dockerfile - 容器运行入口
glama.json - 服务目录配置
package.json - 包元数据与离线检查命令
tests/ - 离线契约测试
README.md - 安装、预览和付费操作边界
.github/workflows/ - 提交与拉取请求的离线验证

默认只预览。付费提交需要明确审批与新许可。
超时或冲突时先查历史，不自动重提。
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
