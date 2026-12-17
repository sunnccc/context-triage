# Codegeist Forge 安全登录 — Joy 最少一步

结论（2026-12-16 核官方文档）：Forge CLI 没有浏览器 OAuth 登录；唯一路线是 Atlassian API scoped token + 邮箱。Joy 上次建的是普通 token（当时我指错了），官方现要求 Create API token with scopes → app 选 Forge → 默认推荐 scopes。

## Joy 只做这一步（约1分钟）
1. 打开 https://id.atlassian.com/manage-profile/security/api-tokens （已登录 sunflower）
2. 点「创建有范围的 API 令牌 / Create API token with scopes」（不是普通那个）
3. 名字 Forge CLI，过期选最短够用（7天即可，覆盖12-23截止），app 选 Forge，scopes 保持默认推荐，点 Create token，点 Copy。
4. 不要发聊天。把复制的令牌粘贴到 Muse 弹出的安全输入卡（parent 重新发卡，provider atlassian-forge-scoped），提交后告诉 Muse「贴好了」。

## Muse 之后全包
- 注意：安全卡存的凭证目前喂不进 Forge CLI 子进程（Bearer placement 与 Atlassian Basic 不符，surrogate 无法 stdin）。parent 需先确认受支持的 vault→CLI 注入路线；若无，备选是 Joy 在 Muse 提供的受保护终端里亲自跑：
  forge login --email sunflower555aa@gmail.com --read-token
  然后粘贴令牌回车（stdin 不进历史/进程列表，官方推荐）。
- 登录后：forge register "Context Triage" → forge deploy → forge install --demo-site 验证面板 → production deploy + Sharing 评委链接 → 录<5分钟演示 → 核2026 rules indemnify 原文（有则 Joy 单独批准）→ Devpost 提前提交（截止2026-12-22 12:00 PT）。

来源：https://developer.atlassian.com/platform/forge/getting-started/ ；https://developer.atlassian.com/platform/forge/cli-reference/login/
