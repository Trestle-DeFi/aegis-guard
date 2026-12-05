import React, { useState, useEffect } from 'react';
import { WalletConnect } from './WalletConnect';
import { AgentRegistry } from './AgentRegistry';
import { PolicyEditor } from './PolicyEditor';
import { ActionTester } from './ActionTester';
import { EventLog } from './EventLog';

interface Agent {
  address: string;
  name: string;
  version: string;
  owner: string;
  active: boolean;
  registeredAt: number;
}

interface Policy {
  agentAddress: string;
  maxCallsPerBlock: number;
  maxSpendPerTx: string;
  allowedMethods: string[];
  deniedMethods: string[];
  active: boolean;
}

export function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const realmPath = 'r/trestle/aegis';

  const addEvent = (msg: string) => {
    setEvents(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  };

  const refreshAgents = async () => {
    try {
      setLoading(true);
      const res = await fetch(`https://rpc.testnet.gno.land/v1/realm/${realmPath}/call/ListAgents`);
      const data = await res.json();
      setAgents(data.result || []);
      addEvent(`Refreshed ${data.result?.length || 0} agents`);
    } catch (e) {
      addEvent(`Error refreshing agents: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const refreshPolicy = async (agentAddr: string) => {
    try {
      const res = await fetch(`https://rpc.testnet.gno.land/v1/realm/${realmPath}/call/GetPolicy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ args: [agentAddr] }),
      });
      const data = await res.json();
      setPolicy(data.result);
      addEvent(`Loaded policy for ${agentAddr}`);
    } catch (e) {
      addEvent(`Error loading policy: ${e}`);
    }
  };

  const handleRegisterAgent = async (name: string, version: string, metadataURI: string) => {
    if (!account) return;
    try {
      setLoading(true);
      const res = await fetch(`https://rpc.testnet.gno.land/v1/realm/${realmPath}/call/RegisterAgent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ args: [name, version, metadataURI], sender: account }),
      });
      const data = await res.json();
      addEvent(`RegisterAgent: ${data.result || data.error}`);
      await refreshAgents();
    } catch (e) {
      addEvent(`Error: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSetPolicy = async (agentAddr: string, newPolicy: Partial<Policy>) => {
    if (!account) return;
    try {
      setLoading(true);
      const merged = { ...policy, ...newPolicy, agentAddress: agentAddr };
      const res = await fetch(`https://rpc.testnet.gno.land/v1/realm/${realmPath}/call/SetPolicy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ args: [agentAddr, merged], sender: account }),
      });
      const data = await res.json();
      addEvent(`SetPolicy: ${data.result || data.error}`);
      await refreshPolicy(agentAddr);
    } catch (e) {
      addEvent(`Error: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckAction = async (agentAddr: string, method: string, spend: string) => {
    if (!account) return;
    try {
      setLoading(true);
      const res = await fetch(`https://rpc.testnet.gno.land/v1/realm/${realmPath}/call/CheckAction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ args: [agentAddr, method, BigInt(spend || 0)], sender: account }),
      });
      const data = await res.json();
      addEvent(`CheckAction(${method}, ${spend}): ${data.result ? 'ALLOWED' : 'DENIED'} - ${data.result?.[1] || ''}`);
    } catch (e) {
      addEvent(`Error: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAgent = async (agentAddr: string) => {
    try {
      const res = await fetch(`https://rpc.testnet.gno.land/v1/realm/${realmPath}/call/VerifyAgent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ args: [agentAddr] }),
      });
      const data = await res.json();
      addEvent(`VerifyAgent(${agentAddr}): ${data.result ? 'VERIFIED' : 'FAILED'}`);
    } catch (e) {
      addEvent(`Error: ${e}`);
    }
  };

  useEffect(() => {
    refreshAgents();
    const interval = setInterval(refreshAgents, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app">
      <header>
        <h1>🛡️ Aegis Guard</h1>
        <p>Agent Governance Dashboard • Gno.land Testnet</p>
        <WalletConnect onConnect={setAccount} onDisconnect={() => setAccount(null)} connected={connected} />
      </header>

      <main>
        <section className="panel">
          <AgentRegistry
            agents={agents}
            selectedAgent={selectedAgent}
            onSelect={setSelectedAgent}
            onRefresh={refreshAgents}
            onRegister={handleRegisterAgent}
            loading={loading}
          />
        </section>

        {selectedAgent && (
          <>
            <section className="panel">
              <PolicyEditor
                agent={selectedAgent}
                policy={policy}
                onRefresh={() => refreshPolicy(selectedAgent.address)}
                onUpdate={handleSetPolicy}
                loading={loading}
              />
            </section>

            <section className="panel">
              <ActionTester
                agent={selectedAgent}
                onCheck={handleCheckAction}
                onVerify={() => handleVerifyAgent(selectedAgent.address)}
                loading={loading}
              />
            </section>
          </>
        )}

        <section className="panel full-width">
          <EventLog events={events} />
        </section>
      </main>

      <footer>
        <p>Realm: <code>{realmPath}</code> | <a href="https://gnoscan.io" target="_blank" rel="noopener">GnoScan</a> | <a href="https://github.com/Trestle-DeFi/aegis-guard" target="_blank" rel="noopener">GitHub</a></p>
      </footer>
    </div>
  );
}