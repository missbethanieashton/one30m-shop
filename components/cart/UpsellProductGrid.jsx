import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import ProductThumbnail from '@/components/shop/ProductThumbnail';

export default function UpsellProductGrid({ cartItems }) {
    const cartProductIds = new Set(cartItems.map(item => item.productId));

    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['products', 'upsell', 'cart'],
        queryFn: async () => {
            // AI Simulation: Fetch featured products and filter out items already in the cart to offer complimentary suggestions.
            const allFeatured = await base44.entities.Product.filter({ isFeatured: true });

            const filteredUpsells = allFeatured.filter(p => !cartProductIds.has(p.id));

            // Return up to 4 items
            return filteredUpsells.slice(0, 4);
        },
        enabled: cartItems.length > 0,
        initialData: [],
    });

    const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
        queryKey: ['wishlistItems'],
        queryFn: () => base44.entities.WishlistItem.list(),
        initialData: [],
    });

    if (isLoadingProducts) {
        return (
            <div className="mt-24">
                <Skeleton className="h-8 w-1/3 mx-auto mb-8" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                </div>
            </div>
        );
    }
    
    if (products.length === 0) {
        return null;
    }

    return (
        <div className="mt-24">
            <h2 className="font-glacial text-2xl text-center uppercase tracking-widest mb-8">
                AI PREDICTS THAT YOU MIGHT ALSO LIKE THESE ITEMS
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {products.map((product) => (
                    <ProductThumbnail
                        key={product.id}
                        product={product}
                        wishlistItems={wishlistItems}
                        isLoadingWishlist={isLoadingWishlist}
                        hoverScale="112"
                    />
                ))}
            </div>
        </div>
    );
}