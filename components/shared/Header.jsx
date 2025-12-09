
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import SearchOverlay from './SearchOverlay';
import MobileMenu from './MobileMenu';
import { AnimatePresence, motion } from 'framer-motion';

export default function Header({ allProducts, cartCount, onMusicToggle, isJiggling, isMusicPlaying }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
    }, [location]);

    const rotatingText = 'MENU · MENU · MENU · ';
    const chars = rotatingText.split('');

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Lacquer&display=swap');
                
                .rotating-text-wrapper {
                    width: 70px;
                    height: 70px;
                    animation: spin 20s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .char-span {
                    position: absolute;
                    top: 0;
                    left: 50%;
                    height: 35px; /* half of wrapper height */
                    transform-origin: 0 35px; /* 0, half of wrapper height */
                    font-family: 'Lacquer', cursive;
                    font-size: 7pt;
                    color: white;
                }

                @keyframes diagonal-pulse {
                  0%, 100% {
                    transform: scale(1);
                  }
                  50% {
                    transform: scale(1.5) translate(-4px, -4px);
                  }
                }

                .group:hover .animate-diagonal-pulse {
                  animation: diagonal-pulse 0.8s ease-in-out infinite;
                }
            `}</style>
            <header
                className="sticky top-0 z-40 transition-all duration-300 bg-[#0c0317]/70 backdrop-blur-md"
            >
                <nav className="container mx-auto px-4">
                    <div className="flex justify-between items-center h-24">
                        <Link to={createPageUrl('Shop')}>
                            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/00e2d8485_ONE30MLogoW.png" alt="ONE30M Logo" className="h-32 w-auto"/>
                        </Link>
                        <div className="flex items-center space-x-2">
                             <button onClick={() => setIsSearchOpen(true)} className="p-2 transition-transform duration-300 hover:scale-110">
                                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/9de867a05_17.png" alt="Search" className="w-6 h-6 object-contain"/>
                             </button>
                             <Link to={createPageUrl('Profile')} className="p-2 transition-transform duration-300 hover:scale-110">
                                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/3c527da02_16.png" alt="Profile" className="w-6 h-6 object-contain"/>
                             </Link>
                             <Link to={createPageUrl('Wishlist')} className="p-2 transition-transform duration-300 hover:scale-110">
                                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/8912a3cd2_LaCollectionPremierCurser4.png" alt="Wishlist" className="w-6 h-6 object-contain"/>
                             </Link>
                             <Link to={createPageUrl('Cart')} className="p-2 relative transition-transform duration-300 hover:scale-110">
                                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/e237dbdd1_bagcart.png" alt="Cart" className="w-6 h-6 object-contain"/>
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-white text-black text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                                        {cartCount}
                                    </span>
                                )}
                             </Link>
                            <button onClick={() => setIsMenuOpen(true)} className="group relative text-white hover:opacity-80 transition-opacity w-20 h-20 flex items-center justify-center">
                                <div className="absolute rotating-text-wrapper">
                                    {chars.map((char, i) => (
                                        <span
                                            key={i}
                                            className="char-span"
                                            style={{ transform: `rotate(${i * (360 / chars.length)}deg)` }}
                                        >
                                            {char}
                                        </span>
                                    ))}
                                </div>
                                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/5088e653e_12.png" alt="Menu" className="w-10 h-10 object-contain animate-diagonal-pulse"/>
                            </button>
                        </div>
                    </div>
                </nav>
            </header>
            <MobileMenu 
                isOpen={isMenuOpen} 
                onClose={() => setIsMenuOpen(false)} 
                isMusicPlaying={isMusicPlaying} 
                onMusicToggle={onMusicToggle} 
                isJiggling={isJiggling} 
            />
            <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} allProducts={allProducts} />
        </>
    );
}
