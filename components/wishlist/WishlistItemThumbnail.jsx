import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';

export default function WishlistItemThumbnail({ item, hideActions = false }) {
    const queryClient = useQueryClient();
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const { productSnapshot, id: wishlistItemId } = item;

    const removeFromWishlistMutation = useMutation({
        mutationFn: () => base44.entities.WishlistItem.delete(wishlistItemId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wishlistItems'] });
        },
    });

    const addToCartMutation = useMutation({
        mutationFn: (cartItem) => base44.entities.CartItem.create(cartItem),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cartItems'] });
            setIsAddingToCart(false);
        },
        onError: () => {
            setIsAddingToCart(false);
            alert('Could not add to cart. Please try again.');
        },
    });

    const handleAddToCart = () => {
        // This assumes the first available size. A size selector could be added for more complexity.
        const sizeToAdd = productSnapshot.sizes && productSnapshot.sizes[0];
        if (!sizeToAdd) {
            alert("This product has no available sizes.");
            return;
        }
        setIsAddingToCart(true);
        addToCartMutation.mutate({
            productId: item.productId,
            size: sizeToAdd,
            quantity: 1,
            productSnapshot: {
                name: productSnapshot.name,
                price: productSnapshot.price,
                image: productSnapshot.thumbnailUrl,
            }
        });
    };

    return (
        <div className="relative group bg-[#19072c] thumbnail overflow-hidden aspect-[3/4]">
            <img src={productSnapshot.thumbnailUrl} alt={productSnapshot.name} className="w-full h-full object-cover" />
            
            {!hideActions && (
                <button
                    onClick={() => removeFromWishlistMutation.mutate()}
                    className="absolute top-3 right-3 p-0 bg-transparent z-10"
                    aria-label="Remove from wishlist"
                >
                    {removeFromWishlistMutation.isLoading ? <Loader2 className="w-8 h-8 animate-spin text-white" /> :
                        <img 
                            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/9a430e619_LaCollectionPremierCurser4.png" 
                            alt="In Wishlist" 
                            className="w-8 h-8" 
                        />
                    }
                </button>
            )}

            {!hideActions && (
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end items-center p-4">
                    <button
                        onClick={handleAddToCart}
                        disabled={isAddingToCart}
                        className="w-full bg-white text-black font-bold py-2 px-4 transition-transform transform translate-y-4 group-hover:translate-y-0"
                    >
                        {isAddingToCart ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'ADD TO CART'}
                    </button>
                </div>
            )}
        </div>
    );
}