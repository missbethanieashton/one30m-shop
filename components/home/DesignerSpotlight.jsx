
import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function DesignerSpotlight() {
    const designerImage = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/efda4e321_Screenshot2025-10-16at91540PM.png';
    const brandName = "SOPHIA HEGG BRASIL";
    const designerName = "Sophia Hegg";
    const description = "Founded in 2014 in São Paulo, Brazil, Sophia Hegg transforms fashion into an authentic expression of art and femininity. Each piece is meticulously crafted, combining timeless elegance with a contemporary edge. The brand is renowned for its delicate embroidery, fluid silhouettes, and a sophisticated color palette that celebrates the modern woman. Sophia Hegg's collections are more than just clothing; they are a tribute to the strength and grace of femininity, designed to empower and inspire. By prioritizing ethical production and artisanal techniques, the brand creates beautiful garments and fosters a deeper connection to the art of fashion.";

    return (
        <div className="bg-black text-white py-16 md:py-24 font-glacial">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center gap-12">
                    <div className="w-full md:w-2/3 text-center md:text-left">
                        <h2 className="font-lacquer text-4xl md:text-5xl mb-8">DESIGNER SPOTLIGHT</h2>
                        <h3 className="text-3xl font-bold tracking-wider mb-2">{brandName}</h3>
                        <p className="text-xl text-gray-400 mb-6">by {designerName}</p>
                        <p className="text-base leading-relaxed text-gray-300 mb-8">
                            {description}
                        </p>
                        <Link
                            to={createPageUrl('Shop')}
                            className="inline-block bg-transparent border border-white text-white font-bold py-3 px-8 text-lg transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] rounded-none"
                        >
                            SHOP COLLECTION
                        </Link>
                    </div>
                    <div className="w-full md:w-1/3 md:pl-8 group">
                        <div className="overflow-hidden">
                            <img src={designerImage} alt="Designer Sophia Hegg with a model" className="w-full h-auto object-cover transition-all duration-700 ease-in-out group-hover:scale-110 group-hover:filter group-hover:brightness-75" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
