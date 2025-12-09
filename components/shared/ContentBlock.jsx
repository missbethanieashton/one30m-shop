
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';

const ContentBlockLoader = () => (
    <div className="w-full bg-[#19072c]/50 py-16 md:py-24">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
            <div className="w-full md:w-2/5">
                <Skeleton className="w-full aspect-[3/4]" />
            </div>
            <div className="w-full md:w-3/5 space-y-6 text-center md:text-left">
                <Skeleton className="h-16 w-3/4 mx-auto md:mx-0" />
                <Skeleton className="h-8 w-full max-w-lg mx-auto md:mx-0" />
                <Skeleton className="h-12 w-48 mx-auto md:mx-0" />
            </div>
        </div>
    </div>
);

export default function ContentBlock({ pageIdentifier }) {
    const { data: settings, isLoading } = useQuery({
        queryKey: ['heroSettings', pageIdentifier],
        queryFn: async () => {
            const results = await base44.entities.HeroSetting.filter({ pageIdentifier });
            return results[0] || null;
        },
    });

    if (isLoading) {
        return <ContentBlockLoader />;
    }

    if (!settings) {
        return null;
    }

    const { mediaUrl, mediaType, heading, subheading, ctaText, ctaLink } = settings;
    const isExternal = ctaLink && (ctaLink.startsWith('http') || ctaLink.startsWith('www'));

    return (
        <div className="w-full bg-[#19072c]/50 py-16 md:py-24">
            <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
                <div className="w-full md:w-2/5">
                     {mediaUrl && (
                        mediaType === 'video' ? (
                            <video src={mediaUrl} autoPlay loop muted playsInline className="w-full h-auto object-cover aspect-[3/4]" />
                        ) : (
                            <img src={mediaUrl} alt={heading || 'Promo Image'} className="w-full h-auto object-cover aspect-[3/4]" />
                        )
                    )}
                </div>
                <div className="w-full md:w-3/5 text-center md:text-left">
                    <h2 className="font-lacquer text-4xl md:text-6xl text-white mb-4">{heading}</h2>
                    <p className="font-glacial text-lg md:text-xl text-gray-300 mb-8 max-w-xl mx-auto md:mx-0">{subheading}</p>
                    {ctaText && ctaLink && (
                        isExternal ? (
                             <a
                                href={ctaLink.startsWith('www') ? `//${ctaLink}` : ctaLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block bg-transparent border border-white text-white font-bold py-3 px-8 text-lg transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)]"
                            >
                                {ctaText}
                            </a>
                        ) : (
                            <Link
                                to={ctaLink}
                                className="inline-block bg-transparent border border-white text-white font-bold py-3 px-8 text-lg transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)]"
                            >
                                {ctaText}
                            </Link>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
