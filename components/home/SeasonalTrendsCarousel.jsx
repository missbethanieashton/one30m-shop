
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

const Marquee = () => {
    const text = 'SEASONAL TRENDS · SS26 FORECASTS FROM PFW ·';
    return (
        <div className="relative flex items-center overflow-x-hidden font-glacial text-2xl text-white tracking-widest uppercase my-8 h-16">
            <style>{`
                @keyframes marquee {
                    from { transform: translateX(0); }
                    to { transform: translateX(-100%); }
                }

                .animate-marquee {
                    animation: marquee 30s linear infinite;
                }

                @keyframes marquee2 {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }

                .animate-marquee2 {
                    animation: marquee2 30s linear infinite;
                }
            `}</style>
            <div className="flex absolute whitespace-nowrap animate-marquee">
                <span className="mx-4">{text}</span>
                <span className="mx-4">{text}</span>
                <span className="mx-4">{text}</span>
                <span className="mx-4">{text}</span>
            </div>
            <div className="flex absolute whitespace-nowrap animate-marquee2">
                 <span className="mx-4">{text}</span>
                 <span className="mx-4">{text}</span>
                 <span className="mx-4">{text}</span>
                 <span className="mx-4">{text}</span>
            </div>
        </div>
    );
};


export default function SeasonalTrendsCarousel() {
    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['products', 'seasonal'],
        queryFn: () => base44.entities.Product.filter({ isSeasonalTrend: true }),
        initialData: [],
    });

    const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
        queryKey: ['wishlistItems'],
        queryFn: () => base44.entities.WishlistItem.list(),
        initialData: [],
    });

    const isLoading = isLoadingProducts || isLoadingWishlist;

    if (isLoading && products.length === 0) {
        return (
            <div className="w-full bg-black py-12">
                <Skeleton className="h-8 w-64 mx-auto mb-8" />
                <div className="grid grid-cols-2 md:grid-cols-5 gap-0">
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                    <Skeleton className="w-full aspect-[3/4]" />
                </div>
            </div>
        )
    }

    if (products.length === 0) {
        return null;
    }

    return (
        <div className="w-full bg-black py-12">
            <div className="w-full">
                <Marquee />
                <Carousel opts={{ align: "start" }}>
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
        </div>
    );
}
