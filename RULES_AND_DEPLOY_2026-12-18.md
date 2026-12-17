# Codegeist 2026 — official rules check + deployment routes (2026-12-18)

Checked live 2026-12-18 NZDT:
- Official rules: https://codegeist2026.devpost.com/rules
- Atlassian Developer Terms (linked from rules §4):
  https://developer.atlassian.com/platform/marketplace/atlassian-developer-terms/

## Rules findings that need Joy's specific approval before formal submission

1. **Indemnify in the hackathon rules themselves (§9.1.3).** Entrant agrees to
   "release, indemnify, defend and hold harmless" Atlassian/Devpost/prize
   suppliers against claims, expenses and liabilities (incl. reasonable
   attorneys' fees) arising from the entry, submission, participation, or
   prize use. Plain meaning: if someone sues Atlassian/Devpost over our
   entry, we could have to defend them and pay. This is the standard Devpost
   clause, but under Joy's first rule it still needs her specific waiver for
   this project before we formally submit.
2. **Indemnify again in Atlassian Developer Terms §8.5** (incorporated by
   rules §4: use of developer tools is subject to those terms; also
   `forge register --accept-terms` / Developer Space creation accepts them).
   Developer indemnifies/defends Atlassian against claims arising from the
   app, end-user relationships, or breach of the terms. §2.2 also makes the
   developer responsible for users creating Forge apps "that may incur usage
   fees" — our app calls no LLM/external service and requests only
   `read:jira-work`, so no usage-fee feature is used, but the clause exists.
   **Nothing has been created/agreed/paid. Do not run register/create-space/
   Rovo Studio until Joy approves these terms for this project.**
3. **Publicity (§7, §10):** sponsor/Devpost may promote the submission and
   use name, likeness, voice, image, hometown/country of contributors for
   the hackathon period + 3 years. Mitigation: enter under the existing
   neutral Devpost identity, no face on camera in the video (screen +
   voiceover or captions only), no real name in submission materials.
4. **Prize money (§8.4):** winners pay wiring/currency fees and their own
   taxes; non-US winners may need W-8BEN; identity verification + affidavit
   within 10 business days if we win (that step is Joy-only, only if won).
5. No entry fee / no purchase necessary. NZ is not on the excluded list.
   Deadline 2026-12-22 12:00 PT = 2026-12-23 09:00 NZDT. Judging
   2027-01-05 to 2027-02-03 PT; winners on/around 2027-02-15 09:00 PT.
   Criteria (20% each): technological implementation, design, potential
   impact, innovation, presentation. Submission needs: Forge app +
   installation link judges can install, <5 min public YouTube demo,
   category (Apps for Software Teams), explanation, testing instructions.
   Draft submissions may be saved before the deadline; after it, no changes.

## Deployment routes — status 2026-12-18

- Local: code complete, `npm run check` 11/11 tests pass (2026-12-18, after
  coverage/points/subtask/comment-pagination improvements). Forge CLI
  16.2.0 runs; `forge lint` requires login in this version, so manifest
  cannot be lint-validated anonymously. `manifest.yml` app.id still
  placeholder — never invent one.
- Vault Bearer token: still incompatible with Forge CLI Basic auth
  (2026-12-16 evidence). Do not ask Joy to re-paste into that card.
- Rovo Studio: still blocked on Developer Terms (indemnify + possible
  usage charges / paid plan). Not created, per instruction.
- **New verified free alternative — CI deploy (GitHub Actions or Bitbucket
  Pipelines):** Official Atlassian CI/CD guide: Forge CLI reads
  `FORGE_EMAIL` + `FORGE_API_TOKEN` environment variables, no `forge login`
  needed (https://developer.atlassian.com/platform/forge/set-up-cicd/).
  GitHub Free includes 2,000 Actions minutes/month on private repos
  (checked 2026-12-05 pricing summaries); Bitbucket Free includes 50
  Pipelines build minutes/month — one Forge deploy run is ~3.5 minutes, so
  either fits with no payment and no card. Prepared workflow:
  `.github/workflows/forge-deploy.yml` (manual dispatch only, secrets
  referenced by name only, uploads the registered manifest as an artifact
  so the real app.id can be committed back).
  What this route still needs from Joy (consolidated, once):
  a) approve the indemnify terms above for this project (rules §9 +
     Developer Terms §8.5) — this also covers `forge register` terms;
  b) put the Atlassian scoped token + email into the CI secret store
     herself (GitHub repo Settings → Secrets, or Bitbucket secured
     variables) — a new destination, not the old vault card; the value is
     never shown to Muse or in logs;
  c) a Jira site to install on (free developer/demo site) and, after
     production deploy, enabling Sharing in the developer console to copy
     the installation link (browser step Muse can do once logged in).
  Until (a)+(b), the workflow must not be run.

## Joy decision list (consolidated)
1. Waive indemnify for Codegeist/Context Triage specifically? (rules §9.1.3
   + Developer Terms §8.5; no payment/card involved; app is read-only,
   no LLM, no external calls — risk is the standard clause, not a fee.)
2. If yes: CI secret paste (one time) + confirm Jira developer/demo site.
3. Public YouTube demo under neutral channel identity, screen-only, no
   face/real name — confirm channel to use.
