import { defineChain } from 'viem';

export const gnoTestnet = defineChain({
  id: 1337, // Gno.land testnet chain ID (adjust to actual)
  name: 'Gno.land Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'GNOT',
    symbol: 'GNOT',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.testnet.gno.land'],
    },
  },
  blockExplorers: {
    default: {
      name: 'GnoScan',
      url: 'https://gnoscan.io',
    },
  },
  testnet: true,
});

export const gnoMainnet = defineChain({
  id: 1338, // Gno.land mainnet chain ID (adjust to actual)
  name: 'Gno.land Mainnet',
  nativeCurrency: {
    decimals: 18,
    name: 'GNOT',
    symbol: 'GNOT',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.gno.land'],
    },
  },
  blockExplorers: {
    default: {
      name: 'GnoScan',
      url: 'https://gnoscan.io',
    },
  },
});