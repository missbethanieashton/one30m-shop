import React from 'react';
import BrandApplicationForm from '@/components/forms/BrandApplicationForm';
import { Button } from '@/components/ui/button';

export default function BrandApplicationView() {
    return (
        <div className="flex flex-col md:flex-row h-full w-full font-glacial">
            <div className="w-full md:w-2/5 bg-black/50 p-8 flex flex-col justify-center text-white">
                <h2 className="font-lacquer text-4xl mb-4">Brand Application</h2>
                <p className="text-gray-300 mb-8 leading-relaxed">
                    Are you an emerging designer or ethical brand looking to join a global community? We invite you to apply to be featured on ONE30M.
                </p>
                <a 
                    href="https://thenewsustainable-malibu.my.canva.site/concept-showroom-paris-2025" 
                    target="_blank" 
                    rel="noopener noreferrer"
                >
                    <Button 
                        variant="outline" 
                        className="bg-transparent border-white text-white hover:bg-white hover:text-black transition-all rounded-none uppercase tracking-widest"
                    >
                        View Brand Deck
                    </Button>
                </a>
            </div>
            <div className="w-full md:w-3/5 overflow-y-auto">
                <BrandApplicationForm />
            </div>
        </div>
    );
}