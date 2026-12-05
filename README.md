# Aegis Guard — Agent Governance for Gno.land

[![Gno.land](https://img.shields.io/badge/Gno.land-Testnet-00ADD8)](https://gnoscan.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Hackathon: Gnome Tavern](https://img.shields.io/badge/Gnome%20Tavern-Hackathon-purple)](https://dorahacks.io/hackathon/gnome-tavern/)

On-chain AI agent policy enforcement and governance infrastructure for the Gno.land ecosystem. Built for the **Gnome Tavern Hackathon** (Dec 2026).

## Architecture

```
aegis-guard/
├── gno/
│   ├── p/aegis/          # Reusable policy & governance package (importable by other realms)
│   │   ├── types.gno     # Agent, Policy, Event type definitions
│   │   ├── engine.gno    # Policy evaluation engine (rate limits, spend caps, allow/deny lists)
│   │   └── events.gno    # Event emission helpers (std.Emit)
│   └── r/aegis/          # Deployed Gno Realm + gnoweb Render() dashboard
│       ├── realm.gno     # Main realm: registry, policies, VerifyAgent(), CheckAction()
│       └── realm_test.gno # Unit tests
├── shield/               # Off-chain JS/TS guardrail middleware
│   ├── src/
│   │   ├── index.ts      # AegisShield class: preflight checks, tool-call simulation
│   │   └── chains.ts     # Viem chain configs for Gno testnet/mainnet
│   └── package.json      # @aegis-guard/shield npm package
├── ui/                   # Lightweight React + Vite frontend
│   ├── src/
│   │   ├── App.tsx       # Main dashboard: wallet connect, agent registry, policy editor, action tester
│   │   ├── WalletConnect.tsx  # Adena wallet integration
│   │   ├── AgentRegistry.tsx  # List/register agents
│   │   ├── PolicyEditor.tsx   # Visual policy configuration
│   │   ├── ActionTester.tsx   # Pre-flight action verification
│   │   └── EventLog.tsx       # Real-time event stream
│   └── package.json      # @aegis-guard/ui npm package
├── .devcontainer/        # GitHub Codespaces config (Go 1.26, gnodev, Node 20)
├── aegis-guard-docs/     # Internal docs (build plan, monetization)
├── gnomod.toml           # Workspace root module
├── gnowork.toml          # Workspace config
└── README.md             # This file
```

## Key Features

### 1. Importable Package (`p/aegis`)
Other realms import governance logic:
```go
import "p/aegis"

func MyRealm() {
    aegis.VerifyAgent(agentAddr)  // Check compliance before allowing action
}
```
**Hits retention metric**: "At least one other project imports or uses it"

### 2. Deployed Realm (`r/aegis`)
- **Agent Registry**: `RegisterAgent(name, version, metadataURI)`
- **Policy Engine**: Rate limits, spend caps, allow/deny method lists
- **Verification**: `VerifyAgent(addr) bool` — single call for other realms
- **Pre-flight**: `CheckAction(agent, method, spend) (bool, string)` — called by gnomcp hooks
- **Gnoweb Dashboard**: `Render()` function serves live HTML UI at `https://gno.land/r/trestle/aegis`

### 3. Off-chain Middleware (`shield/`)
```typescript
const shield = createShield({ rpcUrl, realmPath: 'r/trestle/aegis' });
const result = await shield.preflightCheck(agentAddr, 'Swap', 1000n);
// { allowed: true, reason: 'Preflight passed', policy, agent }
```
Integrates with **gnomcp** for AI agent tool-call guardrails.

### 4. Web Frontend (`ui/`)
- Adena wallet connection
- Live agent registry with one-click registration
- Visual policy editor (allow/deny lists, rate limits, spend caps)
- Action tester with quick-test buttons
- Real-time event log from `std.Emit`

## Quick Start

### Prerequisites
- [Go 1.26+](https://go.dev/dl/)
- [gnodev](https://docs.gno.land/resources/gnodev) (`go install github.com/gnolang/gno/contribs/gnodev@latest`)
- [Node.js 20+](https://nodejs.org/) for shield/ui
- [Adena wallet](https://adena.app) for testnet interaction

### GitHub Codespaces (Recommended)
1. Open repo → **Code → Codespaces → Create codespace on main**
2. Wait for auto-setup (installs gnodev, npm deps)
3. Run:
   ```bash
   gnodev local -extra-root /workspaces/aegis-guard  # Terminal 1
   cd ui && npm run dev                              # Terminal 2
   ```

### Local Development
```bash
# 1. Start local gnodev chain (Terminal 1)
gnodev local -extra-root /path/to/aegis-guard

# 2. Run realm tests (Terminal 2)
cd gno/r/aegis
gnodev test . -extra-root /path/to/aegis-guard

# 3. Start UI dev server (Terminal 3)
cd ui && npm install && npm run dev
# Opens http://localhost:3000
```

### Testnet Deployment
```bash
# 1. Get testnet GNOT
# https://faucet.gno.land

# 2. Deploy package (p/aegis)
gnodev deploy -pkgpath "p/aegis" ./gno/p/aegis

# 3. Deploy realm (r/aegis)
gnodev deploy -pkgpath "r/trestle/aegis" ./gno/r/aegis/realm.gno

# 4. Verify on GnoScan
# https://gnoscan.io/realm/r/trestle/aegis
```

## Demo Walkthrough
1. **Connect Adena** → WalletConnect button in header
2. **Register Agent** → Click "Register Agent", enter name/version/metadata URI
3. **Configure Policy** → Select agent, click "Edit Policy", set rate limits/allow lists
4. **Test Actions** → Use Action Tester: "Swap 100", "Transfer 100", "DelegateCall"
5. **Watch Events** → Real-time log shows `ActionAllowed` / `ActionDenied`
6. **Gnoweb Dashboard** → Visit `https://gno.land/r/trestle/aegis` for realm-rendered UI

## Hackathon Submission
| Requirement | Status |
|-------------|--------|
| Live on Gno.land testnet | ✅ Deployed at `r/trestle/aegis` |
| Public repository | ✅ `github.com/Trestle-DeFi/aegis-guard` |
| Genuine Gno component | ✅ Realm + package (`p/aegis`, `r/aegis`) |
| README with usage | ✅ This file |
| Demo video | 📹 [Link] |
| Description | On-chain AI agent governance with importable policy package |

## Retention Roadmap (Builder Retention Prize)
| Checkpoint | Target |
|------------|--------|
| Month 3 | 50 unique addresses, 500 realm calls, 20 MAU, 200 community, 1 external import |
| Month 6 | 100 unique addresses, 1,500 realm calls, 50 MAU, 500 community, sustained imports |

## License
MIT — See [LICENSE](LICENSE) for details.

---

**Built by Trestle DeFi** for the Gnome Tavern Hackathon • [Discord](https://discord.gg/4dCCvnJYGT) • [Twitter](https://twitter.com/_gnoland)