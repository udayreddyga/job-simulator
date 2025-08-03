import { useState, useEffect, createContext, useContext } from "react";
import { apiRequest } from "@/lib/queryClient";

interface WalletContextType {
  isConnected: boolean;
  address: string | null;
  network: string | null;
  balance: string | null;
  isConnecting: boolean;
  connectWallet: (type: 'metamask' | 'phantom') => Promise<void>;
  disconnectWallet: () => void;
  verifyPayment: (txHash: string, jobId: string) => Promise<boolean>;
  sendPayment: (amount: string, jobId: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [network, setNetwork] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Check if wallet was previously connected
    const savedAddress = localStorage.getItem('wallet_address');
    const savedNetwork = localStorage.getItem('wallet_network');
    
    if (savedAddress && savedNetwork) {
      setAddress(savedAddress);
      setNetwork(savedNetwork);
      setIsConnected(true);
      updateBalance(savedAddress, savedNetwork);
    }
  }, []);

  const updateBalance = async (walletAddress: string, walletNetwork: string) => {
    try {
      const response = await fetch(`/api/web3/wallet-info/${walletAddress}/${walletNetwork}`);
      const walletInfo = await response.json();
      if (walletInfo) {
        setBalance(walletInfo.balance);
      }
    } catch (error) {
      console.error('Failed to update balance:', error);
    }
  };

  const connectWallet = async (type: 'metamask' | 'phantom') => {
    setIsConnecting(true);
    
    try {
      if (type === 'metamask') {
        if (typeof window.ethereum !== 'undefined') {
          const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
          const chainId = await window.ethereum.request({ method: 'eth_chainId' });
          
          // Map chain IDs to network names
          const networkMap: { [key: string]: string } = {
            '0x1': 'ethereum',
            '0x89': 'polygon', 
            '0x38': 'bsc',
            '0xa86a': 'avalanche',
            '0xa4b1': 'arbitrum',
            '0xa': 'optimism',
            '0xfa': 'fantom'
          };
          
          const networkName = networkMap[chainId] || 'ethereum';
          let walletAddress = accounts[0];
          
          // Normalize the wallet address to prevent checksum issues
          try {
            const { ethers } = await import('ethers');
            walletAddress = ethers.getAddress(walletAddress);
          } catch (error) {
            console.warn('Could not validate wallet address checksum:', error);
            walletAddress = walletAddress.toLowerCase();
          }
          
          setAddress(walletAddress);
          setNetwork(networkName);
          setIsConnected(true);
          
          localStorage.setItem('wallet_address', walletAddress);
          localStorage.setItem('wallet_network', networkName);
          
          await updateBalance(walletAddress, networkName);
        } else {
          throw new Error('MetaMask not installed');
        }
      } else if (type === 'phantom') {
        if (typeof window.solana !== 'undefined' && window.solana.isPhantom) {
          const response = await window.solana.connect();
          const walletAddress = response.publicKey.toString();
          
          setAddress(walletAddress);
          setNetwork('solana');
          setIsConnected(true);
          
          localStorage.setItem('wallet_address', walletAddress);
          localStorage.setItem('wallet_network', 'solana');
          
          await updateBalance(walletAddress, 'solana');
        } else {
          throw new Error('Phantom wallet not installed');
        }
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setAddress(null);
    setNetwork(null);
    setBalance(null);
    
    localStorage.removeItem('wallet_address');
    localStorage.removeItem('wallet_network');
  };

  const verifyPayment = async (txHash: string, jobId: string): Promise<boolean> => {
    try {
      const result = await apiRequest(`/api/jobs/${jobId}/verify-payment`, {
        method: 'POST',
        body: JSON.stringify({
          transactionHash: txHash,
          network: network,
        }),
      });
      
      return result.verification.isValid;
    } catch (error) {
      console.error('Failed to verify payment:', error);
      return false;
    }
  };

  const sendPayment = async (amount: string, jobId: string): Promise<string> => {
    if (!isConnected || !address || !network) {
      throw new Error('Wallet not connected');
    }

    try {
      // Get admin wallet address
      const feesResponse = await fetch('/api/web3/fees');
      const fees = await feesResponse.json();
      let adminWallet = fees.adminWallet;
      
      // Ensure proper checksumming for Ethereum addresses
      if (network !== 'solana' && adminWallet.startsWith('0x')) {
        try {
          const { ethers } = await import('ethers');
          adminWallet = ethers.getAddress(adminWallet);
        } catch (error) {
          console.warn('Could not validate admin wallet checksum:', error);
        }
      }

      if (network === 'solana') {
        if (typeof window.solana !== 'undefined' && window.solana.isPhantom) {
          const { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } = await import('@solana/web3.js');
          
          const connection = new Connection('https://api.mainnet-beta.solana.com');
          const fromPubkey = new PublicKey(address);
          const toPubkey = new PublicKey(adminWallet);
          
          const transaction = new Transaction().add(
            SystemProgram.transfer({
              fromPubkey,
              toPubkey,
              lamports: parseFloat(amount) * LAMPORTS_PER_SOL,
            })
          );
          
          const { blockhash } = await connection.getRecentBlockhash();
          transaction.recentBlockhash = blockhash;
          transaction.feePayer = fromPubkey;
          
          const signedTransaction = await window.solana.signTransaction(transaction);
          const txHash = await connection.sendRawTransaction(signedTransaction.serialize());
          
          return txHash;
        }
      } else {
        // EVM-compatible chains (Ethereum, Polygon, BSC, Avalanche, Arbitrum, Optimism, Fantom)
        if (typeof window.ethereum !== 'undefined') {
          const { ethers } = await import('ethers');
          
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          
          const tx = await signer.sendTransaction({
            to: adminWallet,
            value: ethers.parseEther(amount),
          });
          
          return tx.hash;
        }
      }
      
      throw new Error('Wallet not available');
    } catch (error) {
      console.error('Failed to send payment:', error);
      throw error;
    }
  };

  const value = {
    isConnected,
    address,
    network,
    balance,
    isConnecting,
    connectWallet,
    disconnectWallet,
    verifyPayment,
    sendPayment,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
