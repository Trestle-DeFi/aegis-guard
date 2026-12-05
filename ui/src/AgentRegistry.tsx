import React, { useState, FormEvent } from 'react';

interface Agent {
  address: string;
  name: string;
  version: string;
  owner: string;
  active: boolean;
  registeredAt: number;
}

interface AgentRegistryProps {
  agents: Agent[];
  selectedAgent: Agent | null;
  onSelect: (agent: Agent) => void;
  onRefresh: () => void;
  onRegister: (name: string, version: string, metadataURI: string) => void;
  loading: boolean;
}

export function AgentRegistry({ agents, selectedAgent, onSelect, onRefresh, onRegister, loading }: AgentRegistryProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', version: '1.0.0', metadataURI: '' });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRegister(form.name, form.version, form.metadataURI);
    setShowForm(false);
    setForm({ name: '', version: '1.0.0', metadataURI: '' });
  };

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h2>📋 Registered Agents ({agents.length})</h2>
        <div className="actions">
          <button onClick={onRefresh} disabled={loading}>{loading ? '⟳' : '🔄 Refresh'}</button>
          <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ Register Agent'}</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="agent-form">
          <input
            type="text"
            placeholder="Agent name (e.g., my-trading-bot)"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Version (e.g., 1.0.0)"
            value={form.version}
            onChange={e => setForm({ ...form, version: e.target.value })}
          />
          <input
            type="text"
            placeholder="Metadata URI (ipfs://...)"
            value={form.metadataURI}
            onChange={e => setForm({ ...form, metadataURI: e.target.value })}
          />
          <button type="submit" disabled={loading || !form.name}>Register</button>
        </form>
      )}

      {agents.length === 0 ? (
        <p className="empty">No agents registered yet. Click "Register Agent" to add one.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Version</th>
              <th>Address</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Registered</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {agents.map(agent => (
              <tr key={agent.address} className={selectedAgent?.address === agent.address ? 'selected' : ''} onClick={() => onSelect(agent)}>
                <td><strong>{agent.name}</strong></td>
                <td>{agent.version}</td>
                <td><code>{agent.address.slice(0, 20)}...</code></td>
                <td><code>{agent.owner.slice(0, 12)}...</code></td>
                <td><span className={`status ${agent.active ? 'active' : 'inactive'}`}>{agent.active ? '🟢 Active' : '🔴 Inactive'}</span></td>
                <td>{new Date(agent.registeredAt * 1000).toLocaleString()}</td>
                <td><button onClick={e => { e.stopPropagation(); onSelect(agent); }} className="select-btn">Select</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}