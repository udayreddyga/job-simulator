import { useState } from "react";
import { useWallet } from "@/hooks/use-wallet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import NetworkSwitcher from "./network-switcher";

interface WalletConnectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function WalletConnectionModal({ open, onOpenChange }: WalletConnectionModalProps) {
  const { isConnected, address, network, balance, isConnecting, connectWallet, disconnectWallet } = useWallet();
  const { toast } = useToast();
  const [selectedWallet, setSelectedWallet] = useState<'metamask' | 'phantom' | null>(null);

  const handleConnect = async (walletType: 'metamask' | 'phantom') => {
    setSelectedWallet(walletType);
    try {
      await connectWallet(walletType);
      toast({
        title: "Wallet connected!",
        description: `Successfully connected to ${walletType === 'metamask' ? 'MetaMask' : 'Phantom'}`,
      });
      setTimeout(() => onOpenChange(false), 1000);
    } catch (error) {
      console.error('Connection error:', error);
      toast({
        title: "Connection failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setSelectedWallet(null);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    toast({
      title: "Wallet disconnected",
      description: "Your wallet has been disconnected",
    });
    onOpenChange(false);
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatBalance = (bal: string) => {
    const num = parseFloat(bal);
    return num.toFixed(4);
  };

  const getNetworkName = (net: string) => {
    switch (net) {
      case 'ethereum':
        return 'Ethereum';
      case 'polygon':
        return 'Polygon';
      case 'bsc':
        return 'BNB Smart Chain';
      case 'avalanche':
        return 'Avalanche';
      case 'arbitrum':
        return 'Arbitrum';
      case 'optimism':
        return 'Optimism';
      case 'fantom':
        return 'Fantom';
      case 'solana':
        return 'Solana';
      default:
        return net;
    }
  };

  const getNetworkColor = (net: string) => {
    switch (net) {
      case 'ethereum':
        return 'bg-blue-100 text-blue-800';
      case 'polygon':
        return 'bg-purple-100 text-purple-800';
      case 'bsc':
        return 'bg-yellow-100 text-yellow-800';
      case 'avalanche':
        return 'bg-red-100 text-red-800';
      case 'arbitrum':
        return 'bg-blue-100 text-blue-800';
      case 'optimism':
        return 'bg-red-100 text-red-800';
      case 'fantom':
        return 'bg-blue-100 text-blue-800';
      case 'solana':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getNetworkSymbol = (net: string) => {
    switch (net) {
      case 'ethereum':
      case 'arbitrum':
      case 'optimism':
        return 'ETH';
      case 'polygon':
        return 'MATIC';
      case 'bsc':
        return 'BNB';
      case 'avalanche':
        return 'AVAX';
      case 'fantom':
        return 'FTM';
      case 'solana':
        return 'SOL';
      default:
        return 'ETH';
    }
  };

  if (isConnected && address) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Wallet Connected</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-green-800 font-medium">Connected Wallet</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getNetworkColor(network || '')}`}>
                  {getNetworkName(network || '')}
                </span>
              </div>
              
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-green-600">Address</p>
                  <p className="text-sm font-mono text-green-800">{formatAddress(address)}</p>
                </div>
                
                {balance && (
                  <div>
                    <p className="text-xs text-green-600">Balance</p>
                    <p className="text-sm font-semibold text-green-800">
                      {formatBalance(balance)} {getNetworkSymbol(network || '')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <Alert className="border-blue-200 bg-blue-50">
              <AlertDescription className="text-blue-800">
                <div className="space-y-2">
                  <p className="font-medium">Platform Fee Information</p>
                  <div className="text-sm space-y-1">
                    <p>• Ethereum: 0.001 ETH</p>
                    <p>• Polygon: 0.001 MATIC</p>
                    <p>• BSC: 0.003 BNB</p>
                    <p>• Avalanche: 0.02 AVAX</p>
                    <p>• Arbitrum: 0.001 ETH</p>
                    <p>• Optimism: 0.001 ETH</p>
                    <p>• Fantom: 0.5 FTM</p>
                    <p>• Solana: 0.01 SOL</p>
                  </div>
                  <p className="text-xs">Fee required to post jobs and verify transactions</p>
                </div>
              </AlertDescription>
            </Alert>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
              >
                Close
              </Button>
              <Button
                variant="destructive"
                onClick={handleDisconnect}
                className="flex-1"
              >
                Disconnect
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md mx-4">
        <DialogHeader>
          <DialogTitle>Connect Wallet</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Connect your wallet to post jobs and receive payments
          </p>

          <div className="space-y-3">
            <Button
              onClick={() => handleConnect('metamask')}
              disabled={isConnecting && selectedWallet === 'metamask'}
              className="w-full flex items-center justify-start space-x-3 p-4 h-auto border border-gray-200 bg-white text-gray-900 hover:bg-gray-50"
              variant="outline"
            >
              {isConnecting && selectedWallet === 'metamask' ? (
                <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
              ) : (
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="text-left flex-1">
                <p className="font-medium">MetaMask</p>
                <p className="text-sm text-gray-500">Ethereum & Polygon</p>
              </div>
            </Button>

            <Button
              onClick={() => handleConnect('phantom')}
              disabled={isConnecting && selectedWallet === 'phantom'}
              className="w-full flex items-center justify-start space-x-3 p-4 h-auto border border-gray-200 bg-white text-gray-900 hover:bg-gray-50"
              variant="outline"
            >
              {isConnecting && selectedWallet === 'phantom' ? (
                <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
              ) : (
                <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="text-left flex-1">
                <p className="font-medium">Phantom</p>
                <p className="text-sm text-gray-500">Solana</p>
              </div>
            </Button>
          </div>

          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <div className="space-y-1">
                <p className="font-medium">Platform Fee Required</p>
                <p className="text-sm">
                  To post jobs, you'll need to pay a small platform fee (0.001 ETH/MATIC or 0.01 SOL)
                </p>
              </div>
            </AlertDescription>
          </Alert>

          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
