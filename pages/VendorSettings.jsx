
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Upload } from 'lucide-react';

export default function VendorSettings() {
    const queryClient = useQueryClient();
    const [apiPassword, setApiPassword] = useState('');
    const [companyAddress, setCompanyAddress] = useState('');
    const [thumbnailFile, setThumbnailFile] = useState(null);

    const { data: user, isLoading: isLoadingUser } = useQuery({
        queryKey: ['me'],
        queryFn: () => base44.auth.me(),
        onError: () => base44.auth.redirectToLogin(),
    });

    useEffect(() => {
        if (user) {
            setCompanyAddress(user.companyAddress || '');
        }
    }, [user]);

    const updateUserMutation = useMutation({
        mutationFn: (data) => base44.auth.updateMe(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['me'] });
            alert('Settings updated successfully!');
            setThumbnailFile(null);
        },
        onError: (error) => alert(`Failed to update: ${error.message}`),
    });

    const uploadFileMutation = useMutation({
        mutationFn: (file) => base44.integrations.Core.UploadFile({ file }),
        onSuccess: (data) => {
            updateUserMutation.mutate({ brandThumbnailUrl: data.file_url });
        },
        onError: (error) => alert(`Failed to upload thumbnail: ${error.message}`),
    });

    const handleApiUpdate = (e) => {
        e.preventDefault();
        if (!apiPassword) {
            alert('Please enter a new API password.');
            return;
        }
        updateUserMutation.mutate({ apiPassword });
        setApiPassword('');
    };

    const handleProfileUpdate = (e) => {
        e.preventDefault();
        if (thumbnailFile) {
            uploadFileMutation.mutate(thumbnailFile);
        } else {
            updateUserMutation.mutate({ companyAddress });
        }
    };

    if (isLoadingUser) {
        return (
            <div className="space-y-8">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-lacquer">Settings</h1>

            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>API Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleApiUpdate} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">API Username</label>
                            <Input value={user?.apiUsername || ''} readOnly disabled className="input mt-1 bg-[#2a104f]/50 border-[#3c1e70] text-white rounded-none"/>
                        </div>
                        <div>
                            <label className="text-sm font-medium">New API Password</label>
                            <Input type="password" value={apiPassword} onChange={(e) => setApiPassword(e.target.value)} placeholder="Enter New API Password" className="input mt-1 bg-[#2a104f] border-[#3c1e70] text-white rounded-none"/>
                        </div>
                        <Button type="submit" disabled={updateUserMutation.isLoading} className="w-full bg-white text-black btn rounded-none hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow">
                            {updateUserMutation.isLoading ? <Loader2 className="animate-spin" /> : 'Update API Password'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>Company Profile</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Brand Thumbnail</label>
                            <div className="mt-1 flex items-center gap-4">
                                <img src={user?.brandThumbnailUrl || 'https://via.placeholder.com/150'} alt="Brand thumbnail" className="w-20 h-20 object-cover rounded-md bg-gray-700" />
                                <Input id="thumbnail-upload" type="file" onChange={(e) => setThumbnailFile(e.target.files[0])} className="hidden" />
                                <label htmlFor="thumbnail-upload" className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-transparent hover:bg-white/10">
                                    <Upload className="w-5 h-5 mr-2" />
                                    <span>{thumbnailFile ? thumbnailFile.name : 'Change Image'}</span>
                                </label>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Company Address</label>
                            <Textarea
                                value={companyAddress}
                                onChange={(e) => setCompanyAddress(e.target.value)}
                                placeholder="123 Main Street, New York, NY 10001"
                                className="input mt-1 bg-[#2a104f] border-[#3c1e70] text-white rounded-none"
                            />
                        </div>
                        <Button type="submit" disabled={updateUserMutation.isLoading || uploadFileMutation.isLoading} className="w-full">
                           {(updateUserMutation.isLoading || uploadFileMutation.isLoading) ? <Loader2 className="animate-spin" /> : 'Save Profile'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>Account Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-gray-400">To change your login email or password, please go to the main platform account settings.</p>
                     {/* In a real app, this would link to the platform's main settings page */}
                    <Button variant="outline" className="mt-4 w-full" disabled>Go to Platform Settings</Button>
                </CardContent>
            </Card>
        </div>
    );
}
