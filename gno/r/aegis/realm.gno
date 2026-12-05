module aegis

import (
	"std"
	"time"
)

var (
	agents   = make(map[string]Agent)
	policies = make(map[string]Policy)
	owner    string
	paused   bool
	engine   *PolicyEngine
)

func Init() {
	owner = std.GetCaller()
	engine = NewPolicyEngine()
	std.SetState("owner", owner)
	std.SetState("paused", false)
}

func RegisterAgent(name, version, metadataURI string) (string, error) {
	if paused {
		return "", std.Error("realm paused")
	}

	caller := std.GetCaller()
	agentAddr := "agent:" + caller + ":" + name

	if _, exists := agents[agentAddr]; exists {
		return "", std.Error("agent already registered")
	}

	agent := Agent{
		Address:       agentAddr,
		Name:          name,
		Version:       version,
		MetadataURI:   metadataURI,
		Owner:         caller,
		RegisteredAt:  time.Now().Unix(),
		Active:        true,
	}

	agents[agentAddr] = agent
	std.SetState("agent:"+agentAddr, agent)

	defaultPolicy := Policy{
		AgentAddress:     agentAddr,
		MaxCallsPerBlock: 100,
		MaxSpendPerTx:    0,
		AllowedMethods:   []string{"*"},
		DeniedMethods:    []string{},
		RequireApproval:  false,
		Active:           true,
	}
	policies[agentAddr] = defaultPolicy
	std.SetState("policy:"+agentAddr, defaultPolicy)

	EmitAgentRegistered(agentAddr, name, caller)

	return agentAddr, nil
}

func SetPolicy(agentAddr string, policy Policy) error {
	if paused {
		return std.Error("realm paused")
	}

	caller := std.GetCaller()
	agent, exists := agents[agentAddr]
	if !exists {
		return std.Error("agent not found")
	}

	if caller != agent.Owner && caller != owner {
		return std.Error("unauthorized")
	}

	policy.AgentAddress = agentAddr
	policy.Active = true
	policies[agentAddr] = policy
	std.SetState("policy:"+agentAddr, policy)

	EmitPolicyUpdated(agentAddr, policy)
	return nil
}

func GetPolicy(agentAddr string) (Policy, bool) {
	policy, exists := policies[agentAddr]
	return policy, exists
}

func GetAgent(agentAddr string) (Agent, bool) {
	agent, exists := agents[agentAddr]
	return agent, exists
}

// VerifyAgent — the main importable function for other realms
func VerifyAgent(agentAddr string) bool {
	agent, exists := agents[agentAddr]
	if !exists || !agent.Active {
		return false
	}

	policy, exists := policies[agentAddr]
	if !exists || !policy.Active {
		return false
	}

	return true
}

func CheckAction(agentAddr, method string, spend int64) (bool, string) {
	if paused {
		return false, "realm paused"
	}

	agent, exists := agents[agentAddr]
	if !exists || !agent.Active {
		return false, "agent not registered or inactive"
	}

	caller := std.GetCaller()
	if caller != agent.Owner && caller != agentAddr {
		return false, "unauthorized caller"
	}

	blockHeight := std.GetBlockHeight()
	callCount := GetCallCount(agentAddr, blockHeight)

	policy, _ := GetPolicy(agentAddr)
	allowed, reason := engine.Evaluate(policy, method, spend, callCount)

	if allowed {
		IncrementCallCount(agentAddr, blockHeight)
		EmitActionAllowed(agentAddr, method, std.GetTxHash())
	} else {
		EmitActionDenied(agentAddr, method, reason)
	}

	return allowed, reason
}

func PauseAgent(agentAddr string) error {
	if std.GetCaller() != owner {
		return std.Error("unauthorized")
	}

	agent, exists := agents[agentAddr]
	if !exists {
		return std.Error("agent not found")
	}

	agent.Active = false
	agents[agentAddr] = agent
	std.SetState("agent:"+agentAddr, agent)

	EmitAgentPaused(agentAddr)
	return nil
}

func ResumeAgent(agentAddr string) error {
	if std.GetCaller() != owner {
		return std.Error("unauthorized")
	}

	agent, exists := agents[agentAddr]
	if !exists {
		return std.Error("agent not found")
	}

	agent.Active = true
	agents[agentAddr] = agent
	std.SetState("agent:"+agentAddr, agent)

	EmitAgentResumed(agentAddr)
	return nil
}

func PauseRealm() error {
	if std.GetCaller() != owner {
		return std.Error("unauthorized")
	}
	paused = true
	std.SetState("paused", true)
	return nil
}

func ResumeRealm() error {
	if std.GetCaller() != owner {
		return std.Error("unauthorized")
	}
	paused = false
	std.SetState("paused", false)
	return nil
}

func TransferOwnership(newOwner string) error {
	if std.GetCaller() != owner {
		return std.Error("unauthorized")
	}
	owner = newOwner
	std.SetState("owner", owner)
	return nil
}

func GetOwner() string {
	return owner
}

func IsPaused() bool {
	return paused
}

func ListAgents() []Agent {
	result := make([]Agent, 0, len(agents))
	for _, a := range agents {
		result = append(result, a)
	}
	return result
}

func OnBlockEnd() {
	blockHeight := std.GetBlockHeight()
	for agentAddr := range agents {
		ResetCallCount(agentAddr, blockHeight-1)
	}
}

// Render — gnoweb dashboard (called via gno.land UI)
func Render() string {
	var out string
	out += `<div style="font-family:monospace;padding:20px">`
	out += `<h1>🛡️ Aegis Guard — Agent Governance Dashboard</h1>`
	out += `<p>Realm: r/trestle/aegis | Owner: ` + owner + ` | Paused: ` + std.ItoaBool(paused) + `</p>`

	out += `<h2>Registered Agents (` + std.Itoa(len(agents)) + `)</h2>`
	out += `<table style="border-collapse:collapse;width:100%"><tr>`
	out += `<th style="border:1px solid #ccc;padding:8px">Address</th>`
	out += `<th style="border:1px solid #ccc;padding:8px">Name</th>`
	out += `<th style="border:1px solid #ccc;padding:8px">Version</th>`
	out += `<th style="border:1px solid #ccc;padding:8px">Owner</th>`
	out += `<th style="border:1px solid #ccc;padding:8px">Active</th>`
	out += `<th style="border:1px solid #ccc;padding:8px">Policy</th>`
	out += `</tr>`

	for _, a := range ListAgents() {
		policy, _ := GetPolicy(a.Address)
		out += `<tr>`
		out += `<td style="border:1px solid #ccc;padding:8px">` + a.Address + `</td>`
		out += `<td style="border:1px solid #ccc;padding:8px">` + a.Name + `</td>`
		out += `<td style="border:1px solid #ccc;padding:8px">` + a.Version + `</td>`
		out += `<td style="border:1px solid #ccc;padding:8px">` + a.Owner + `</td>`
		out += `<td style="border:1px solid #ccc;padding:8px">` + std.ItoaBool(a.Active) + `</td>`
		out += `<td style="border:1px solid #ccc;padding:8px">Calls/Block: ` + std.Itoa(policy.MaxCallsPerBlock) + `, MaxSpend: ` + std.Itoa(policy.MaxSpendPerTx) + `</td>`
		out += `</tr>`
	}
	out += `</table>`

	out += `<h2>Actions</h2>`
	out += `<form action="/call/RegisterAgent" method="post">`
	out += `Name: <input name="name" placeholder="my-agent"> `
	out += `Version: <input name="version" placeholder="1.0.0"> `
	out += `Metadata: <input name="metadataURI" placeholder="ipfs://..."> `
	out += `<button type="submit">Register Agent</button>`
	out += `</form>`

	out += `</div>`
	return out
}