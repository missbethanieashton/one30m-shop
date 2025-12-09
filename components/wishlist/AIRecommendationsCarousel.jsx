
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Skeleton } from '@/components/ui/skeleton';
import ProductThumbnail from '@/components/shop/ProductThumbnail';

export default function AIRecommendationsCarousel({ currentWishlistItems }) {
    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['products', 'recommendations'],
        queryFn: async () => {
            // Simulate AI: fetch featured products that are not already in the wishlist
            const allFeatured = await base44.entities.Product.filter({ isFeatured: true });
            const wishlistItemIds = new Set(currentWishlistItems.map(item => item.productId));
            const recommendations = allFeatured.filter(p => !wishlistItemIds.has(p.id));
            return recommendations.slice(0, 5);
        },
        initialData: [],
    });

    const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
        queryKey: ['wishlistItems'],
        queryFn: () => base44.entities.WishlistItem.list(),
        initialData: [],
    });
    
    if (isLoadingProducts && products.length === 0) {
        return null; // Don't show loader, just hide section if loading
    }
    
    if (products.length === 0) {
        return null;
    }

    return (
        <div className="w-full mt-24">
            <h2 className="font-glacial font-normal text-2xl text-center uppercase tracking-widest mb-8">
                PRODUCTS THAT AI PREDICTS YOU MIGHT LIKE
            </h2>
            <Carousel opts={{ align: "start", loop: true }}>
                <CarouselContent className="-ml-0">
                    {products.map((product) => (
                        <CarouselItem key={product.id} className="basis-1/2 md:basis-1/3 lg:basis-1/5 p-0">
                            <ProductThumbnail
                                product={product}
                                wishlistItems={wishlistItems}
                                isLoadingWishlist={isLoadingWishlist}
                            />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </div>
    );
}
