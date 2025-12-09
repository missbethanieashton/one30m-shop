
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from 'date-fns';
import VendorProductGrid from './VendorProductGrid';

const VendorDetailView = ({ vendor }) => {
    const { data: subscriptions, isLoading: isLoadingSubs } = useQuery({
        queryKey: ['vendorSubscriptions', vendor?.id],
        queryFn: () => base44.entities.Subscription.filter({ vendorId: vendor.id }),
        enabled: !!vendor?.id,
    });
    
    if (!vendor) return null;

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Active': return 'bg-green-500/80';
            case 'Past Due': return 'bg-red-500/80';
            case 'Requested': return 'bg-yellow-500/80';
            case 'Cancelled': return 'bg-gray-500/80';
            default: return 'bg-gray-500/80';
        }
    };

    return (
        <Tabs defaultValue="inventory">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h2 className="text-2xl font-bold">{vendor.brandName || 'Unnamed Brand'}</h2>
                    <p className="text-sm text-gray-400">{vendor.vendorContactFirstName} • {vendor.email}</p>
                </div>
                 <TabsList>
                    <TabsTrigger value="inventory">Inventory</TabsTrigger>
                    <TabsTrigger value="billing">Billing</TabsTrigger>
                    <TabsTrigger value="summary">Summary</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="inventory">
                <Card className="bg-transparent border-gray-800">
                    <CardHeader>
                        <CardTitle>Manage Inventory</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-400 mb-4">
                            Simulated inventory sync. Use the checkbox to enable/disable products on the live site. Click 'Edit' to modify product details.
                        </p>
                        <VendorProductGrid vendorId={vendor.id} />
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="billing">
                <Card className="bg-transparent border-gray-800">
                    <CardHeader><CardTitle>Billing History</CardTitle></CardHeader>
                    <CardContent>
                        {isLoadingSubs ? <p>Loading subscriptions...</p> : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Plan</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Start Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {subscriptions?.length > 0 ? subscriptions.map(sub => (
                                        <TableRow key={sub.id}>
                                            <TableCell>{sub.planName}</TableCell>
                                            <TableCell>€{sub.amount}/mo</TableCell>
                                            <TableCell>
                                                <Badge className={getStatusBadge(sub.status)}>{sub.status}</Badge>
                                            </TableCell>
                                            <TableCell>{sub.startDate ? format(new Date(sub.startDate), 'MMM d, yyyy') : 'N/A'}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center text-gray-400">No subscriptions found.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="summary">
                 <Card className="bg-transparent border-gray-800">
                    <CardHeader><CardTitle>Account Summary</CardTitle></CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        <p><strong>Brand Name:</strong> {vendor.brandName}</p>
                        <p><strong>Contact Name:</strong> {vendor.vendorContactFirstName}</p>
                        <p><strong>Email:</strong> {vendor.email}</p>
                        <p><strong>Account Type:</strong> {vendor.accountType}</p>
                        <p><strong>API Username:</strong> {vendor.apiUsername}</p>
                        <p><strong>Company Address:</strong> {vendor.companyAddress || 'Not set'}</p>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
};

export default VendorDetailView;
