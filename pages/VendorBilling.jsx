import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from 'lucide-radix';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { format } from 'date-fns';

const SubscriptionCard = ({ planName, amount, onSelect }) => (
    <Card className="bg-[#19072c]/80 border-[#2a104f] rounded-none flex flex-col">
        <CardHeader>
            <CardTitle className="font-glacial uppercase tracking-widest">{planName}</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
            <p className="text-4xl font-bold">€{amount}</p>
            <p className="text-sm text-gray-400">per month</p>
        </CardContent>
        <div className="p-6 pt-0">
            <Button onClick={() => onSelect({ planName, amount })} className="w-full bg-white text-black hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow rounded-none">
                Add Subscription
            </Button>
        </div>
    </Card>
);

export default function VendorBilling() {
    const queryClient = useQueryClient();
    const [selectedSub, setSelectedSub] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data: user, isLoading: isLoadingUser } = useQuery({
        queryKey: ['me'],
        queryFn: () => base44.auth.me(),
        onError: () => base44.auth.redirectToLogin(),
    });

    const vendorId = user?.id;

    const { data: subscriptions, isLoading: isLoadingSubs } = useQuery({
        queryKey: ['vendorSubscriptions', vendorId],
        queryFn: () => base44.entities.Subscription.filter({ vendorId }),
        enabled: !!vendorId,
        initialData: []
    });

    const requestSubMutation = useMutation({
        mutationFn: (subData) => base44.entities.Subscription.create(subData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vendorSubscriptions', vendorId] });
            setIsModalOpen(true);
        },
        onError: (error) => alert(`Error: ${error.message}`)
    });

    const handleSelectSub = (sub) => {
        setSelectedSub(sub);
        requestSubMutation.mutate({
            vendorId: vendorId,
            planName: sub.planName,
            amount: sub.amount,
            status: 'Requested',
        });
    };

    if (isLoadingUser) {
        return (
            <div className="space-y-8">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-72 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }

    const activeSubscriptions = subscriptions.filter(s => s.status === 'Active');
    const requestedSubscriptions = subscriptions.filter(s => s.status === 'Requested');

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-lacquer">Billing</h1>

            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>Subscription Add-ons</CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-8">
                    <SubscriptionCard planName="SOCIAL MEDIA" amount={2750} onSelect={handleSelectSub} />
                    <SubscriptionCard planName="WHOLESALE" amount={1250} onSelect={handleSelectSub} />
                </CardContent>
            </Card>

            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>My Subscriptions</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoadingSubs ? <Loader2 className="animate-spin" /> : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b-[#2a104f] hover:bg-transparent">
                                    <TableHead>Plan</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Start Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {subscriptions.length > 0 ? subscriptions.map(sub => (
                                    <TableRow key={sub.id} className="border-b-0">
                                        <TableCell>{sub.planName}</TableCell>
                                        <TableCell>€{sub.amount}/mo</TableCell>
                                        <TableCell>
                                            <Badge variant={sub.status === 'Active' ? 'default' : 'secondary'} className={sub.status === 'Active' ? 'bg-green-500/80' : 'bg-yellow-500/80'}>{sub.status}</Badge>
                                        </TableCell>
                                        <TableCell>{sub.startDate ? format(new Date(sub.startDate), 'MMM d, yyyy') : 'N/A'}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-gray-400">No subscriptions yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            
            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>Billing History</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-gray-500 py-8">
                        Your billing history will appear here. This feature is coming soon.
                    </p>
                </CardContent>
            </Card>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="bg-[#0c0317] border-[#2a104f] text-white">
                    <DialogHeader>
                        <DialogTitle>Subscription Request Received!</DialogTitle>
                        <DialogDescription className="text-gray-400 pt-4">
                            Thank you for your interest in the {selectedSub?.planName} plan. Our team has received your request.
                            You will receive a secure Stripe payment link via email within one business day to complete your subscription activation.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button onClick={() => setIsModalOpen(false)}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}