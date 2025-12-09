import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PolaroidCard = ({ item }) => (
    <div className="p-2 md:p-4">
        <div className="bg-white p-4 pb-16 shadow-xl relative group transform -rotate-2 hover:rotate-2 transition-transform duration-300 ease-in-out">
            <img src={item.imageUrl} alt={item.personHandle} className="w-full aspect-[3/4] object-cover" />
            <div className="absolute bottom-4 left-4 text-gray-800">
                <p className="font-lacquer text-lg">{item.personHandle}</p>
                <p className="font-glacial text-xs uppercase tracking-wider mt-1">Photo by {item.photographerHandle}</p>
            </div>
        </div>
    </div>
);

export default function InspirationCarousel() {
    const { data: inspirations, isLoading } = useQuery({
        queryKey: ['inspirations'],
        queryFn: () => base44.entities.Inspiration.list('displayOrder'),
        initialData: [],
    });

    const backgroundImageUrl = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/17a7f5345_Screenshot2025-09-16at72633PM.png';

    if (isLoading) {
        return (
            <div className="py-16">
                <div className="container mx-auto px-4">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <Skeleton className="h-[500px] w-full" />
                        <Skeleton className="h-[500px] w-full" />
                        <Skeleton className="h-[500px] w-full" />
                     </div>
                </div>
            </div>
        );
    }
    
    if (inspirations.length === 0) {
        return null;
    }

    return (
        <div className="relative overflow-hidden py-16 w-full" style={{ backgroundImage: `url(${backgroundImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <h2 
                className="font-lacquer text-9xl text-white absolute -top-8 -left-12 transform -rotate-[5deg] z-10 pointer-events-none"
                style={{ textShadow: '0px 0px 15px rgba(0,0,0,0.8)' }}
            >
                Inspired By
            </h2>
            <div className="container mx-auto">
                <Carousel
                    opts={{
                        align: "start",
                        loop: true,
                    }}
                    className="w-full"
                >
                    <CarouselContent className="-ml-2 md:-ml-4">
                        {inspirations.map((item) => (
                            <CarouselItem key={item.id} className="pl-2 md:pl-4 basis-full md:basis-1/2 lg:basis-1/3">
                                <PolaroidCard item={item} />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="ml-12 bg-black hover:bg-gray-800 text-white rounded-full border-0 h-12 w-12">
                        <ChevronLeft className="h-8 w-8" />
                    </CarouselPrevious>
                    <CarouselNext className="mr-12 bg-black hover:bg-gray-800 text-white rounded-full border-0 h-12 w-12">
                        <ChevronRight className="h-8 w-8" />
                    </CarouselNext>
                </Carousel>
            </div>
        </div>
    );
}