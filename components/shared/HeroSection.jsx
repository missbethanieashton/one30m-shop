import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import GalaxyBackground from './GalaxyBackground';
import { Skeleton } from '@/components/ui/skeleton';
import FeaturedProductBox from '@/components/home/FeaturedProductBox';

const HeroLoader = () => (
    <div className="relative w-full overflow-hidden flex items-center justify-center min-h-[85vh]">
        <div className="container mx-auto px-4 flex items-center gap-8 relative z-10">
            <div className="w-[30%] p-5">
                <Skeleton className="w-full aspect-square" />
            </div>
            <div className="w-[70%] space-y-6">
                <Skeleton className="h-16 w-3/4" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-12 w-48" />
            </div>
        </div>
    </div>
);

export default function HeroSection({ pageIdentifier }) {
    const { data: heroSettings, isLoading } = useQuery({
        queryKey: ['heroSettings', pageIdentifier],
        queryFn: async () => {
            const results = await base44.entities.HeroSetting.filter({ pageIdentifier });
            return results[0] || null; // Return the first match or null
        },
    });

    if (isLoading) {
        return <HeroLoader />;
    }

    if (!heroSettings) {
        return null; // Or render a default hero
    }

    const { mediaUrl, mediaType, heading, subheading, ctaText, ctaLink } = heroSettings;

    return (
        <div className="relative w-full overflow-hidden min-h-[85vh] flex items-center">
            <GalaxyBackground />
            <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-8 relative z-10">
                <div className="w-full md:w-[30%] p-5">
                    {mediaUrl && (
                        mediaType === 'video' ? (
                            <video src={mediaUrl} autoPlay loop muted playsInline className="w-full h-auto object-contain max-h-[60vh]" />
                        ) : (
                            <img src={mediaUrl} alt={heading || 'Hero Image'} className="w-full h-auto object-contain max-h-[60vh]" />
                        )
                    )}
                </div>
                <div className="w-full md:w-[70%] text-center md:text-left">
                    <h1 className="font-lacquer text-5xl md:text-7xl text-white mb-4">{heading}</h1>
                    <p className="font-glacial text-lg md:text-xl text-gray-300 mb-8 max-w-xl mx-auto md:mx-0">{subheading}</p>
                    {ctaText && ctaLink && (
                        <Link
                            to={ctaLink}
                            className="inline-block bg-transparent border border-white text-white font-bold py-3 px-8 text-lg transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)]"
                            style={{ borderRadius: '0px' }}
                        >
                            {ctaText}
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}