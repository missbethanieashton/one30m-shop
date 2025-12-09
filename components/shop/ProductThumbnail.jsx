import React, { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { Loader2 } from 'lucide-react';

export default function ProductThumbnail({ product, wishlistItems, isLoadingWishlist, hoverScale = '125' }) {
    const queryClient = useQueryClient();
    const [addingSize, setAddingSize] = useState(null);

    const existingWishlistItem = useMemo(() => {
        return product ? wishlistItems.find(item => item.productId === product.id) : null;
    }, [wishlistItems, product]);

    const addToWishlistMutation = useMutation({
        mutationFn: (productData) => base44.entities.WishlistItem.create({
            productId: productData.id,
            productSnapshot: { name: productData.name, brand: productData.brand, price: productData.price, thumbnailUrl: productData.thumbnailUrl, category: productData.category, sizes: productData.sizes }
        }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlistItems'] }),
    });

    const removeFromWishlistMutation = useMutation({
        mutationFn: (wishlistItemId) => base44.entities.WishlistItem.delete(wishlistItemId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlistItems'] }),
    });

    const handleWishlistToggle = () => {
        if (!product) return;
        if (existingWishlistItem) {
            removeFromWishlistMutation.mutate(existingWishlistItem.id);
        } else {
            addToWishlistMutation.mutate(product);
        }
    };
    
    const isWishlistMutationLoading = addToWishlistMutation.isLoading || removeFromWishlistMutation.isLoading;

    const addToCartMutation = useMutation({
        mutationFn: (cartItem) => base44.entities.CartItem.create(cartItem),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cartItems'] });
            setAddingSize('✓');
            setTimeout(() => {
                setAddingSize(null);
            }, 1500);
        },
        onError: () => {
            setAddingSize(null);
        }
    });

    const handleAddToCart = (size) => {
        if (addingSize) return;
        setAddingSize(size);
        addToCartMutation.mutate({
            productId: product.id,
            size: size,
            quantity: 1,
            productSnapshot: {
                name: product.name,
                price: product.price,
                image: product.thumbnailUrl
            }
        });
    };

    const availableSizes = product.sizes || [];
    const availableColors = product.colorVariants || [];
    const scaleClass = `group-hover:scale-${hoverScale}`;

    return (
        <div className="relative group bg-[#19072c] thumbnail aspect-[3/4] group-hover:z-30 overflow-hidden">
             <button
                onClick={handleWishlistToggle}
                disabled={isWishlistMutationLoading || isLoadingWishlist}
                className="absolute top-3 right-3 z-20 transition-opacity duration-300"
                aria-label="Toggle Wishlist"
            >
                {isWishlistMutationLoading ? 
                    <Loader2 className="w-8 h-8 animate-spin text-white" /> :
                    <img 
                        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/b5a3d2fc9_LaCollectionPremierCurser4.png" 
                        alt="Wishlist" 
                        className={`w-8 h-8 transition-opacity ${existingWishlistItem ? 'opacity-100' : 'opacity-50 hover:opacity-75'}`} 
                    />
                }
            </button>
            <Link to={createPageUrl('ProductDetail', { id: product.id })}>
                <div className="absolute top-4 left-0 bg-black py-1 px-3 z-10">
                    <p className="text-white text-xs font-bold uppercase tracking-widest">{product.brand}</p>
                </div>
                <div className={`transition-transform duration-500 ease-in-out ${scaleClass} w-full h-full`}>
                    {product.thumbnailType === 'video' ? (
                        <video className="w-full h-full object-cover" autoPlay loop muted playsInline src={product.thumbnailUrl} />
                    ) : (
                        <img src={product.thumbnailUrl} alt={product.name} className="w-full h-full object-cover" />
                    )}
                </div>
            </Link>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="flex justify-between items-end mb-2">
                    <div className="text-white">
                        <h3 className="font-bold">{product.name}</h3>
                        <p className="text-sm">€{product.price.toFixed(2)}</p>
                    </div>
                </div>
                {availableSizes.length > 0 && (
                    <div className="mt-2 flex items-center justify-center space-x-2">
                        {availableSizes.slice(0, 4).map(size => (
                            <button
                                key={size}
                                onClick={() => handleAddToCart(size)}
                                disabled={!!addingSize}
                                className={`w-10 h-10 flex items-center justify-center font-bold text-sm transition-all duration-200 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-700 disabled:cursor-not-allowed uppercase font-glacial rounded-none`}
                            >
                                {addingSize === size ? <Loader2 className="w-4 h-4 animate-spin" /> : (addingSize === '✓' ? '✓' : size)}
                            </button>
                        ))}
                        {availableSizes.length > 4 && (
                            <div className="w-10 h-10 flex items-center justify-center font-bold text-sm bg-black/80 text-white">
                                +{availableSizes.length - 4}
                            </div>
                        )}
                    </div>
                )}
                 {availableColors.length > 0 && availableSizes.length === 0 && (
                    <div className="mt-2 flex items-center justify-center space-x-2">
                       {availableColors.slice(0,4).map(color => (
                         <div key={color.name} className="w-8 h-8 rounded-full border-2 border-white/50" style={{backgroundColor: color.hex}} title={color.name}></div>
                       ))}
                    </div>
                )}
                {/* Always show Add to Cart button if there are no sizes */}
                {availableSizes.length === 0 && (
                     <button
                        onClick={() => handleAddToCart('One Size')}
                        disabled={!!addingSize}
                        className={`w-full h-10 mt-2 flex items-center justify-center font-bold text-sm transition-all duration-200 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-700 disabled:cursor-not-allowed uppercase font-glacial rounded-none`}
                    >
                        {addingSize ? <Loader2 className="w-4 h-4 animate-spin" /> : (addingSize === '✓' ? '✓ ADDED' : 'ADD TO CART')}
                    </button>
                )}
            </div>
        </div>
    );
}