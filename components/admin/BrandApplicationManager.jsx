
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const BrandApplicationManager = () => {
    const queryClient = useQueryClient();

    const { data: applications, isLoading } = useQuery({
        queryKey: ['brandApplications'],
        queryFn: () => base44.entities.BrandApplication.list('-created_date'),
        initialData: [],
    });

    const approveMutation = useMutation({
        mutationFn: async (application) => {
            const emailBody = `Welcome to ONE30M. Your application has been reviewed and accepted by our stylists, and we formally invite you to ONE30M and the Creator Showroom in Paris.\n\nClick this link to complete your Stripe integration, which will both be used for your monthly subscription and to issue your sales payouts:\nhttps://buy.stripe.com/4gMfZgciC9Xr6sw3wg4ow04\n\nOnce you have completed this step, you will be issued a username and password, which can be changed at any time, to provide you access to the vendor dashboard.\n\nWe look forward to introducing your collection to Paris, and beginning this new relationship with you!`;

            await base44.integrations.Core.SendEmail({
                to: application.email,
                subject: 'Your ONE30M Application has been Approved!',
                body: emailBody,
            });
            
            return base44.entities.BrandApplication.update(application.id, { status: 'APPROVED' });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['brandApplications'] });
        },
        onError: (error) => alert(`Approval failed: ${error.message}`),
    });

    const declineMutation = useMutation({
        mutationFn: (application) => base44.entities.BrandApplication.update(application.id, { status: 'DECLINED' }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['brandApplications'] });
        },
        onError: (error) => alert(`Decline failed: ${error.message}`),
    });

    const getStatusBadge = (status) => {
        switch (status) {
            case 'APPROVED': return <Badge variant="default" className="bg-green-600">Approved</Badge>;
            case 'DECLINED': return <Badge variant="destructive">Declined</Badge>;
            case 'PENDING':
            default:
                return <Badge variant="secondary">Pending</Badge>;
        }
    };
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <Card className="bg-transparent border-gray-800">
            <CardHeader>
                <CardTitle>Manage Brand Applications</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Brand Name</TableHead>
                            <TableHead>Applicant</TableHead>
                            <TableHead>Submitted</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {applications && applications.length > 0 ? (
                            applications.map(app => (
                                <TableRow key={app.id}>
                                    <TableCell className="font-medium">{app.brandName}</TableCell>
                                    <TableCell>
                                        <div>{app.firstName} {app.lastName}</div>
                                        <div className="text-xs text-gray-400">{app.email}</div>
                                    </TableCell>
                                    <TableCell>{format(new Date(app.created_date), 'MMM d, yyyy')}</TableCell>
                                    <TableCell>{getStatusBadge(app.status)}</TableCell>
                                    <TableCell className="text-right">
                                        {app.status === 'PENDING' && (
                                            <div className="flex gap-2 justify-end">
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button size="sm" variant="outline" className="text-green-400 border-green-400 hover:bg-green-900 hover:text-green-300">Approve</Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className="bg-[#0c0317] border-gray-700 text-white">
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure you want to approve {app.brandName}?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This will send a welcome email with a Stripe integration link and mark the application as approved. This action cannot be undone.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                className="bg-green-600 hover:bg-green-700"
                                                                onClick={() => approveMutation.mutate(app)}
                                                                disabled={approveMutation.isLoading}
                                                            >
                                                                {approveMutation.isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Confirm & Approve'}
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                         <Button size="sm" variant="destructive">Decline</Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className="bg-[#0c0317] border-gray-700 text-white">
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure you want to decline {app.brandName}?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This will mark the application as declined. This action cannot be undone. No email will be sent.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                className="bg-red-600 hover:bg-red-700"
                                                                onClick={() => declineMutation.mutate(app)}
                                                                disabled={declineMutation.isLoading}
                                                            >
                                                                {declineMutation.isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Confirm & Decline'}
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

export default BrandApplicationManager;
