import React, { useState, FormEvent } from 'react';

interface Agent {
  address: string;
  name: string;
}

interface Policy {
  agentAddress: string;
  maxCallsPerBlock: number;
  maxSpendPerTx: string;
  allowedMethods: string[];
  deniedMethods: string[];
  active: boolean;
}

interface PolicyEditorProps {
  agent: Agent;
  policy: Policy | null;
  onRefresh: () => void;
  onUpdate: (agentAddr: string, policy: Partial<Policy>) => void;
  loading: boolean;
}

export function PolicyEditor({ agent, policy, onRefresh, onUpdate, loading }: PolicyEditorProps) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    maxCallsPerBlock: policy?.maxCallsPerBlock || 100,
    maxSpendPerTx: policy?.maxSpendPerTx || '0',
    allowedMethods: policy?.allowedMethods.join(', ') || '*',
    deniedMethods: policy?.deniedMethods.join(', ') || '',
    active: policy?.active ?? true,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUpdate(agent.address, {
      maxCallsPerBlock: form.maxCallsPerBlock,
      maxSpendPerTx: form.maxSpendPerTx,
      allowedMethods: form.allowedMethods.split(',').map(s => s.trim()).filter(Boolean),
      deniedMethods: form.deniedMethods.split(',').map(s => s.trim()).filter(Boolean),
      active: form.active,
    });
    setEditMode(false);
  };

  if (!policy) {
    return (
      <div className="panel-content">
        <div className="panel-header">
          <h2>⚙️ Policy for {agent.name}</h2>
          <button onClick={onRefresh} disabled={loading}>{loading ? '⟳' : '🔄 Refresh'}</button>
        </div>
        <p className="empty">Loading policy...</p>
      </div>
    );
  }

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h2>⚙️ Policy for {agent.name}</h2>
        <div className="actions">
          <button onClick={onRefresh} disabled={loading}>{loading ? '⟳' : '🔄 Refresh'}</button>
          <button onClick={() => setEditMode(!editMode)}>
            {editMode ? 'Cancel' : '✏️ Edit Policy'}
          </button>
        </div>
      </div>

      {editMode ? (
        <form onSubmit={handleSubmit} className="policy-form">
          <div className="form-group">
            <label>Max Calls/Block</label>
            <input
              type="number"
              min="0"
              value={form.maxCallsPerBlock}
              onChange={e => setForm({ ...form, maxCallsPerBlock: parseInt(e.target.value) || 0 })}
            />
            <small>0 = unlimited</small>
          </div>
          <div className="form-group">
            <label>Max Spend/Tx (base units)</label>
            <input
              type="text"
              value={form.maxSpendPerTx}
              onChange={e => setForm({ ...form, maxSpendPerTx: e.target.value })}
            />
            <small>0 = unlimited</small>
          </div>
          <div className="form-group">
            <label>Allowed Methods (comma-separated)</label>
            <input
              type="text"
              value={form.allowedMethods}
              onChange={e => setForm({ ...form, allowedMethods: e.target.value })}
              placeholder="Swap,Transfer or * for all"
            />
            <small>Empty or * = all allowed</small>
          </div>
          <div className="form-group">
            <label>Denied Methods (comma-separated)</label>
            <input
              type="text"
              value={form.deniedMethods}
              onChange={e => setForm({ ...form, deniedMethods: e.target.value })}
              placeholder="DelegateCall"
            />
          </div>
          <div className="form-group checkbox">
            <label>
              <input
                type="checkbox"
                checked={form.active}
                onChange={e => setForm({ ...form, active: e.target.checked })}
              />
              Policy Active
            </label>
          </div>
          <button type="submit" disabled={loading}>Save Policy</button>
        </form>
      ) : (
        <dl className="policy-display">
          <dt>Status</dt>
          <dd><span className={`status ${policy.active ? 'active' : 'inactive'}`}>{policy.active ? '🟢 Active' : '🔴 Inactive'}</span></dd>

          <dt>Max Calls/Block</dt>
          <dd>{policy.maxCallsPerBlock === 0 ? 'Unlimited' : policy.maxCallsPerBlock}</dd>

          <dt>Max Spend/Tx</dt>
          <dd>{policy.maxSpendPerTx === '0' ? 'Unlimited' : policy.maxSpendPerTx + ' base units'}</dd>

          <dt>Allowed Methods</dt>
          <dd>{policy.allowedMethods.length === 0 || policy.allowedMethods.includes('*') ? 'All (*)' : policy.allowedMethods.join(', ')}</dd>

          <dt>Denied Methods</dt>
          <dd>{policy.deniedMethods.length === 0 ? 'None' : policy.deniedMethods.join(', ')}</dd>
        </dl>
      )}
    </div>
  );
}