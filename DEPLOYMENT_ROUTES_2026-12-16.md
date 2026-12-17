# Codegeist Context Triage — deployment route investigation (2026-12-16)

## Verified local state
- `npm run check`: 5/5 tests pass.
- `manifest.yml`: Forge `jira:issuePanel` + resolver, `read:jira-work` only, `app.id` still placeholder.
- Forge CLI 16.1.0 present in npx cache. Login still blocked by credential delivery, not code.
- Existing vault connection: Bearer placement to api.atlassian.com; surrogate GET /me returned 401 (prior verified attempts). CLI source (`@forge/cli-shared/out/auth/personal/token-authenticator.js`) builds `Authorization: Basic base64(email:token)` and calls `https://api.atlassian.com/graphql`. Bearer scoped token therefore cannot authenticate; raw token cannot be extracted from vault into CLI stdin/env.

## Route 1 — Developer Console web create/upload
- Official Forge docs: new Forge apps are created with CLI (`forge create`/`forge register`) inside a Developer Space; console views/manages apps, environments, Distribution/Sharing, installation link.
- Console Create dropdown creates OAuth 2.0 integration / Developer Space, not a code-upload Forge app. No official web upload/deploy for existing local Forge code found.
- Console is still required AFTER production deploy: Distribution → Sharing → copy installation link for judges.
- Verdict: cannot replace register/deploy for this codebase.

## Route 2 — Underlying API / OAuth / Basic via connector
- Underlying API is GraphQL at api.atlassian.com/graphql with Basic email:scoped-token (CLI source verified).
- Existing Bearer connector: incompatible (401 evidence).
- New OAuth 2.0 (3LO) connector: possible to register in console + auth.atlassian.com authorize/token, Bearer access token for product APIs. But no evidence OAuth 3LO scopes grant Forge app register/deploy GraphQL mutations; Forge deployment auth is documented only as scoped API token via CLI login/env. Reimplementing undocumented deploy mutations (bundle upload, versioning, install) is not a supported/reliable route before deadline.
- Basic connector would require Joy to paste a precomputed Basic value — repeat paste, rejected.
- Verdict: not executable without platform vault→CLI injection or Joy secure-terminal login.

## Route 3 — Connect / remote alternative
- Codegeist 2026 official page: build on Forge, integrate Jira/etc.; submit installation link + public YouTube demo <5min + category + explanation.
- Pure Connect app does not meet Forge requirement; Connect Marketplace submissions ended 2025-09-17, EOS 2027-01-31. Forge Remote still needs a Forge manifest/app registration+deploy, so same blocker.
- Verdict: Connect-only invalid; remote does not bypass.

## Route 4 — Must it be deployed to submit?
- Yes for a valid entry: judges need working installation link; sharing requires production deploy first (official Distribute docs step 1: CLI deploy to production, then console Sharing).
- Devpost form could physically be filled, but without installation link/demo of working app it fails stated requirements. Do not submit a non-working entry claiming deployed.

## NEW executable alternative — Rovo Studio App Builder (browser, parent-owned)
Official Atlassian Support: Studio apps are real Forge apps; describe in plain language, Build app, assign Developer Space, Publish to site/environment (Production), then Developer Console Distribution → Sharing → installation link. No CLI/token paste needed; uses Joy's existing Atlassian web session.
Constraints to verify in browser: account must have Studio access (Standard/Premium/Enterprise org), a Jira site where Joy is admin (free developer site), Developer Space creation may be prompted. Stop before any paid plan/card/Rovo credit purchase; report exact screen if blocked.

### Exact Studio prompt for parent browser task
"Build a Forge app named Context Triage for Jira. Add a Jira issue panel titled Context Triage. When an issue is opened, read only that issue, its linked issues and comments (read-only, minimum scopes, no external services, no LLM calls at runtime). Show: a readiness score 0-100, verdict Ready to ship / Needs attention / At risk, the specific context gaps (unassigned owner weighted by priority, thin/missing description, missing acceptance criteria, open is-blocked-by links, stale 7+ days, overdue/due within 2 days, latest comment is an unanswered question), action items extracted from comments containing TODO:/please/@name, and one clear next best action. Deterministic explainable rules only; every deduction names the exact gap. Then build the backend, assign/create a free Developer Space if prompted, publish to Production on my Jira developer site, and open Developer Console Distribution to enable Sharing for Jira and copy the installation link."

### After Studio publish (parent)
1. Verify panel on a real issue (detailed vs unassigned/blocked), screenshot.
2. Console Distribution → Sharing (Jira only), copy installation link, test link opens install screen.
3. Record <5min public YouTube demo, fill Devpost with SUBMISSION.md + installation link + testing instructions. Check 2026 rules indemnify clause before formal submit; Joy waiver needed if present.
4. Keep local code/tests as source-of-truth backup; note Studio-generated app id in manifest only if downloaded code provided.

## Root cause / owners
- Root cause: vault credential placement (Bearer surrogate) incompatible with Forge Basic-token CLI auth; no supported injection path. Not Joy's paste.
- Next owner: parent agent browser task for Rovo Studio route now; Joy only if Studio demands paid plan, site creation consent, or phone verification — consolidate, no token re-paste.
- Deadline: 2026-12-22 12:00 PT = 2026-12-23 09:00 NZDT. Submit early.
