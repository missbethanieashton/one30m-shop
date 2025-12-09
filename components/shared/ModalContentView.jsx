import React from 'react';

export default function ModalContentView({ title, content, imageUrl }) {
    const isSupportModal = title === 'Contact Support';

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 h-full">
            <div className="p-8 md:p-12 flex flex-col justify-center">
                <h2 className="font-lacquer text-4xl mb-6">{title}</h2>
                <div className="font-glacial text-gray-300 space-y-4 whitespace-pre-line">
                    {content}
                </div>
            </div>
            <div className={`h-full w-full hidden md:block ${isSupportModal ? 'p-8 bg-black' : ''}`}>
                {imageUrl && (
                    <img 
                        src={imageUrl} 
                        alt={title} 
                        className={`w-full h-full ${isSupportModal ? 'object-contain' : 'object-cover'}`}
                    />
                )}
            </div>
        </div>
    );
}