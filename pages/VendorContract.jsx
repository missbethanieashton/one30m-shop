import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { format, parseISO } from 'date-fns';
import { Download, Loader2 } from 'lucide-react';

export default function VendorContract() {
    const { data: user, isLoading: isLoadingUser } = useQuery({
        queryKey: ['me'],
        queryFn: () => base44.auth.me(),
        onError: () => base44.auth.redirectToLogin(),
    });

    const downloadMutation = useMutation({
        mutationFn: (fileUri) => base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri }),
        onSuccess: (data) => {
            window.open(data.signed_url, '_blank');
        },
        onError: (error) => {
            alert(`Failed to get download link: ${error.message}`);
        }
    });

    const handleDownload = () => {
        if (user?.contractFileUri) {
            downloadMutation.mutate(user.contractFileUri);
        }
    };

    if (isLoadingUser) {
        return (
            <div className="space-y-8">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-lacquer">Contract</h1>
            
            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>Your Agreement</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {user?.contractFileUri ? (
                        <>
                            <div>
                                <p className="text-sm text-gray-400">Contract End Date</p>
                                <p className="text-2xl font-bold">
                                    {user.contractEndDate ? format(parseISO(user.contractEndDate), 'MMMM d, yyyy') : 'Not set'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400 mb-2">Contract Document</p>
                                <Button onClick={handleDownload} disabled={downloadMutation.isLoading} className="w-full md:w-auto">
                                    {downloadMutation.isLoading ? (
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    ) : (
                                        <Download className="w-5 h-5 mr-2" />
                                    )}
                                    Download Contract
                                </Button>
                            </div>
                        </>
                    ) : (
                        <p className="text-center text-gray-500 py-8">
                            No contract information is available. Please contact support.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}