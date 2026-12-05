module aegis

import "std"

func EmitAgentRegistered(agentAddr, name, owner string) {
	std.Emit(EventAgentRegistered, AgentRegisteredEvent{
		AgentAddress: agentAddr,
		Name:         name,
		Owner:        owner,
	})
}

func EmitPolicyUpdated(agentAddr string, policy Policy) {
	std.Emit(EventPolicyUpdated, PolicyUpdatedEvent{
		AgentAddress: agentAddr,
		Policy:       policy,
	})
}

func EmitActionAllowed(agentAddr, method, txHash string) {
	std.Emit(EventActionAllowed, ActionAllowedEvent{
		AgentAddress: agentAddr,
		Method:       method,
		TxHash:       txHash,
	})
}

func EmitActionDenied(agentAddr, method, reason string) {
	std.Emit(EventActionDenied, ActionDeniedEvent{
		AgentAddress: agentAddr,
		Method:       method,
		Reason:       reason,
	})
}

func EmitAgentPaused(agentAddr string) {
	std.Emit(EventAgentPaused, map[string]string{"agent": agentAddr})
}

func EmitAgentResumed(agentAddr string) {
	std.Emit(EventAgentResumed, map[string]string{"agent": agentAddr})
}