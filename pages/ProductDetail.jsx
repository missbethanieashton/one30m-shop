
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from 'react-router-dom';
import AIRecommendationsCarousel from '@/components/product/AIRecommendationsCarousel';

const StarIcon = ({ filled }) => (
    <img 
        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/c441e6ff9_wishlist.png"
        alt="star"
        className={`w-5 h-5 ${filled ? 'opacity-100' : 'opacity-40'}`}
    />
);

const CircularityScoreDisplay = ({ score }) => (
    <div className="flex items-center gap-1">
        {[1, 2, 3].map(s => <StarIcon key={s} filled={s <= score} />)}
    </div>
);

const ProductDetailLoader = () => (
    <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
            <div>
                <Skeleton className="w-full aspect-square" />
                <div className="grid grid-cols-4 gap-2 mt-2">
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="w-full aspect-square" />
                </div>
            </div>
            <div className="space-y-6">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        </div>
    </div>
);

export default function ProductDetail() {
    const queryClient = useQueryClient();
    const [productId, setProductId] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);

    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setProductId(params.get('id'));
    }, []);

    const { data: product, isLoading } = useQuery({
        queryKey: ['product', productId],
        queryFn: () => base44.entities.Product.get(productId),
        enabled: !!productId,
        onSuccess: (data) => {
            if (data) {
                if (data.images && data.images.length > 0) {
                    setSelectedImage(data.images[0]);
                }
                if (Array.isArray(data.sizes) && data.sizes.length > 0) {
                    setSelectedSize(data.sizes[0]);
                }
                if (Array.isArray(data.colorVariants) && data.colorVariants.length > 0) {
                    setSelectedColor(data.colorVariants[0]);
                }
            }
        }
    });

    const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
        queryKey: ['wishlistItems'],
        queryFn: () => base44.entities.WishlistItem.list(),
        initialData: [],
    });

    const existingWishlistItem = useMemo(() => {
        return product ? wishlistItems.find(item => item.productId === product.id) : null;
    }, [wishlistItems, product]);

    const addToWishlistMutation = useMutation({
        mutationFn: (productData) => base44.entities.WishlistItem.create({
            productId: productData.id,
            productSnapshot: {
                name: productData.name,
                brand: productData.brand,
                price: productData.price,
                thumbnailUrl: productData.thumbnailUrl,
                category: productData.category,
                sizes: productData.sizes,
            }
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wishlistItems'] });
        },
    });

    const removeFromWishlistMutation = useMutation({
        mutationFn: (wishlistItemId) => base44.entities.WishlistItem.delete(wishlistItemId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wishlistItems'] });
        },
    });

    const handleWishlistToggle = () => {
        if (!product) return; // Ensure product data is loaded
        if (existingWishlistItem) {
            removeFromWishlistMutation.mutate(existingWishlistItem.id);
        } else {
            addToWishlistMutation.mutate(product);
        }
    };

    const addToCartMutation = useMutation({
        mutationFn: (cartItem) => base44.entities.CartItem.create(cartItem),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cartItems'] });
            alert('ADDED TO BAG!');
        },
        onError: (error) => {
            alert(`Error: ${error.message}`);
        }
    });

    const handleAddToCart = () => {
        if (!selectedSize) {
            alert('PLEASE SELECT A SIZE.');
            return;
        }
        addToCartMutation.mutate({
            productId: product.id,
            size: selectedSize,
            quantity: 1,
            productSnapshot: {
                name: product.name,
                price: product.price,
                image: product.thumbnailUrl,
            },
            color: selectedColor ? selectedColor.name : undefined,
        });
    };

    if (isLoading || !product) {
        return <ProductDetailLoader />;
    }

    const { name, brand, price, images, sizes, description, brandOrigin, colorVariants, fabricComposition, materialsSourcing, circularityScore, sizingNotes, brandBioLink } = product;
    const isWishlistMutationLoading = addToWishlistMutation.isLoading || removeFromWishlistMutation.isLoading;

    const monthsOfSchool = Math.floor((price * 0.05) / 4.55);

    return (
        <div className="font-glacial uppercase">
            <div className="container mx-auto px-4 py-8 md:py-12 text-white">
                <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
                    {/* Image Gallery */}
                    <div className="flex flex-col-reverse md:flex-row gap-3">
                        <div className="flex md:flex-col gap-2 justify-center">
                            {images.map((img, index) => (
                                <button 
                                    key={index} 
                                    className={`w-16 h-16 md:w-20 md:h-20 thumbnail overflow-hidden ${selectedImage === img ? 'border-2 border-white' : 'border-2 border-transparent'}`}
                                    onClick={() => setSelectedImage(img)}
                                >
                                    <img src={img} alt={`${name} thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                        <div className="flex-1 aspect-[4/5] bg-gray-800 thumbnail">
                            <img src={selectedImage} alt={name} className="w-full h-full object-cover" />
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                 <h2 className="text-lg font-semibold tracking-wider text-gray-400">{brand}</h2>
                                 {brandOrigin && <div className="bg-black text-white text-xs px-2 py-1">ORIGIN: {brandOrigin}</div>}
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{name}</h1>
                        </div>
                        <p className="text-3xl font-light">€{price.toFixed(2)}</p>
                        
                        {description && (
                            <p className="text-sm normal-case text-gray-300 max-w-prose">{description}</p>
                        )}
                        
                        {Array.isArray(sizes) && sizes.length > 0 && (
                          <div className="space-y-3 pt-2">
                              <h3 className="text-base font-medium tracking-wider">SIZE</h3>
                              <RadioGroup value={selectedSize} onValueChange={setSelectedSize} className="flex gap-2 flex-wrap">
                                  {sizes.map((size) => (
                                      <div key={size}>
                                        <RadioGroupItem value={size} id={`size-${size}`} className="sr-only" />
                                         <Label 
                                          htmlFor={`size-${size}`} 
                                          className={`flex items-center justify-center w-12 h-12 border cursor-pointer transition-colors duration-200 text-base
                                            ${selectedSize === size 
                                              ? 'bg-white text-black border-white' 
                                              : 'bg-transparent text-white border-gray-600 hover:border-white'}`
                                          }
                                        >
                                          {size}
                                        </Label>
                                      </div>
                                  ))}
                              </RadioGroup>
                          </div>
                        )}

                        {Array.isArray(colorVariants) && colorVariants.length > 0 && (
                            <div className="space-y-3 pt-2">
                                <h3 className="text-base font-medium tracking-wider">COLOR: {selectedColor?.name}</h3>
                                <div className="flex gap-3">
                                    {colorVariants.map((variant) => (
                                         <button 
                                            key={variant.name}
                                            onClick={() => setSelectedColor(variant)}
                                            className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor?.name === variant.name ? 'border-white scale-110' : 'border-transparent'}`}
                                            style={{ backgroundColor: variant.hex }}
                                            aria-label={`Select color ${variant.name}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2 pt-2">
                            <Button 
                                size="lg" 
                                className="w-full h-12 bg-white text-black text-base font-bold hover:bg-gray-200"
                                onClick={handleAddToCart}
                                disabled={addToCartMutation.isLoading}
                            >
                                {addToCartMutation.isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'ADD TO BAG'}
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-12 w-12 hover:bg-transparent"
                                onClick={handleWishlistToggle}
                                disabled={isWishlistMutationLoading || isLoadingWishlist}
                            >
                               {isWishlistMutationLoading ? 
                                    <Loader2 className="w-7 h-7 animate-spin" /> :
                                    <img 
                                        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/9a430e619_LaCollectionPremierCurser4.png" 
                                        alt="Wishlist" 
                                        className={`w-7 h-7 transition-opacity ${existingWishlistItem ? 'opacity-100' : 'opacity-50'}`}
                                    />
                                }
                            </Button>
                        </div>
                        
                        {monthsOfSchool > 0 && (
                            <p className="text-center text-xs text-gray-300 pt-3 tracking-wider">
                                {monthsOfSchool} {monthsOfSchool === 1 ? 'MONTH' : 'MONTHS'} OF SCHOOL PROVIDED
                            </p>
                        )}

                        <Accordion type="single" collapsible className="w-full pt-4" defaultValue="item-2">
                             {fabricComposition && <AccordionItem value="item-2" className="border-gray-700">
                                <AccordionTrigger className="text-sm">FABRIC COMPOSITION</AccordionTrigger>
                                <AccordionContent className="text-xs normal-case text-gray-300">
                                    {fabricComposition}
                                </AccordionContent>
                            </AccordionItem>}

                            {materialsSourcing && <AccordionItem value="item-3" className="border-gray-700">
                                <AccordionTrigger className="text-sm">MATERIALS SOURCING</AccordionTrigger>
                                <AccordionContent className="text-xs normal-case text-gray-300">
                                    {materialsSourcing}
                                </AccordionContent>
                            </AccordionItem>}

                            <AccordionItem value="item-4" className="border-gray-700">
                                <AccordionTrigger className="text-sm">CIRCULARITY</AccordionTrigger>
                                <AccordionContent className="text-xs normal-case text-gray-300 space-y-2">
                                    <p>THIS ITEM HAS A CIRCULARITY SCORE OF {circularityScore} OUT OF 3.</p>
                                    <CircularityScoreDisplay score={circularityScore} />
                                </AccordionContent>
                            </AccordionItem>

                            {sizingNotes && <AccordionItem value="item-5" className="border-gray-700">
                                <AccordionTrigger className="text-sm">SIZING</AccordionTrigger>
                                <AccordionContent className="text-xs normal-case text-gray-300 whitespace-pre-wrap">
                                    {sizingNotes}
                                </AccordionContent>
                            </AccordionItem>}

                            {product.brand && <AccordionItem value="item-6" className="border-gray-700">
                                <AccordionTrigger className="text-sm">BRAND</AccordionTrigger>
                                <AccordionContent className="text-xs normal-case text-gray-300 space-y-3">
                                   <p>This designer is redefining modern luxury with a commitment to ethical practices and innovative design. Their collections are a testament to timeless elegance and contemporary artistry.</p>
                                   {brandBioLink && <Link to={brandBioLink} className="text-white underline hover:text-gray-300 uppercase !text-xs">DISCOVER THE DESIGNER</Link>}
                                </AccordionContent>
                            </AccordionItem>}
                        </Accordion>
                    </div>
                </div>
            </div>
            <AIRecommendationsCarousel currentProductId={product.id} />
        </div>
    );
}
