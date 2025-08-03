// Web3 utility functions for blockchain interactions
export interface WalletConnection {
  address: string;
  network: string;
  balance: string;
}

export interface TransactionResult {
  hash: string;
  success: boolean;
  error?: string;
}

// Check if MetaMask is available
export const isMetaMaskAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
};

// Check if Phantom wallet is available
export const isPhantomAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof window.solana !== 'undefined' && window.solana.isPhantom;
};

// Connect to MetaMask wallet
export const connectMetaMask = async (): Promise<WalletConnection> => {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }

  try {
    // Request account access
    const accounts = await window.ethereum!.request({ 
      method: 'eth_requestAccounts' 
    });
    
    if (!accounts || accounts.length === 0) {
      throw new Error('No accounts found. Please connect your MetaMask wallet.');
    }

    // Get network information
    const chainId = await window.ethereum!.request({ 
      method: 'eth_chainId' 
    });

    // Get balance
    const balance = await window.ethereum!.request({
      method: 'eth_getBalance',
      params: [accounts[0], 'latest']
    });

    // Convert network
    let networkName = 'ethereum';
    if (chainId === '0x89') networkName = 'polygon';

    // Convert balance from hex to decimal and from wei to ether
    const balanceInEther = parseInt(balance, 16) / Math.pow(10, 18);

    return {
      address: accounts[0],
      network: networkName,
      balance: balanceInEther.toString()
    };
  } catch (error) {
    console.error('MetaMask connection error:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to connect to MetaMask');
  }
};

// Connect to Phantom wallet
export const connectPhantom = async (): Promise<WalletConnection> => {
  if (!isPhantomAvailable()) {
    throw new Error('Phantom wallet is not installed. Please install Phantom to continue.');
  }

  try {
    const response = await window.solana!.connect();
    const address = response.publicKey.toString();

    // Get balance (this would need @solana/web3.js in a real implementation)
    // For now, we'll return a placeholder
    const balance = '0';

    return {
      address,
      network: 'solana',
      balance
    };
  } catch (error) {
    console.error('Phantom connection error:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to connect to Phantom wallet');
  }
};

// Send payment via MetaMask
export const sendMetaMaskPayment = async (
  to: string, 
  amount: string, 
  network: string = 'ethereum'
): Promise<TransactionResult> => {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not available');
  }

  try {
    // Convert amount to wei
    const amountInWei = (parseFloat(amount) * Math.pow(10, 18)).toString(16);

    const transactionParameters = {
      to,
      value: `0x${amountInWei}`,
      gas: '0x5208', // 21000 gas limit for simple transfer
    };

    const txHash = await window.ethereum!.request({
      method: 'eth_sendTransaction',
      params: [transactionParameters],
    });

    return {
      hash: txHash,
      success: true
    };
  } catch (error) {
    console.error('MetaMask payment error:', error);
    return {
      hash: '',
      success: false,
      error: error instanceof Error ? error.message : 'Payment failed'
    };
  }
};

// Send payment via Phantom
export const sendPhantomPayment = async (
  to: string, 
  amount: string
): Promise<TransactionResult> => {
  if (!isPhantomAvailable()) {
    throw new Error('Phantom wallet is not available');
  }

  try {
    // This would need proper @solana/web3.js implementation
    // For now, we'll simulate the transaction structure
    console.log('Sending Phantom payment:', { to, amount });
    
    // In a real implementation, you would create a Solana transaction
    // and sign it with Phantom
    throw new Error('Phantom payment implementation requires @solana/web3.js');
  } catch (error) {
    console.error('Phantom payment error:', error);
    return {
      hash: '',
      success: false,
      error: error instanceof Error ? error.message : 'Payment failed'
    };
  }
};

// Switch network in MetaMask
export const switchMetaMaskNetwork = async (networkId: string): Promise<void> => {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not available');
  }

  try {
    await window.ethereum!.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: networkId }],
    });
  } catch (error) {
    console.error('Network switch error:', error);
    throw new Error('Failed to switch network');
  }
};

// Add network to MetaMask
export const addNetworkToMetaMask = async (networkConfig: any): Promise<void> => {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not available');
  }

  try {
    await window.ethereum!.request({
      method: 'wallet_addEthereumChain',
      params: [networkConfig],
    });
  } catch (error) {
    console.error('Add network error:', error);
    throw new Error('Failed to add network');
  }
};

// Format wallet address for display
export const formatWalletAddress = (address: string, length: number = 6): string => {
  if (!address) return '';
  return `${address.slice(0, length)}...${address.slice(-4)}`;
};

// Validate wallet address format
export const isValidWalletAddress = (address: string, network: string): boolean => {
  if (!address) return false;

  switch (network) {
    case 'ethereum':
    case 'polygon':
      // Ethereum address format validation
      return /^0x[a-fA-F0-9]{40}$/.test(address);
    case 'solana':
      // Solana address format validation (base58, 32-44 chars)
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
    default:
      return false;
  }
};

// Get network configuration for multi-chain support
export const getNetworkConfig = (network: string) => {
  const configs = {
    ethereum: {
      chainId: '0x1',
      chainName: 'Ethereum Mainnet',
      rpcUrls: ['https://eth.llamarpc.com'],
      nativeCurrency: {
        name: 'Ether',
        symbol: 'ETH',
        decimals: 18
      }
    },
    polygon: {
      chainId: '0x89',
      chainName: 'Polygon Mainnet',
      rpcUrls: ['https://polygon-rpc.com'],
      nativeCurrency: {
        name: 'MATIC',
        symbol: 'MATIC',
        decimals: 18
      }
    },
    bsc: {
      chainId: '0x38',
      chainName: 'BNB Smart Chain',
      rpcUrls: ['https://bsc-dataseed.binance.org'],
      nativeCurrency: {
        name: 'BNB',
        symbol: 'BNB',
        decimals: 18
      }
    },
    avalanche: {
      chainId: '0xa86a',
      chainName: 'Avalanche C-Chain',
      rpcUrls: ['https://api.avax.network/ext/bc/C/rpc'],
      nativeCurrency: {
        name: 'AVAX',
        symbol: 'AVAX',
        decimals: 18
      }
    },
    arbitrum: {
      chainId: '0xa4b1',
      chainName: 'Arbitrum One',
      rpcUrls: ['https://arb1.arbitrum.io/rpc'],
      nativeCurrency: {
        name: 'Ether',
        symbol: 'ETH',
        decimals: 18
      }
    },
    optimism: {
      chainId: '0xa',
      chainName: 'Optimism',
      rpcUrls: ['https://mainnet.optimism.io'],
      nativeCurrency: {
        name: 'Ether',
        symbol: 'ETH',
        decimals: 18
      }
    },
    fantom: {
      chainId: '0xfa',
      chainName: 'Fantom Opera',
      rpcUrls: ['https://rpc.ftm.tools'],
      nativeCurrency: {
        name: 'Fantom',
        symbol: 'FTM',
        decimals: 18
      }
    }
  };

  return configs[network as keyof typeof configs];
};

// Listen to account changes
export const onAccountsChanged = (callback: (accounts: string[]) => void) => {
  if (isMetaMaskAvailable()) {
    window.ethereum!.on('accountsChanged', callback);
  }
};

// Listen to network changes
export const onNetworkChanged = (callback: (networkId: string) => void) => {
  if (isMetaMaskAvailable()) {
    window.ethereum!.on('chainChanged', callback);
  }
};

// Remove event listeners
export const removeWeb3Listeners = () => {
  if (isMetaMaskAvailable()) {
    window.ethereum!.removeAllListeners('accountsChanged');
    window.ethereum!.removeAllListeners('chainChanged');
  }
};

// Declare global types for TypeScript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeAllListeners: (event: string) => void;
    };
    solana?: {
      isPhantom: boolean;
      connect: () => Promise<{ publicKey: { toString: () => string } }>;
      signTransaction: (transaction: any) => Promise<any>;
    };
  }
}
