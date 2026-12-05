import React, { useState, FormEvent } from 'react';

interface Agent {
  address: string;
  name: string;
}

interface ActionTesterProps {
  agent: Agent;
  onCheck: (agentAddr: string, method: string, spend: string) => void;
  onVerify: () => void;
  loading: boolean;
}

export function ActionTester({ agent, onCheck, onVerify, loading }: ActionTesterProps) {
  const [method, setMethod] = useState('Swap');
  const [spend, setSpend] = useState('0');
  const [result, setResult] = useState<{ allowed: boolean; reason: string } | null>(null);

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    onCheck(agent.address, method, spend);
  };

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h2>🧪 Action Tester for {agent.name}</h2>
        <button onClick={onVerify} disabled={loading} className="verify-btn">
          {loading ? '⟳' : '✅ Verify Agent'}
        </button>
      </div>

      <form onSubmit={handleCheck} className="action-form">
        <div className="form-row">
          <div className="form-group">
            <label>Method</label>
            <select value={method} onChange={e => setMethod(e.target.value)}>
              <option value="Swap">Swap</option>
              <option value="Transfer">Transfer</option>
              <option value="DelegateCall">DelegateCall</option>
              <option value="Approve">Approve</option>
              <option value="Custom">Custom...</option>
            </select>
          </div>
          <div className="form-group">
            <label>Spend (base units)</label>
            <input
              type="text"
              value={spend}
              onChange={e => setSpend(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>
        <button type="submit" disabled={loading}>🔍 Check Action</button>
      </form>

      {result && (
        <div className={`result ${result.allowed ? 'allowed' : 'denied'}`}>
          <h3>{result.allowed ? '✅ ALLOWED' : '❌ DENIED'}</h3>
          <p>{result.reason}</p>
        </div>
      )}

      <div className="quick-actions">
        <h4>Quick Tests</h4>
        <div className="quick-buttons">
          <button onClick={() => onCheck(agent.address, 'Swap', '100')} disabled={loading}>Swap 100</button>
          <button onClick={() => onCheck(agent.address, 'Transfer', '100')} disabled={loading}>Transfer 100</button>
          <button onClick={() => onCheck(agent.address, 'DelegateCall', '0')} disabled={loading}>DelegateCall</button>
          <button onClick={() => onCheck(agent.address, 'Swap', '1000000')} disabled={loading}>Large Swap</button>
        </div>
      </div>
    </div>
  );
}