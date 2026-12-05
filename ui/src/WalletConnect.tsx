import React, { useState, useEffect } from 'react';

interface WalletConnectProps {
  onConnect: (account: string) => void;
  onDisconnect: () => void;
  connected: boolean;
}

export function WalletConnect({ onConnect, onDisconnect, connected }: WalletConnectProps) {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

  const connect = async () => {
    setStatus('connecting');
    try {
      if (typeof window !== 'undefined' && (window as any).adena) {
        const accounts = await (window as any).adena.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
          onConnect(accounts[0]);
          setStatus('connected');
        }
      } else {
        alert('Adena wallet not detected. Install from https://adena.app');
      }
    } catch (e) {
      setStatus('disconnected');
      console.error(e);
    }
  };

  return (
    <div className="wallet-connect">
      {status === 'connected' ? (
        <div className="connected">
          <span className="dot"></span>
          <span>Connected</span>
          <button onClick={onDisconnect}>Disconnect</button>
        </div>
      ) : (
        <button onClick={connect} disabled={status === 'connecting'}>
          {status === 'connecting' ? 'Connecting...' : 'Connect Adena Wallet'}
        </button>
      )}
    </div>
  );
}