import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Globe } from "lucide-react";
import { getNetworkConfig } from "@/lib/web3";
import { useToast } from "@/hooks/use-toast";

interface NetworkSwitcherProps {
  currentNetwork: string | null;
  onNetworkChange?: (network: string) => void;
}

const SUPPORTED_NETWORKS = [
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', color: 'bg-gray-600' },
  { id: 'polygon', name: 'Polygon', symbol: 'MATIC', color: 'bg-purple-600' },
  { id: 'bsc', name: 'BNB Smart Chain', symbol: 'BNB', color: 'bg-yellow-600' },
  { id: 'avalanche', name: 'Avalanche', symbol: 'AVAX', color: 'bg-red-600' },
  { id: 'arbitrum', name: 'Arbitrum', symbol: 'ETH', color: 'bg-blue-600' },
  { id: 'optimism', name: 'Optimism', symbol: 'ETH', color: 'bg-red-500' },
  { id: 'fantom', name: 'Fantom', symbol: 'FTM', color: 'bg-blue-500' },
  { id: 'solana', name: 'Solana', symbol: 'SOL', color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
];

export default function NetworkSwitcher({ currentNetwork, onNetworkChange }: NetworkSwitcherProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const getCurrentNetworkInfo = () => {
    return SUPPORTED_NETWORKS.find(network => network.id === currentNetwork) || SUPPORTED_NETWORKS[0];
  };

  const handleNetworkSwitch = async (networkId: string) => {
    if (networkId === 'solana') {
      toast({
        title: "Solana Network",
        description: "Please use Phantom wallet for Solana transactions.",
      });
      setOpen(false);
      onNetworkChange?.(networkId);
      return;
    }

    try {
      if (typeof window.ethereum !== 'undefined') {
        const networkConfig = getNetworkConfig(networkId);
        if (!networkConfig) {
          throw new Error('Network configuration not found');
        }

        try {
          // Try to switch to the network
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: networkConfig.chainId }],
          });
        } catch (switchError: any) {
          // If the network is not added, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [networkConfig],
            });
          } else {
            throw switchError;
          }
        }
        
        toast({
          title: "Network switched",
          description: `Switched to ${getCurrentNetworkInfo().name}`,
        });
        
        onNetworkChange?.(networkId);
      } else {
        throw new Error('MetaMask not found');
      }
    } catch (error) {
      console.error('Network switch error:', error);
      toast({
        title: "Network switch failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    }
    
    setOpen(false);
  };

  const currentNetworkInfo = getCurrentNetworkInfo();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <div className={`w-3 h-3 rounded-full ${currentNetworkInfo.color}`} />
          <span className="hidden sm:inline">{currentNetworkInfo.name}</span>
          <span className="sm:hidden">{currentNetworkInfo.symbol}</span>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Select Network
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          {SUPPORTED_NETWORKS.map((network) => (
            <Button
              key={network.id}
              variant={currentNetwork === network.id ? "default" : "ghost"}
              className="w-full justify-start gap-3 h-auto p-4"
              onClick={() => handleNetworkSwitch(network.id)}
            >
              <div className={`w-4 h-4 rounded-full ${network.color}`} />
              <div className="flex-1 text-left">
                <div className="font-medium">{network.name}</div>
                <div className="text-sm text-muted-foreground">{network.symbol}</div>
              </div>
              {currentNetwork === network.id && (
                <Badge variant="secondary" className="text-xs">Connected</Badge>
              )}
            </Button>
          ))}
        </div>
        <div className="text-xs text-muted-foreground mt-4">
          For Solana transactions, please use Phantom wallet. For EVM chains, use MetaMask.
        </div>
      </DialogContent>
    </Dialog>
  );
}