# Aegis Guard — Build Plan & Long-Term Monetization Strategy

## Executive Summary

**Aegis Guard** is a Gno.land-native agent governance protocol: an on-chain policy engine + escrow vault (`r/aegis`) with a reusable package (`p/aegis`) and off-chain pre-flight guardrails (`shield/`). Built for the **Gnome Tavern Hackathon** (deadline: Dec 18, 2026), it positions Trestle DeFi as core Gno.land security infrastructure with a clear path to recurring revenue.

---

## Why Gno.land Enables Long-Term Funding

| Mechanism | Value | Timeline |
|-----------|-------|----------|
| **Hackathon + Retention Pool** | $500–$2K upfront + up to $30K retention | Dec 2026 – Q1 2027 |
| **Gno.land Grants (gnolang/grants)** | Milestone-based funding for reusable infra | Post-hackathon |
| **GovDAO / Game of Realms** | Ongoing rewards for high-impact package contributions | Continuous |
| **Mainnet Early-Mover Advantage** | Low competition, core upgrades shipping (gnoclient, gnoweb AI, Adena multisig) | Now |

---

## Repository Structure

```
aegis-guard/
├── gno/
│   ├── p/aegis/          # Reusable policy & escrow logic package (importable by other realms)
│   └── r/aegis/          # Deployed Gno Realm + gnoweb Render() dashboard + tests
├── shield/               # Off-chain JS/TS guardrail middleware (tool-call & tx pre-flight)
├── ui/                   # Lightweight React frontend (Adena wallet + live testnet actions)
├── aegis-guard-docs/     # Documentation
└── README.md             # Architecture, testnet realm address, demo walkthrough
```

---

## Core v1 Architecture (High Judge Score)

### On-Chain: `gno/r/aegis` Realm

| Feature | Description |
|---------|-------------|
| **Policy Rules** | Register agent/operator with max spend/tx, epoch cap, allowlisted targets, emergency pause |
| **Milestone Escrow** | Funds locked for task; payout only on policy pass + milestone approval or timeout |
| **`Render()` Dashboard** | Live policy states, escrows, blocked/approved audit logs via gnoweb (no extra setup for judges) |
| **`VerifyAgent(addr) bool`** | Single-call import for other realms to check compliance |

### Off-Chain: `shield/` Middleware

- Lightweight TS wrapper adapted from `agentshield`
- Inspects agent tool calls/tx payloads **before signing**
- Blocks: prompt-injection patterns, secret leaks, out-of-policy calls
- Saves gas, prevents failures

---

## Build Schedule (Dec 5 → Dec 18)

| Period | Focus | Deliverable |
|--------|-------|-------------|
| **Days 1–3** (Dec 5–7) | Gno package & realm | `aegis.gno`, `aegis_test.gno`; 100% tests passing; local `gnodev` |
| **Days 4–6** (Dec 8–10) | Testnet deploy | Live on Gno.land testnet; Adena wallet verified; gnoweb rendering works |
| **Days 7–10** (Dec 11–14) | Shield + UI | TS pre-flight check + web UI demo: valid task (approved/paid) vs malicious (blocked) |
| **Days 11–13** (Dec 15–17) | Polish & submit | README, 2–3 min demo video, DoraHacks submission before Dec 18 01:00 UTC |

---

## 3-Tier Monetization Roadmap

### Tier 1: Ecosystem Cash Flow (Months 1–6)
*Capture builder incentives before organic TVL scales*

| Stream | Mechanism | Target |
|--------|-----------|--------|
| **Hackathon + Retention** | Win award → ship monthly updates → tap $30K pool | $2K–$8K |
| **Gno.land Grants** | Submit PR for `p/aegis` as core security infra | $10K–$50K milestones |
| **GovDAO / Game of Realms** | Publish reusable packages others import | Ongoing rewards |

### Tier 2: Recurring B2B/Protocol Revenue (Months 3–12)
*Convert utility into paid services*

| Stream | Model | Why They Pay |
|--------|-------|--------------|
| **Escrow Take-Rate** | 0.5–1.5% on successful payouts | Trustless locking, policy verification, dispute resolution |
| **Hosted Shield API** | $29–$199/mo (Pro tiers) | Real-time prompt-injection scanning, webhooks, multi-agent sync, compliance exports — paid in USDC/fiat |
| **Enterprise/DAO Setup** | Custom policy modules (treasury limits, role permissions, automated payroll) | Gno mainnet projects need audited guardrails |

### Tier 3: Cross-Ecosystem Expansion (Month 6+)
*Leverage chain-agnostic `shield/` middleware*

- Keep `aegis-guard` on Gno as flagship open-source protocol
- Expose same Policy + Escrow SDK to EVM/Solana agent frameworks
- Reuse `midnight-agent-escrow` work for multi-chain SaaS

---

## Build Priorities to Maximize Revenue Odds

1. **`p/aegis` as composable library first** — not a closed app. Other Gno devs importing it = #1 trigger for grants/GovDAO.
2. **`feeBps` parameter in escrow from day one** — 0 on testnet, configurable by governance.
3. **Modular `shield/`** — ready to become hosted API with Stripe/stablecoin billing post-hackathon.

---

## Retention Checkpoints (Builder Retention Prize)

| Checkpoint | Requirements |
|------------|--------------|
| **Month 3** | 50 unique addresses, 500 realm calls, 20 MAU, 200 community, 1 external import |
| **Month 6** | 100 unique addresses, 1,500 realm calls, 50 MAU, 500 community, sustained imports |

---

## Next Actions

- [ ] Push repo to `Trestle-DeFi/aegis-guard`
- [ ] Spin up GitHub Codespace for Go 1.26 + gnodev testing
- [ ] Deploy `p/aegis` → `r/trestle/aegis` to testnet
- [ ] Build UI, integrate `shield/` pre-flight
- [ ] Record demo, submit DoraHacks