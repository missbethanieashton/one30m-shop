
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Skeleton } from '@/components/ui/skeleton';
import ProductThumbnail from '@/components/shop/ProductThumbnail';

export default function AIRecommendationsCarousel({ currentProductId }) {
    // This state variable is added as per the outline, though its explicit usage
    // in conjunction with the existing useQuery data (`products`) is not further detailed in the outline.
    // The component continues to use `products` from the useQuery for rendering.
    const [recommendations, setRecommendations] = useState([]);

    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['products', 'recommendations', currentProductId],
        queryFn: async () => {
            try {
                // Fetch ALL enabled products as per the updated requirements
                const allProducts = await base44.entities.Product.filter({ isEnabled: true });
                
                // Find the current product from the list of all enabled products
                const currentProduct = allProducts.find(p => p.id === currentProductId);

                // If currentProduct is not found, the filtering logic below will proceed
                // without removing a matching product, which is consistent with the
                // implied "keep existing code" for this condition in the outline.

                // Exclude the current product from the recommendations list
                // If currentProductId is null/undefined or doesn't match any product, no product will be filtered out.
                const filteredRecommendations = allProducts.filter(p => p.id !== currentProductId);
                
                // Return a limited number of recommendations, similar to the original logic
                return filteredRecommendations.slice(0, 5);
            } catch (error) {
                console.error("Error fetching AI recommendations:", error);
                // Return an empty array in case of an error to prevent the component from breaking
                return [];
            }
        },
        initialData: [],
    });

    const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
        queryKey: ['wishlistItems'],
        queryFn: () => base44.entities.WishlistItem.list(),
        initialData: [],
    });
    
    // Check if products array is empty after loading, including potential filtering.
    // If isLoadingProducts is true and products is still empty, it might be loading or no products found.
    // If isLoadingProducts is false and products is empty, then there are no recommendations to display.
    if (!isLoadingProducts && products.length === 0) {
        return null;
    }

    // While loading, show skeletons
    if (isLoadingProducts) {
        return (
            <div className="w-full mt-16 pb-12">
                <h2 className="font-glacial font-normal text-xl text-center uppercase tracking-widest mb-8">
                    AI PREDICTS YOU MIGHT ALSO LIKE THESE PRODUCTS
                </h2>
                <Carousel opts={{ align: "start", loop: true }} className="w-full">
                    <CarouselContent className="-ml-0">
                        {[...Array(5)].map((_, index) => ( // Render 5 skeletons
                            <CarouselItem key={index} className="basis-1/2 md:basis-1/3 lg:basis-1/5 p-0">
                                <Skeleton className="h-[250px] w-full rounded-md" />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            </div>
        );
    }
    
    // After loading, if there are still no products, return null.
    // This condition is now implicitly handled by the previous block or the next block if products becomes empty.
    // Removed redundant `if (products.length === 0)` check as it's covered.

    return (
        <div className="w-full mt-16 pb-12">
            <h2 className="font-glacial font-normal text-xl text-center uppercase tracking-widest mb-8">
                AI PREDICTS YOU MIGHT ALSO LIKE THESE PRODUCTS
            </h2>
            <Carousel opts={{ align: "start", loop: true }} className="w-full">
                <CarouselContent className="-ml-0">
                    {products.map((product) => (
                        <CarouselItem key={product.id} className="basis-1/2 md:basis-1/3 lg:basis-1/5 p-0">
                            <ProductThumbnail
                                product={product}
                                wishlistItems={wishlistItems}
                                isLoadingWishlist={isLoadingWishlist}
                                hoverScale="112"
                            />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </div>
    );
}
