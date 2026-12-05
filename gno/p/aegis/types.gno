module aegis

// Agent represents a registered AI agent
type Agent struct {
	Address      string
	Name         string
	Version      string
	MetadataURI  string
	Owner        string
	RegisteredAt int64
	Active       bool
}

// Policy defines governance rules for an agent
type Policy struct {
	AgentAddress      string
	MaxCallsPerBlock  int
	MaxSpendPerTx     int64
	AllowedMethods    []string
	DeniedMethods     []string
	RequireApproval   bool
	Active            bool
}

// Event types
const (
	EventAgentRegistered = "AgentRegistered"
	EventPolicyUpdated   = "PolicyUpdated"
	EventActionAllowed   = "ActionAllowed"
	EventActionDenied    = "ActionDenied"
	EventAgentPaused     = "AgentPaused"
	EventAgentResumed    = "AgentResumed"
)

// Event structs for std.Emit
type AgentRegisteredEvent struct {
	AgentAddress string
	Name         string
	Owner        string
}

type PolicyUpdatedEvent struct {
	AgentAddress string
	Policy       Policy
}

type ActionAllowedEvent struct {
	AgentAddress string
	Method       string
	TxHash       string
}

type ActionDeniedEvent struct {
	AgentAddress string
	Method       string
	Reason       string
}