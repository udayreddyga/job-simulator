import { ethers } from "ethers";

export interface PaymentVerification {
  isValid: boolean;
  transactionHash: string;
  amount: string;
  from: string;
  to: string;
  blockNumber?: number;
  timestamp?: number;
}

export interface WalletInfo {
  address: string;
  balance: string;
  network: string;
}

export class Web3Service {
  private adminWallet: string;
  private requiredFees: { [key: string]: string };

  constructor() {
    // Admin wallet addresses for receiving platform fees - using proper checksummed address
    const defaultWallet = "0x742d35Cc6536C0532925a3b8D0b4E7C6a77365d9";
    const adminWalletRaw = process.env.ADMIN_WALLET_ADDRESS || defaultWallet;
    
    // Convert to proper checksum format - ensure we have a valid address
    try {
      if (!adminWalletRaw || adminWalletRaw === 'undefined' || adminWalletRaw.length < 10) {
        throw new Error('Invalid admin wallet address format');
      }
      this.adminWallet = ethers.getAddress(adminWalletRaw.toLowerCase());
    } catch (error) {
      console.warn('Invalid admin wallet address, using default:', error);
      this.adminWallet = ethers.getAddress(defaultWallet.toLowerCase());
    }
    
    // Required fees for job posting across multiple chains
    this.requiredFees = {
      ethereum: "0.001",    // ETH
      polygon: "0.001",     // MATIC
      bsc: "0.003",         // BNB
      avalanche: "0.02",    // AVAX
      arbitrum: "0.001",    // ETH on Arbitrum
      optimism: "0.001",    // ETH on Optimism
      fantom: "0.5",        // FTM
      solana: "0.01",       // SOL
    };
  }

  async verifyEthereumTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      // Use Infura or Alchemy provider - fallback to public RPC
      const provider = new ethers.JsonRpcProvider(
        process.env.ETHEREUM_RPC_URL || 
        process.env.INFURA_URL || 
        "https://eth.llamarpc.com"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return {
          isValid: false,
          transactionHash: txHash,
          amount: "0",
          from: "",
          to: "",
        };
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return {
          isValid: false,
          transactionHash: txHash,
          amount: ethers.formatEther(tx.value),
          from: tx.from,
          to: tx.to || "",
        };
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying Ethereum transaction:", error);
      return {
        isValid: false,
        transactionHash: txHash,
        amount: "0",
        from: "",
        to: "",
      };
    }
  }

  async verifyPolygonTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      const provider = new ethers.JsonRpcProvider(
        process.env.POLYGON_RPC_URL || 
        "https://polygon-rpc.com"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return {
          isValid: false,
          transactionHash: txHash,
          amount: "0",
          from: "",
          to: "",
        };
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return {
          isValid: false,
          transactionHash: txHash,
          amount: ethers.formatEther(tx.value),
          from: tx.from,
          to: tx.to || "",
        };
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying Polygon transaction:", error);
      return {
        isValid: false,
        transactionHash: txHash,
        amount: "0",
        from: "",
        to: "",
      };
    }
  }

  async verifyBscTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      const provider = new ethers.JsonRpcProvider(
        process.env.BSC_RPC_URL || 
        "https://bsc-dataseed.binance.org"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return this.createFailedVerification(txHash);
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return this.createFailedVerification(txHash, ethers.formatEther(tx.value), tx.from, tx.to || "");
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying BSC transaction:", error);
      return this.createFailedVerification(txHash);
    }
  }

  async verifyAvalancheTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      const provider = new ethers.JsonRpcProvider(
        process.env.AVALANCHE_RPC_URL || 
        "https://api.avax.network/ext/bc/C/rpc"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return this.createFailedVerification(txHash);
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return this.createFailedVerification(txHash, ethers.formatEther(tx.value), tx.from, tx.to || "");
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying Avalanche transaction:", error);
      return this.createFailedVerification(txHash);
    }
  }

  async verifyArbitrumTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      const provider = new ethers.JsonRpcProvider(
        process.env.ARBITRUM_RPC_URL || 
        "https://arb1.arbitrum.io/rpc"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return this.createFailedVerification(txHash);
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return this.createFailedVerification(txHash, ethers.formatEther(tx.value), tx.from, tx.to || "");
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying Arbitrum transaction:", error);
      return this.createFailedVerification(txHash);
    }
  }

  async verifyOptimismTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      const provider = new ethers.JsonRpcProvider(
        process.env.OPTIMISM_RPC_URL || 
        "https://mainnet.optimism.io"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return this.createFailedVerification(txHash);
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return this.createFailedVerification(txHash, ethers.formatEther(tx.value), tx.from, tx.to || "");
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying Optimism transaction:", error);
      return this.createFailedVerification(txHash);
    }
  }

  async verifyFantomTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      const provider = new ethers.JsonRpcProvider(
        process.env.FANTOM_RPC_URL || 
        "https://rpc.ftm.tools"
      );

      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return this.createFailedVerification(txHash);
      }

      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return this.createFailedVerification(txHash, ethers.formatEther(tx.value), tx.from, tx.to || "");
      }

      const actualAmount = ethers.formatEther(tx.value);
      const isValidAmount = parseFloat(actualAmount) >= parseFloat(expectedAmount);
      const isValidRecipient = tx.to?.toLowerCase() === this.adminWallet.toLowerCase();

      return {
        isValid: isValidAmount && isValidRecipient,
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.from,
        to: tx.to || "",
        blockNumber: receipt.blockNumber,
        timestamp: tx.blockNumber ? await this.getBlockTimestamp(provider, tx.blockNumber) : undefined,
      };
    } catch (error) {
      console.error("Error verifying Fantom transaction:", error);
      return this.createFailedVerification(txHash);
    }
  }

  // Helper method to create failed verification responses
  private createFailedVerification(
    txHash: string, 
    amount: string = "0", 
    from: string = "", 
    to: string = ""
  ): PaymentVerification {
    return {
      isValid: false,
      transactionHash: txHash,
      amount,
      from,
      to,
    };
  }

  async verifySolanaTransaction(txHash: string, expectedAmount: string): Promise<PaymentVerification> {
    try {
      // For Solana, we would use @solana/web3.js
      // This is a simplified implementation
      const response = await fetch(
        process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "getTransaction",
            params: [
              txHash,
              { encoding: "json", maxSupportedTransactionVersion: 0 }
            ],
          }),
        }
      );

      const data = await response.json();
      const tx = data.result;

      if (!tx || tx.meta?.err) {
        return {
          isValid: false,
          transactionHash: txHash,
          amount: "0",
          from: "",
          to: "",
        };
      }

      // Simplified validation - in practice, you'd need more detailed parsing
      const amount = tx.meta?.postBalances?.[1] - tx.meta?.preBalances?.[1] || 0;
      const actualAmount = (amount / 1e9).toString(); // Convert lamports to SOL

      return {
        isValid: parseFloat(actualAmount) >= parseFloat(expectedAmount),
        transactionHash: txHash,
        amount: actualAmount,
        from: tx.transaction?.message?.accountKeys?.[0] || "",
        to: tx.transaction?.message?.accountKeys?.[1] || "",
        blockNumber: tx.slot,
        timestamp: tx.blockTime,
      };
    } catch (error) {
      console.error("Error verifying Solana transaction:", error);
      return {
        isValid: false,
        transactionHash: txHash,
        amount: "0",
        from: "",
        to: "",
      };
    }
  }

  async getWalletInfo(address: string, network: "ethereum" | "polygon" | "solana"): Promise<WalletInfo | null> {
    try {
      if (network === "solana") {
        const response = await fetch(
          process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "getBalance",
              params: [address],
            }),
          }
        );

        const data = await response.json();
        const balance = data.result?.value || 0;

        return {
          address,
          balance: (balance / 1e9).toString(), // Convert lamports to SOL
          network: "solana",
        };
      } else {
        const rpcUrl = network === "ethereum" 
          ? (process.env.ETHEREUM_RPC_URL || "https://eth.llamarpc.com")
          : (process.env.POLYGON_RPC_URL || "https://polygon-rpc.com");

        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const balance = await provider.getBalance(address);

        return {
          address,
          balance: ethers.formatEther(balance),
          network,
        };
      }
    } catch (error) {
      console.error(`Error getting wallet info for ${network}:`, error);
      return null;
    }
  }

  private async getBlockTimestamp(provider: ethers.JsonRpcProvider, blockNumber: number): Promise<number> {
    try {
      const block = await provider.getBlock(blockNumber);
      return block?.timestamp || 0;
    } catch (error) {
      console.error("Error getting block timestamp:", error);
      return 0;
    }
  }

  getRequiredFee(network: string): string {
    return this.requiredFees[network.toLowerCase()] || "0.001";
  }

  getAdminWallet(): string {
    return this.adminWallet;
  }

  isValidWalletAddress(address: string, network: "ethereum" | "polygon" | "solana"): boolean {
    try {
      if (network === "solana") {
        // Basic Solana address validation (base58, 32-44 chars)
        return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
      } else {
        // Ethereum/Polygon address validation
        return ethers.isAddress(address);
      }
    } catch (error) {
      return false;
    }
  }
}

export const web3Service = new Web3Service();
