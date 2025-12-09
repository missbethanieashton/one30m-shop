import React from 'react';
import AffiliateRegistrationForm from '@/components/forms/AffiliateRegistrationForm';

export default function AffiliateRegistrationView() {
    return (
        <div className="flex flex-col md:flex-row h-full w-full font-glacial">
            <div className="w-full md:w-2/5 bg-black/50 p-8 flex flex-col justify-center text-white">
                <h2 className="font-lacquer text-4xl mb-4">AFFILIATE COMMUNITY</h2>
                <p className="text-gray-300 mb-8 leading-relaxed">
                    You have an audience of engaged fashion consumers who you believe would be interested in our gallery of designer products. Let's get you registered and so you can start earning up to 5% commission for your sales leads.
                </p>
            </div>
            <div className="w-full md:w-3/5 overflow-y-auto">
                <AffiliateRegistrationForm />
            </div>
        </div>
    );
}