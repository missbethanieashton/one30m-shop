
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Trash2 } from 'lucide-react';
import UpsellProductGrid from '@/components/cart/UpsellProductGrid';

export default function CartPage() {
  const queryClient = useQueryClient();
  const { data: cartItems, isLoading } = useQuery({
    queryKey: ['cartItems'],
    queryFn: async () => {
      try {
        if (await base44.auth.isAuthenticated()) {
          const user = await base44.auth.me();
          return base44.entities.CartItem.filter({ created_by: user.email }, '-created_date');
        }
        return [];
      } catch (e) {
        return [];
      }
    },
    initialData: []
  });

  const deleteItemMutation = useMutation({
    mutationFn: (itemId) => base44.entities.CartItem.delete(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    }
  });

  const total = cartItems.reduce((acc, item) => acc + item.productSnapshot.price * item.quantity, 0);

  return (
    <div className="container mx-auto px-4 py-12 text-white">
            <h1 className="font-lacquer text-4xl font-bold mb-8">Your Bag</h1>
            {isLoading ?
      <div>
                    <Skeleton className="h-24 w-full mb-4" />
                    <Skeleton className="h-24 w-full mb-4" />
                </div> :
      cartItems.length === 0 ?
      <div className="text-center py-20">
                    <p className="mb-4 text-lg">Forget something? Add items and click back here to complete your purchase.</p>
                    <Link to={createPageUrl('Shop')}>
                        <Button className="bg-white text-black px-4 py-2 text-sm font-medium rounded-none inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-10 hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow">Continue Shopping</Button>
                    </Link>
                </div> :

      <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-4">
                        {cartItems.map((item) =>
          <div key={item.id} className="flex items-center bg-[#19072c]/50 p-4">
                                <Link to={createPageUrl('ProductDetail', { id: item.productId })} className="flex items-start flex-grow">
                                    <img src={item.productSnapshot.image} alt={item.productSnapshot.name} className="w-24 h-32 object-cover mr-4" />
                                    <div className="flex-grow">
                                        <h2 className="font-bold hover:underline">{item.productSnapshot.name}</h2>
                                        <p className="text-sm text-gray-400">Size: {item.size}</p>
                                        <p className="text-lg font-semibold">€{item.productSnapshot.price.toFixed(2)}</p>
                                    </div>
                                </Link>
                                <div className="text-center px-4">
                                    <p>Qty: {item.quantity}</p>
                                </div>
                                <Button variant="ghost" size="icon" className="ml-4 hover:bg-red-500/20" onClick={() => deleteItemMutation.mutate(item.id)}>
                                    <Trash2 className="w-5 h-5 text-gray-400 hover:text-red-400" />
                                </Button>
                            </div>
          )}
                    </div>
                    <div className="bg-[#19072c]/50 p-6 h-fit">
                        <h2 className="text-2xl font-bold mb-4">Order Summary</h2>
                        <div className="flex justify-between mb-2">
                            <span>Subtotal</span>
                            <span>€{total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between mb-4 text-gray-400">
                            <span>Shipping</span>
                            <span>Calculated at next step</span>
                        </div>
                        <div className="flex justify-between font-bold text-xl border-t border-gray-700 pt-4 mt-4">
                            <span>Total</span>
                            <span>€{total.toFixed(2)}</span>
                        </div>
                        <Button className="bg-white text-black mt-6 px-4 py-2 text-lg font-medium rounded-none inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 w-full h-12 hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow">
                            Proceed to Checkout
                        </Button>
                    </div>
                </div>
      }
             {cartItems.length > 0 && <UpsellProductGrid cartItems={cartItems} />}
        </div>);

}
