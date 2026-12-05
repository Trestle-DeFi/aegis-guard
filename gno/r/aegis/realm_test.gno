module aegis

import (
	"std"
	"testing"
)

func TestRegisterAgent(t *testing.T) {
	Init()

	agentAddr, err := RegisterAgent("test-agent", "1.0.0", "ipfs://metadata")
	if err != nil {
		t.Fatalf("RegisterAgent failed: %v", err)
	}

	agent, exists := GetAgent(agentAddr)
	if !exists {
		t.Fatal("agent not found")
	}

	if agent.Name != "test-agent" || agent.Version != "1.0.0" {
		t.Errorf("agent mismatch: %+v", agent)
	}

	policy, _ := GetPolicy(agentAddr)
	if !policy.Active || len(policy.AllowedMethods) != 1 || policy.AllowedMethods[0] != "*" {
		t.Error("default policy incorrect")
	}
}

func TestSetPolicy(t *testing.T) {
	Init()
	agentAddr, _ := RegisterAgent("policy-test", "1.0.0", "")

	newPolicy := Policy{
		AgentAddress:     agentAddr,
		MaxCallsPerBlock: 10,
		MaxSpendPerTx:    1000,
		AllowedMethods:   []string{"Swap", "Transfer"},
		DeniedMethods:    []string{"DelegateCall"},
		Active:           true,
	}

	if err := SetPolicy(agentAddr, newPolicy); err != nil {
		t.Fatalf("SetPolicy failed: %v", err)
	}

	policy, _ := GetPolicy(agentAddr)
	if policy.MaxCallsPerBlock != 10 || policy.MaxSpendPerTx != 1000 {
		t.Error("policy not updated correctly")
	}
}

func TestVerifyAgent(t *testing.T) {
	Init()
	agentAddr, _ := RegisterAgent("verify-test", "1.0.0", "")

	if !VerifyAgent(agentAddr) {
		t.Error("VerifyAgent should succeed for valid agent")
	}

	if VerifyAgent("agent:fake") {
		t.Error("VerifyAgent should fail for non-existent")
	}

	PauseAgent(agentAddr)
	if VerifyAgent(agentAddr) {
		t.Error("VerifyAgent should fail for paused agent")
	}
}

func TestCheckAction(t *testing.T) {
	Init()
	agentAddr, _ := RegisterAgent("action-test", "1.0.0", "")

	policy := Policy{
		AgentAddress:     agentAddr,
		MaxCallsPerBlock: 2,
		MaxSpendPerTx:    500,
		AllowedMethods:   []string{"Swap"},
		DeniedMethods:    []string{"Transfer"},
		Active:           true,
	}
	SetPolicy(agentAddr, policy)

	allowed, _ := CheckAction(agentAddr, "Swap", 100)
	if !allowed {
		t.Error("Swap should be allowed")
	}

	allowed, _ = CheckAction(agentAddr, "Transfer", 100)
	if allowed {
		t.Error("Transfer should be denied")
	}

	allowed, _ = CheckAction(agentAddr, "Swap", 1000)
	if allowed {
		t.Error("spend over limit should be denied")
	}

	CheckAction(agentAddr, "Swap", 100) // 2nd call
	allowed, _ = CheckAction(agentAddr, "Swap", 100) // 3rd call
	if allowed {
		t.Error("call over limit should be denied")
	}
}

func TestPauseResume(t *testing.T) {
	Init()
	agentAddr, _ := RegisterAgent("pause-test", "1.0.0", "")

	if err := PauseAgent(agentAddr); err != nil {
		t.Fatal(err)
	}
	agent, _ := GetAgent(agentAddr)
	if agent.Active {
		t.Error("agent should be paused")
	}

	if err := ResumeAgent(agentAddr); err != nil {
		t.Fatal(err)
	}
	agent, _ = GetAgent(agentAddr)
	if !agent.Active {
		t.Error("agent should be resumed")
	}
}

func TestRealmPause(t *testing.T) {
	Init()
	PauseRealm()
	if !IsPaused() {
		t.Error("realm should be paused")
	}

	_, err := RegisterAgent("new", "1.0.0", "")
	if err == nil {
		t.Error("actions should fail when realm paused")
	}

	ResumeRealm()
	if IsPaused() {
		t.Error("realm should be resumed")
	}
}

func TestEngine(t *testing.T) {
	e := NewPolicyEngine()

	policy := Policy{
		MaxCallsPerBlock: 2,
		MaxSpendPerTx:    100,
		AllowedMethods:   []string{"Swap"},
		DeniedMethods:    []string{"Transfer"},
		Active:           true,
	}

	allowed, _ := e.Evaluate(policy, "Swap", 50, 0)
	if !allowed {
		t.Error("should allow valid action")
	}

	allowed, _ = e.Evaluate(policy, "Transfer", 50, 0)
	if allowed {
		t.Error("should deny Transfer")
	}

	allowed, _ = e.Evaluate(policy, "Swap", 200, 0)
	if allowed {
		t.Error("should deny over spend limit")
	}

	allowed, _ = e.Evaluate(policy, "Swap", 50, 2)
	if allowed {
		t.Error("should deny over call limit")
	}
}