
import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import SoundCloudPlayer from './SoundCloudPlayer';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Instagram, Facebook, Linkedin } from 'lucide-react';

const exploreLinks = [
    { name: 'EXPLORE ALL', href: createPageUrl('ShopAll') },
    { name: 'DESIGNERS', href: createPageUrl('DesignerDirectory') },
    { name: 'WOMAN', href: createPageUrl('CategoryPage', { category: 'WOMAN' }), categoryKey: 'WOMAN' },
    { name: 'MAN', href: createPageUrl('CategoryPage', { category: 'MAN' }), categoryKey: 'MAN' },
    { name: 'CHILD', href: createPageUrl('CategoryPage', { category: 'CHILD' }), categoryKey: 'CHILD' },
    { name: 'SKIN', href: createPageUrl('CategoryPage', { category: 'SKIN' }), categoryKey: 'SKIN' },
    { name: 'TRAVEL', href: createPageUrl('CategoryPage', { category: 'TRAVEL' }), categoryKey: 'TRAVEL' },
];

const subCategories = {
    WOMAN: ["DRESSES", "SKIRTS", "BLOUSE", "ATHLEISURE", "SHOES", "JEWELRY"],
    MAN: ["SHIRTS", "BLAZERS", "TROUSERS", "ATHLEISURE", "FOOTWEAR", "ACCESSORIES", "JEWELRY"],
    CHILD: ["DRESSES", "SKIRTS", "TROUSERS", "BLOUSES", "OUTERWEAR", "ATHLEISURE", "FOOTWEAR"],
    SKIN: ["BEAUTY", "SKINCARE", "FRAGRANCE"],
    TRAVEL: ["PARIS", "SOUTH OF FRANCE", "MONACO", "WELLNESS"],
};

const seriesLinks = [ // Retaining this as it's not explicitly removed in the outline, only the display of it.
    { name: 'Inside the Atelier', href: '#' },
    { name: 'Pearls Of Paris', href: '#' },
    { name: 'Backstage Tango', href: '#' },
];

const FeatureCarousel = () => {
    const { data: features, isLoading } = useQuery({
        queryKey: ['menuFeatures'],
        queryFn: () => base44.entities.MenuFeature.list('displayOrder'),
        initialData: []
    });
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (!isLoading && features.length > 1) {
            const timer = setInterval(() => {
                setCurrentIndex(prev => (prev + 1) % features.length);
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [features, isLoading]);

    if (isLoading || features.length === 0) {
        return <div className="w-full h-full bg-gray-900/50" />;
    }

    const currentFeature = features[currentIndex];

    return (
        <div className="relative w-full h-full flex flex-col text-white">
            <AnimatePresence mode="wait">
                <Link to={currentFeature.link} key={currentIndex} className="w-full h-full">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                        className="flex-grow flex gap-6 h-full items-center"
                    >
                        <div className="w-1/2 h-full">
                             <img src={currentFeature.imageUrl} alt={currentFeature.title} className="w-full h-full object-contain" />
                        </div>
                        <div className="w-1/2 flex flex-col justify-center">
                            <h3 className="font-bold text-lg mb-2">{currentFeature.title}</h3>
                            <p className="text-sm text-gray-300 mb-4 flex-grow">{currentFeature.description}</p>
                        </div>
                    </motion.div>
                </Link>
            </AnimatePresence>
            <div className="flex justify-start items-center gap-2 pt-4">
                {features.map((_, index) => (
                    <button key={index} onClick={() => setCurrentIndex(index)} className={`h-1 w-8 transition-colors ${currentIndex === index ? 'bg-white' : 'bg-gray-600'}`} />
                ))}
            </div>
        </div>
    );
};

export default function MobileMenu({ isOpen, onClose, isMusicPlaying, onMusicToggle, isJiggling }) {
    const [activeCategory, setActiveCategory] = useState(null);
    
    const handleClose = () => {
        onClose();
        setActiveCategory(null);
    };

    useEffect(() => {
        if (!isOpen) {
            setActiveCategory(null);
        }
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: "-100%" }}
                    animate={{ opacity: 1, y: "0%" }}
                    exit={{ opacity: 0, y: "-100%" }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    className="fixed top-0 left-0 right-0 h-[50vh] bg-[#0c0317]/90 backdrop-blur-lg z-50 p-6 flex items-center font-glacial"
                    onClick={(e) => e.target === e.currentTarget && handleClose()}
                    onMouseLeave={() => setActiveCategory(null)}
                >
                    <SoundCloudPlayer isPlaying={isMusicPlaying} />
                    <button onClick={handleClose} className="absolute top-6 right-6 text-white z-10 hover:opacity-75 transition-opacity">
                       <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/6df069398_IconographyIcons.png" alt="Close" className="w-8 h-8 filter invert" />
                    </button>

                    <div className="w-full max-w-7xl mx-auto grid grid-cols-12 gap-x-8 h-full">
                        {/* Column 1 & 2: Explore */}
                        <div className="col-span-2">
                            <h3 className="font-lacquer text-lg mb-4">EXPLORE</h3>
                            <ul className="space-y-2">
                                {exploreLinks.map(link => (
                                    <li key={link.name} onMouseEnter={() => setActiveCategory(link.categoryKey)}>
                                        <Link to={link.href} onClick={handleClose} className="text-sm text-gray-300 hover:text-white">{link.name}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3 & 4: Sub-categories (replaces original Series column) */}
                        <div className="col-span-2">
                             <AnimatePresence mode="wait">
                                {activeCategory && subCategories[activeCategory] && (
                                    <motion.div
                                        key={activeCategory}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <h3 className="font-lacquer text-lg mb-4 uppercase">{activeCategory}</h3>
                                        <ul className="space-y-2">
                                            {subCategories[activeCategory].map(sub => (
                                                <li key={sub}>
                                                    <Link 
                                                        to={createPageUrl('CategoryPage', { category: activeCategory, subcategory: sub })} 
                                                        onClick={handleClose} 
                                                        className="text-sm text-gray-300 hover:text-white capitalize"
                                                    >
                                                        {sub.toLowerCase()}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        
                        {/* Column 5-9: Feature Carousel */}
                        <div className="col-span-5 h-full">
                            <FeatureCarousel />
                        </div>

                        {/* Column 10-12: Listen & Socials */}
                        <div className="col-span-3 flex flex-col">
                           <div className="flex items-center gap-2">
                             <h3 className="font-lacquer text-lg">LISTEN</h3>
                             <button onClick={onMusicToggle}>
                                 <motion.img
                                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/28ac95019_11.png"
                                    alt="Sound"
                                    className={`w-6 h-6 object-contain ${isJiggling ? 'jiggle' : ''}`}
                                  />
                             </button>
                           </div>
                           <div className="flex-grow pt-4">
                                <div className="p-4 bg-black/20 rounded-md">
                                    <p className="font-semibold text-sm">Audio Player</p>
                                    <p className="text-xs text-gray-400">{isMusicPlaying ? 'Playing in background' : 'Paused'}</p>
                                    <a href="https://soundcloud.com/bethanie-ashton/sets/one30m-shop" target="_blank" rel="noopener noreferrer" className="text-xs text-gray-400 hover:text-white mt-2 inline-block">View on SoundCloud →</a>
                                </div>
                           </div>
                           <div className="flex items-center justify-end space-x-4">
                               <a href="https://instagram.com/one30m" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white"><Instagram size={20}/></a>
                               <a href="https://facebook.com/one30million" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white"><Facebook size={20}/></a>
                               <a href="https://linkedin.com/company/one30m" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white"><Linkedin size={20}/></a>
                           </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
