
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import DynamicSectionPanel from '@/components/admin/DynamicSectionPanel';
import BrandForm from '@/components/admin/BrandForm';
import ProductForm from '@/components/admin/ProductForm';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import VendorDetailView from '@/components/admin/VendorDetailView';
import BrandApplicationManager from '@/components/admin/BrandApplicationManager';

const OnboardVendorForm = () => {
    const queryClient = useQueryClient();
    const [email, setEmail] = useState('');
    const [brandName, setBrandName] = useState('');
    const [contactFirstName, setContactFirstName] = useState('');

    const mutation = useMutation({
        mutationFn: (vendorData) => base44.integrations.Core.SendEmail(vendorData),
        onSuccess: () => {
            alert('Vendor onboarding email sent! They will receive their API credentials shortly. Please remember to invite them to the platform as a user.');
            setEmail('');
            setBrandName('');
            setContactFirstName('');
            queryClient.invalidateQueries({ queryKey: ['vendors'] });
        },
        onError: (error) => alert(`Error: ${error.message}`),
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const apiPassword = Math.random().toString(36).slice(-8);
        
        // This only sends an email. The user must be created separately in the Base44 users tab.
        // The original comment about updateMe being a hack and better approach for Vendor entity is kept as context.
        // No change needed here for the specified task.
        await base44.auth.updateMe({ 
             // This is a bit of a hack to associate the data before the user exists.
             // A better approach would be a dedicated "Vendor" entity.
             // But for now, we're just sending an email.
        });


        const emailBody = `
            Welcome to ONE30M!

            You have been invited to become a vendor on our platform.
            
            Here are your API credentials for inventory synchronization:
            API Username: ${email}
            API Password: ${apiPassword}

            You will receive a separate email invitation to create your account and set your login password for the vendor dashboard. Please follow the instructions in that email to gain access.

            Best regards,
            The ONE30M Team
        `;

        mutation.mutate({
            to: email,
            subject: 'Your ONE30M Vendor API Credentials',
            body: emailBody
        });
        
        // This is a temporary solution to create a placeholder vendor profile
        // In a real app, you would have a more robust system.
        try {
            await base44.entities.User.create({
                email: email,
                accountType: 'vendor',
                brandName: brandName,
                vendorContactFirstName: contactFirstName,
                apiUsername: email,
                apiPassword: apiPassword
            })
        } catch(e) {
            console.warn("Could not create placeholder user. This is expected if the user already exists.", e)
            // if user exists, update them
            const users = await base44.entities.User.filter({email: email});
            if(users.length > 0) {
                 await base44.entities.User.update(users[0].id, {
                    accountType: 'vendor',
                    brandName: brandName,
                    vendorContactFirstName: contactFirstName,
                    apiUsername: email,
                    apiPassword: apiPassword
                 })
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input type="email" placeholder="Vendor Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input placeholder="Brand Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
            <Input placeholder="Contact First Name" value={contactFirstName} onChange={(e) => setContactFirstName(e.target.value)} required />
            <Button type="submit" disabled={mutation.isLoading} className="w-full">
                {mutation.isLoading ? <Loader2 className="animate-spin" /> : 'Onboard New Vendor'}
            </Button>
            <p className="text-xs text-gray-500">This will create a vendor profile and send an email with API credentials. You must still invite the user to the platform via the Users tab.</p>
        </form>
    );
};


export default function AdminDashboard() {
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [isBrandFormOpen, setIsBrandFormOpen] = useState(false); // New state for Brand Form Dialog
  const [selectedVendor, setSelectedVendor] = useState(null);

  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
    initialData: []
  });

  const { data: vendors, isLoading: isLoadingVendors } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => base44.entities.User.filter({ accountType: 'vendor' }),
    initialData: []
  });

  const { data: subscriptions } = useQuery({
      queryKey: ['allSubscriptions'],
      queryFn: () => base44.entities.Subscription.list(),
  });

  const overdueVendorCount = useMemo(() => {
    if (!subscriptions || !vendors) return 0;
    const overdueVendorIds = new Set(
        subscriptions.filter(s => s.status === 'Past Due').map(s => s.vendorId)
    );
    return overdueVendorIds.size;
  }, [subscriptions, vendors]);


  return (
    <div className="min-h-screen bg-[#0c0317] text-white p-8 font-glacial">
      <h1 className="text-4xl font-lacquer mb-8">Admin Dashboard</h1>

      <Tabs defaultValue="vendors" className="w-full">
        <TabsList>
          <TabsTrigger value="vendors">
            Vendors
            {overdueVendorCount > 0 && 
                <Badge variant="destructive" className="ml-2">{overdueVendorCount}</Badge>
            }
          </TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="brands">Brands</TabsTrigger>
          <TabsTrigger value="site-content">Site Content</TabsTrigger>
        </TabsList>
        
        <TabsContent value="vendors" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                     <Card className="bg-transparent border-gray-800">
                        <CardHeader><CardTitle>Onboard New Vendor</CardTitle></CardHeader>
                        <CardContent><OnboardVendorForm /></CardContent>
                    </Card>
                    <Card className="bg-transparent border-gray-800 mt-8">
                        <CardHeader><CardTitle>Vendor List</CardTitle></CardHeader>
                        <CardContent>
                            {isLoadingVendors ? <Skeleton className="h-48 w-full" /> : (
                                <div className="space-y-2">
                                    {vendors.map(vendor => (
                                        <button key={vendor.id} onClick={() => setSelectedVendor(vendor)} className={`w-full text-left p-2 rounded-md ${selectedVendor?.id === vendor.id ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                                            <p className="font-bold">{vendor.brandName}</p>
                                            <p className="text-xs text-gray-400">{vendor.email}</p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2">
                   {selectedVendor ? <VendorDetailView vendor={selectedVendor} /> : (
                       <div className="flex items-center justify-center h-full border border-dashed border-gray-700 rounded-lg">
                           <p className="text-gray-500">Select a vendor to view details</p>
                       </div>
                   )}
                </div>
            </div>
        </TabsContent>

        <TabsContent value="applications" className="mt-6">
            <BrandApplicationManager />
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <Card className="bg-transparent border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>All Products</CardTitle>
              <Button onClick={() => setIsProductFormOpen(true)}>Add New Product</Button>
            </CardHeader>
            <CardContent>
               {isLoadingProducts ? <Skeleton className="h-64 w-full" /> : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Brand</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Enabled</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map(p => (
                        <TableRow key={p.id}>
                          <TableCell>{p.name}</TableCell>
                          <TableCell>{p.brand}</TableCell>
                          <TableCell>€{p.price}</TableCell>
                           <TableCell>
                            <Badge variant={p.isEnabled ? 'default' : 'secondary'}>{p.isEnabled ? 'Yes' : 'No'}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
               )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brands" className="mt-6">
            <Card className="bg-transparent border-gray-800">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Brands</CardTitle>
                    <Dialog open={isBrandFormOpen} onOpenChange={setIsBrandFormOpen}>
                        <DialogTrigger asChild>
                            <Button>Add Brand</Button>
                        </DialogTrigger>
                        <DialogContent className="w-[80vw] max-w-none h-[90vh] flex flex-col bg-[#0c0317] border-gray-800 text-white">
                            <DialogHeader>
                                <DialogTitle>Add New Brand</DialogTitle>
                            </DialogHeader>
                            <div className="overflow-y-auto -mx-6 px-6 flex-grow">
                                <BrandForm onSuccess={() => setIsBrandFormOpen(false)} /> {/* Assuming BrandForm accepts onSuccess prop */}
                            </div>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    {/* Placeholder for Brand List - would typically query and display brands here */}
                    <p className="text-gray-500">Brand list coming soon...</p>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="site-content" className="mt-6">
            <DynamicSectionPanel />
        </TabsContent>
      </Tabs>

      <Dialog open={isProductFormOpen} onOpenChange={setIsProductFormOpen}>
        <DialogContent className="w-[80vw] max-w-none h-[90vh] flex flex-col bg-[#0c0317] border-gray-800 text-white">
          <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
           <div className="overflow-y-auto -mx-6 px-6 flex-grow">
             <ProductForm onSuccess={() => setIsProductFormOpen(false)} />
           </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
