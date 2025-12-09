
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { format } from 'date-fns';
import { countries } from '@/components/data/countries';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Mail, X, Facebook, Instagram } from 'lucide-react'; // Updated imports
import WishlistItemThumbnail from '@/components/wishlist/WishlistItemThumbnail';
import TikTokIcon from '@/components/icons/TikTokIcon'; // New import for TikTok

// --- Sub-components for Profile Page ---

const ProfileDetailsForm = ({ user, isSaving, onSave }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    country: '',
    isSubscribedToNewsletter: true
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        country: user.country || '',
        isSubscribedToNewsletter: user.isSubscribedToNewsletter !== false
      });
    }
  }, [user]);

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <Card className="bg-transparent border-gray-800 rounded-none">
            <CardHeader><CardTitle className="text-slate-50 text-2xl font-glacial uppercase tracking-tight leading-none">MY DETAILS</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="First Name" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="bg-[#2a104f]/50 border-gray-700 text-white placeholder:text-gray-400 rounded-none focus:border-white" />
                    <Input placeholder="Last Name" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="bg-[#2a104f]/50 border-gray-700 text-white placeholder:text-gray-400 rounded-none focus:border-white" />
                </div>
                 <Select value={formData.country} onValueChange={(val) => setFormData({ ...formData, country: val })}>
                    <SelectTrigger className="w-full bg-[#2a104f]/50 border-gray-700 text-white data-[placeholder]:text-gray-400 rounded-none focus:border-white"><SelectValue placeholder="Select country..." /></SelectTrigger>
                    <SelectContent className="bg-[#19072c] border-[#2a104f] text-white max-h-60 rounded-none">
                        {countries.map((c) => <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                <div className="flex items-center space-x-2 pt-4">
                    <Checkbox id="newsletter" checked={formData.isSubscribedToNewsletter} onCheckedChange={(val) => setFormData({ ...formData, isSubscribedToNewsletter: val })} className="border-gray-600 rounded-sm" />
                    <label htmlFor="newsletter" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-white">
                        Receive newsletter
                    </label>
                </div>
                <Button onClick={handleSave} disabled={isSaving} className="w-full bg-white text-black hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow rounded-none">
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
            </CardContent>
        </Card>);

};

const OrderHistory = () => {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.Order.filter({ created_by: user.email }, '-created_date');
    },
    initialData: []
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (orders.length === 0) return <p className="text-center text-gray-400 py-8">You have no past orders.</p>;

  return (
    <Accordion type="single" collapsible className="w-full">
            {orders.map((order) =>
      <AccordionItem key={order.id} value={order.id} className="border-gray-800">
                    <AccordionTrigger className="hover:no-underline">
                        <div className="flex justify-between w-full pr-4 text-sm">
                            <span>#{order.orderNumber}</span>
                            <span className="text-gray-400">{format(new Date(order.created_date), 'MMMM d, yyyy')}</span>
                            <span>€{order.totalAmount.toFixed(2)}</span>
                            <span className="font-semibold">{order.status}</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="bg-[#19072c]/50 p-4">
                        {order.items.map((item, index) =>
          <div key={index} className="flex items-center space-x-4 py-2 border-b border-gray-800 last:border-b-0">
                                <img src={item.image} alt={item.name} className="w-16 h-20 object-cover" />
                                <div className="flex-grow">
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-xs text-gray-400">Size: {item.size} | Qty: {item.quantity}</p>
                                </div>
                                <p>€{(item.price * item.quantity).toFixed(2)}</p>
                            </div>
          )}
                        <div className="pt-4 mt-2 text-sm text-right space-y-1">
                            <p>Subtotal: €{order.subtotal.toFixed(2)}</p>
                            {order.discountAmount > 0 && <p className="text-green-400">Discount ({order.discountCode}): -€{order.discountAmount.toFixed(2)}</p>}
                            <p className="font-bold text-base">Total: €{order.totalAmount.toFixed(2)}</p>
                        </div>
                    </AccordionContent>
                </AccordionItem>
      )}
        </Accordion>);

};

const GivingBack = ({ user }) => {
  const total = user?.givingBackTotal || 0;
  const shareText = `I've contributed €${total.toFixed(2)} to ethical causes by shopping at ONE30M! Join me in making a difference.`;
  const shareUrl = window.location.origin;

  // SocialButton sub-component for consistent styling and behavior
  const SocialButton = ({ href, children, 'aria-label': ariaLabel }) => (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="p-3 bg-gray-700/80 text-white rounded-full shadow-md hover:scale-110 hover:shadow-lg transition-all duration-300"
        aria-label={ariaLabel}
      >
        {children}
      </a>
  );

  return (
    <Card className="bg-transparent border-gray-800 text-center rounded-none">
            <CardHeader><CardTitle>Your Impact</CardTitle></CardHeader>
            <CardContent>
                <p className="text-5xl font-bold mb-2">€{total.toFixed(2)}</p>
                <p className="text-gray-400 mb-6">Total contributed to Giving Back initiatives.</p>
                <div className="border-t border-gray-800 pt-6">
                    <p className="font-semibold mb-4">Share Your Giving Back Receipt</p>
                    <div className="flex justify-center space-x-4">
                        <SocialButton href={`mailto:?subject=My%20Impact%20with%20ONE30M&body=${encodeURIComponent(shareText)}%20${shareUrl}`} aria-label="Share by Email">
                            <Mail className="w-5 h-5"/>
                        </SocialButton>
                        <SocialButton href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${shareUrl}`} aria-label="Share on X">
                            <X className="w-5 h-5"/>
                        </SocialButton>
                        <SocialButton href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${encodeURIComponent(shareText)}`} aria-label="Share on Facebook">
                            <Facebook className="w-5 h-5"/>
                        </SocialButton>
                         <SocialButton href="https://www.instagram.com" aria-label="Share on Instagram">
                            <Instagram className="w-5 h-5"/>
                        </SocialButton>
                        <SocialButton href="https://www.tiktok.com" aria-label="Share on TikTok">
                            <TikTokIcon className="w-5 h-5"/>
                        </SocialButton>
                    </div>
                </div>
            </CardContent>
        </Card>);

};

const ProfileWishlist = () => {
  const { data: wishlistItems, isLoading } = useQuery({
    queryKey: ['wishlistItems'],
    queryFn: () => base44.entities.WishlistItem.list(),
    initialData: []
  });
  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (wishlistItems.length === 0) return <p className="text-center text-gray-400 py-8">Your wishlist is empty.</p>;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {wishlistItems.slice(0, 4).map((item) => <WishlistItemThumbnail key={item.id} item={item} hideActions={true} />)}
        </div>);

};

// --- Main Profile Page ---

export default function ProfilePage() {
  const queryClient = useQueryClient();

  const { data: user, isLoading: isLoadingUser, error } = useQuery({
    queryKey: ['me'],
    queryFn: async () => base44.auth.me()
  });

  useEffect(() => {
    if (error) {
      base44.auth.redirectToLogin(createPageUrl('Profile'));
    }
  }, [error]);

  const updateUserMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
    onError: (e) => alert(`Error saving: ${e.message}`)
  });

  if (isLoadingUser || !user) {
    return (
      <div className="container mx-auto px-4 py-12">
                <Skeleton className="h-10 w-1/3 mb-8" />
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-8">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                    <div className="space-y-8">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-48 w-full" />
                    </div>
                </div>
            </div>);

  }

  return (
    <>
    <div className="container mx-auto px-4 py-12 text-white">
        <h1 className="font-lacquer text-4xl mb-4">Dashboard</h1>
        <h2 className="mb-8 text-base font-glacial">
            It's awesome to see you again, {user.firstName || 'friend'}
        </h2>
        <div className="grid md:grid-cols-3 gap-8 items-start">
            {/* Main Content */}
            <div className="md:col-span-2">
                <Tabs defaultValue="details" className="w-full">
                    <TabsList className="bg-transparent border-b border-gray-800 rounded-none justify-start">
                        <TabsTrigger value="details" className="data-[state=active]:bg-[#19072c]/50 data-[state=active]:text-white hover:bg-white/10 rounded-none transition-colors">My Details</TabsTrigger>
                        <TabsTrigger value="orders" className="data-[state=active]:bg-[#19072c]/50 data-[state=active]:text-white hover:bg-white/10 rounded-none transition-colors">Order History</TabsTrigger>
                        <TabsTrigger value="impact" className="data-[state=active]:bg-[#19072c]/50 data-[state=active]:text-white hover:bg-white/10 rounded-none transition-colors">Giving Back</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details" className="pt-6">
                        <ProfileDetailsForm user={user} isSaving={updateUserMutation.isLoading} onSave={(data) => updateUserMutation.mutate(data)} />
                    </TabsContent>
                    <TabsContent value="orders" className="pt-6">
                        <OrderHistory />
                    </TabsContent>
                    <TabsContent value="impact" className="pt-6">
                        <GivingBack user={user} />
                    </TabsContent>
                </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
                <Card className="bg-transparent border-gray-800 rounded-none">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="font-lacquer text-white">My Wishlist</CardTitle>
                        <Link to={createPageUrl('Wishlist')}><Button className="bg-white text-black hover:bg-gray-200 rounded-none">View</Button></Link>
                    </CardHeader>
                    <CardContent>
                       <ProfileWishlist />
                    </CardContent>
                </Card>
                 <Card className="bg-transparent border-gray-800 rounded-none">
                    <CardHeader>
                        <CardTitle className="font-lacquer text-white">My Bag</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="font-glacial text-gray-400 mb-4 leading-tight" style={{ lineHeight: '1.1' }}>You have items in your cart ready to checkout.</p>
                        <Link to={createPageUrl('Cart')}><Button className="w-full bg-white text-black hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow rounded-none">View Bag</Button></Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
    
    <div className="relative text-white text-center py-20 px-4 my-12 flex items-center justify-center min-h-[60vh]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/8d1ed2add_premieraccessbannerimage.png')" }}></div>
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="relative z-10 max-w-3xl mx-auto">
            <h3 className="font-lacquer text-4xl md:text-5xl">CREATOR SHOWROOM + BAR</h3>
            <p className="font-glacial uppercase text-xl mt-2 tracking-widest">PARIS</p>
            <p className="font-glacial normal-case text-base md:text-lg mt-6 max-w-2xl mx-auto">
                Where creatives meet to product sample, fashion loan, collaborate, and meet designers. This is the newest exclusive club in PARIS where membership entitles you to travel and stay at our luxury residences, join intimate cocktail watch-parties, live performances, and fashion privées.
            </p>
            <a href="https://thenewsustainable-malibu.my.canva.site/members-only-paris-75009" target="_blank" rel="noopener noreferrer">
                <Button className="mt-8 bg-white text-black hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow rounded-none px-8 py-6 text-base tracking-wider uppercase">
                    Apply for Membership
                </Button>
            </a>
        </div>
    </div>
    </>);

}
