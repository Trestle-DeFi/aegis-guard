import { createPublicClient, http, parseAbi } from 'viem';
import { gnoTestnet } from './chains';

export interface AgentPolicy {
  agentAddress: string;
  maxCallsPerBlock: number;
  maxSpendPerTx: bigint;
  allowedMethods: string[];
  deniedMethods: string[];
  requireApproval: boolean;
  active: boolean;
}

export interface AgentInfo {
  address: string;
  name: string;
  version: string;
  metadataURI: string;
  owner: string;
  registeredAt: number;
  active: boolean;
}

export interface PreflightResult {
  allowed: boolean;
  reason: string;
  policy: AgentPolicy | null;
  agent: AgentInfo | null;
}

export interface ShieldConfig {
  rpcUrl: string;
  realmPath: string; // e.g., "r/trestle/aegis"
  adenanRpcUrl?: string;
}

export class AegisShield {
  private client;
  private realmPath: string;

  constructor(config: ShieldConfig) {
    this.client = createPublicClient({
      chain: gnoTestnet,
      transport: http(config.rpcUrl),
    });
    this.realmPath = config.realmPath;
  }

  async getAgent(agentAddr: string): Promise<AgentInfo | null> {
    try {
      const result = await this.client.readContract({
        address: this.realmPath as `0x${string}`,
        abi: parseAbi(['function GetAgent(string) view returns (tuple(address,string,string,string,address,uint256,bool))']),
        functionName: 'GetAgent',
        args: [agentAddr],
      });
      return this.mapAgentResult(result);
    } catch {
      return null;
    }
  }

  async getPolicy(agentAddr: string): Promise<AgentPolicy | null> {
    try {
      const result = await this.client.readContract({
        address: this.realmPath as `0x${string}`,
        abi: parseAbi(['function GetPolicy(string) view returns (tuple(string,uint256,uint256,string[],string[],bool,bool))']),
        functionName: 'GetPolicy',
        args: [agentAddr],
      });
      return this.mapPolicyResult(result);
    } catch {
      return null;
    }
  }

  async verifyAgent(agentAddr: string): Promise<boolean> {
    try {
      const result = await this.client.readContract({
        address: this.realmPath as `0x${string}`,
        abi: parseAbi(['function VerifyAgent(string) view returns (bool)']),
        functionName: 'VerifyAgent',
        args: [agentAddr],
      });
      return result as boolean;
    } catch {
      return false;
    }
  }

  async preflightCheck(
    agentAddr: string,
    method: string,
    spend: bigint = 0n
  ): Promise<PreflightResult> {
    const [agent, policy, verified] = await Promise.all([
      this.getAgent(agentAddr),
      this.getPolicy(agentAddr),
      this.verifyAgent(agentAddr),
    ]);

    if (!agent || !agent.active) {
      return { allowed: false, reason: 'Agent not registered or inactive', policy, agent };
    }

    if (!verified) {
      return { allowed: false, reason: 'Agent verification failed', policy, agent };
    }

    if (!policy || !policy.active) {
      return { allowed: false, reason: 'No active policy', policy, agent };
    }

    if (policy.deniedMethods.includes(method) || policy.deniedMethods.includes('*')) {
      return { allowed: false, reason: 'Method explicitly denied', policy, agent };
    }

    if (policy.allowedMethods.length > 0 &&
        !policy.allowedMethods.includes(method) &&
        !policy.allowedMethods.includes('*')) {
      return { allowed: false, reason: 'Method not in allowed list', policy, agent };
    }

    if (policy.maxSpendPerTx > 0 && spend > policy.maxSpendPerTx) {
      return { allowed: false, reason: 'Exceeds max spend per transaction', policy, agent };
    }

    return { allowed: true, reason: 'Preflight passed', policy, agent };
  }

  async simulateToolCall(
    agentAddr: string,
    toolName: string,
    params: Record<string, unknown>
  ): Promise<PreflightResult> {
    const methodMap: Record<string, string> = {
      'swap': 'Swap',
      'transfer': 'Transfer',
      'delegate': 'DelegateCall',
      'approve': 'Approve',
    };
    const method = methodMap[toolName] || toolName;
    const spend = (params.amount as bigint) || 0n;
    return this.preflightCheck(agentAddr, method, spend);
  }

  private mapAgentResult(result: any): AgentInfo {
    return {
      address: result[0],
      name: result[1],
      version: result[2],
      metadataURI: result[3],
      owner: result[4],
      registeredAt: Number(result[5]),
      active: result[6],
    };
  }

  private mapPolicyResult(result: any): AgentPolicy {
    return {
      agentAddress: result[0],
      maxCallsPerBlock: Number(result[1]),
      maxSpendPerTx: result[2],
      allowedMethods: result[3],
      deniedMethods: result[4],
      requireApproval: result[5],
      active: result[6],
    };
  }
}

export function createShield(config: ShieldConfig): AegisShield {
  return new AegisShield(config);
}