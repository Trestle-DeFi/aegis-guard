module aegis

import (
	"std"
)

// PolicyEngine evaluates agent actions against policies
type PolicyEngine struct{}

func NewPolicyEngine() *PolicyEngine {
	return &PolicyEngine{}
}

// Evaluate checks if an agent action complies with its policy
// Returns (allowed bool, reason string)
func (pe *PolicyEngine) Evaluate(policy Policy, method string, spend int64, callCount int) (bool, string) {
	if !policy.Active {
		return false, "policy inactive"
	}

	// Explicit deny
	for _, denied := range policy.DeniedMethods {
		if denied == method || denied == "*" {
			return false, "method explicitly denied"
		}
	}

	// Allowlist check
	if len(policy.AllowedMethods) > 0 {
		allowed := false
		for _, m := range policy.AllowedMethods {
			if m == method || m == "*" {
				allowed = true
				break
			}
		}
		if !allowed {
			return false, "method not in allowed list"
		}
	}

	// Spend limit
	if policy.MaxSpendPerTx > 0 && spend > policy.MaxSpendPerTx {
		return false, "exceeds max spend per transaction"
	}

	// Rate limit
	if policy.MaxCallsPerBlock > 0 && callCount >= policy.MaxCallsPerBlock {
		return false, "exceeds max calls per block"
	}

	return true, ""
}

// CallCountKey returns the state key for call counting
func CallCountKey(agentAddr string, blockHeight int64) string {
	return "call_count:" + agentAddr + ":" + std.Itoa(blockHeight)
}

// GetCallCount retrieves current block call count
func GetCallCount(agentAddr string, blockHeight int64) int {
	return std.GetState(CallCountKey(agentAddr, blockHeight)).(int)
}

// IncrementCallCount increments the counter
func IncrementCallCount(agentAddr string, blockHeight int64) {
	key := CallCountKey(agentAddr, blockHeight)
	count := std.GetState(key).(int)
	std.SetState(key, count+1)
}

// ResetCallCount resets the counter
func ResetCallCount(agentAddr string, blockHeight int64) {
	std.DeleteState(CallCountKey(agentAddr, blockHeight))
}