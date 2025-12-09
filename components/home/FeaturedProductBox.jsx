
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Loader2 } from 'lucide-react';

const FeaturedProductLoader = () => (
    <div className="absolute bottom-8 right-8 w-full max-w-lg bg-black/70 backdrop-blur-sm p-6 flex items-center gap-6">
        <Skeleton className="w-24 h-32" />
        <div className="flex-grow space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="w-12 h-12" />
        </div>
    </div>
);

export default function FeaturedProductBox({ pageIdentifier = "HOME" }) {
    const queryClient = useQueryClient();
    const [isAdding, setIsAdding] = useState(false);

    const { data: featuredProductData, isLoading: isLoadingFeatured } = useQuery({
        queryKey: ['heroFeaturedProduct', pageIdentifier],
        queryFn: async () => {
            const results = await base44.entities.HeroFeaturedProduct.filter({ pageIdentifier });
            return results[0] || null;
        },
    });

    const { data: product, isLoading: isLoadingProduct } = useQuery({
        queryKey: ['product', featuredProductData?.productId],
        queryFn: () => base44.entities.Product.get(featuredProductData.productId),
        enabled: !!featuredProductData,
    });
    
    const addToCartMutation = useMutation({
        mutationFn: (cartItem) => base44.entities.CartItem.create(cartItem),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cartItems'] });
            setTimeout(() => setIsAdding(false), 1000); // End animation after a delay
        },
        onError: () => {
            setIsAdding(false);
            alert('Failed to add item to cart.');
        }
    });

    const handleAddToCart = () => {
        if (!product || isAdding) return;

        const size = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'default';
        setIsAdding(true);
        
        addToCartMutation.mutate({
            productId: product.id,
            size: size,
            quantity: 1,
            productSnapshot: {
                name: product.name,
                price: product.price,
                image: product.thumbnailUrl,
            }
        });
    };

    if (isLoadingFeatured) {
        return <FeaturedProductLoader />;
    }

    if (!featuredProductData) {
        return null;
    }

    const { label, title, brand, price, imageUrl } = featuredProductData;

    return (
        <div className="absolute bottom-8 right-8 w-full max-w-lg bg-black/70 backdrop-blur-sm p-6 flex items-center gap-6 z-20 font-glacial">
            <img src={imageUrl} alt={title} className="w-24 h-32 object-cover flex-shrink-0" />
            
            <div className="flex-grow text-white">
                <p className="text-xs uppercase tracking-widest text-gray-400">{label}</p>
                <h3 className="text-lg font-light">{title}</h3>
                <p className="text-xs uppercase tracking-widest text-gray-400">{brand}</p>
            </div>

            <div className="flex items-center gap-6 flex-shrink-0">
                <p className="text-3xl font-semibold text-white">€{price.toFixed(0)}</p>
                <button
                    onClick={handleAddToCart}
                    disabled={isAdding || isLoadingProduct}
                    className="w-12 h-12 bg-white flex items-center justify-center text-black hover:bg-gray-200 transition-colors"
                >
                    {isAdding ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                        <Plus className="w-6 h-6" />
                    )}
                </button>
            </div>
        </div>
    );
}
