import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useWallet } from "@/hooks/use-wallet";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle, CheckCircle, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface JobPostModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function JobPostModal({ open, onOpenChange }: JobPostModalProps) {
  const { user } = useAuth();
  const { isConnected, network, sendPayment, verifyPayment } = useWallet();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skills: '',
    budget: '',
    location: 'Remote',
    company: '',
  });

  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'completed' | 'failed'>('pending');
  const [transactionHash, setTransactionHash] = useState<string>('');

  // Get platform fees
  const { data: fees } = useQuery({
    queryKey: ['/api/web3/fees'],
    enabled: open,
  });

  const createJobMutation = useMutation({
    mutationFn: async (jobData: any) => {
      return await apiRequest('/api/jobs', {
        method: 'POST',
        body: JSON.stringify(jobData),
      });
    },
    onSuccess: () => {
      toast({
        title: "Job posted successfully!",
        description: "Your job posting is now live.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feed'] });
      resetForm();
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to post job",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
      setPaymentStatus('failed');
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async () => {
      if (!network || !fees) throw new Error('Network or fees not available');
      
      const feeRates = fees as { 
        solana: string; 
        polygon: string; 
        ethereum: string;
        bsc: string;
        avalanche: string;
        arbitrum: string;
        optimism: string;
        fantom: string;
      };
      
      const requiredAmount = feeRates[network as keyof typeof feeRates] || feeRates.ethereum;
      
      setPaymentStatus('processing');
      const txHash = await sendPayment(requiredAmount, 'temp-job-id');
      setTransactionHash(txHash);
      
      // Wait a bit for transaction to be mined
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      return txHash;
    },
    onSuccess: (txHash) => {
      setPaymentStatus('completed');
      handleSubmitJob(txHash);
    },
    onError: (error) => {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
      toast({
        title: "Payment failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSubmitJob = async (txHash?: string) => {
    const jobData = {
      ...formData,
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      authorId: user?.id,
      paymentTxHash: txHash || transactionHash,
      paymentVerified: !!txHash,
    };

    createJobMutation.mutate(jobData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      skills: '',
      budget: '',
      location: 'Remote',
      company: '',
    });
    setPaymentStatus('pending');
    setTransactionHash('');
  };

  const handlePayAndPost = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return;
    }

    if (!formData.title || !formData.description) {
      toast({
        title: "Missing required fields",
        description: "Please fill in title and description",
        variant: "destructive",
      });
      return;
    }

    paymentMutation.mutate();
  };

  const getRequiredFee = () => {
    if (!fees || !network) return '0.001 ETH';
    
    const feeRates = fees as { 
      solana: string; 
      polygon: string; 
      ethereum: string;
      bsc: string;
      avalanche: string;
      arbitrum: string;
      optimism: string;
      fantom: string;
    };
    
    switch (network) {
      case 'solana':
        return `${feeRates.solana} SOL`;
      case 'polygon':
        return `${feeRates.polygon} MATIC`;
      case 'bsc':
        return `${feeRates.bsc} BNB`;
      case 'avalanche':
        return `${feeRates.avalanche} AVAX`;
      case 'arbitrum':
        return `${feeRates.arbitrum} ETH`;
      case 'optimism':
        return `${feeRates.optimism} ETH`;
      case 'fantom':
        return `${feeRates.fantom} FTM`;
      default:
        return `${feeRates.ethereum} ETH`;
    }
  };

  const getPaymentStatusText = () => {
    switch (paymentStatus) {
      case 'processing':
        return 'Processing payment...';
      case 'completed':
        return 'Payment confirmed!';
      case 'failed':
        return 'Payment failed, please try again';
      default:
        return 'Payment required before posting';
    }
  };

  const getPaymentStatusIcon = () => {
    switch (paymentStatus) {
      case 'processing':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <DollarSign className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Post a Job</DialogTitle>
        </DialogHeader>

        <form onSubmit={handlePayAndPost} className="space-y-4">
          <div>
            <Label htmlFor="title">Job Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Senior React Developer"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              placeholder="Your company name"
              value={formData.company}
              onChange={(e) => handleInputChange('company', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Describe the role and requirements..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="skills">Required Skills</Label>
            <Input
              id="skills"
              placeholder="React, Node.js, Web3... (comma separated)"
              value={formData.skills}
              onChange={(e) => handleInputChange('skills', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="budget">Budget</Label>
              <Input
                id="budget"
                placeholder="$5,000"
                value={formData.budget}
                onChange={(e) => handleInputChange('budget', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="Remote"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
              />
            </div>
          </div>

          {/* Platform Fee Section */}
          <Alert className="border-blue-200 bg-blue-50">
            <AlertDescription>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-blue-900">Platform Fee</span>
                  <span className="text-blue-800 font-semibold">{getRequiredFee()}</span>
                </div>
                <p className="text-sm text-blue-800">
                  This fee helps maintain our platform and blockchain verification
                </p>

                <div className="flex items-center space-x-2">
                  {getPaymentStatusIcon()}
                  <span className="text-sm text-blue-800">{getPaymentStatusText()}</span>
                </div>

                {transactionHash && (
                  <div className="text-xs text-blue-700">
                    <span className="font-medium">Transaction: </span>
                    <span className="font-mono">{transactionHash.slice(0, 10)}...{transactionHash.slice(-6)}</span>
                  </div>
                )}
              </div>
            </AlertDescription>
          </Alert>

          {!isConnected && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                Please connect your wallet to post jobs and make payments.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isConnected || paymentMutation.isPending || createJobMutation.isPending}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {paymentMutation.isPending || createJobMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {paymentMutation.isPending ? 'Processing...' : 'Posting...'}
                </>
              ) : (
                'Pay & Post Job'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
