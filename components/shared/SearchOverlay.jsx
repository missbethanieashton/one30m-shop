
import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import AnimatedSearchBar from './AnimatedSearchBar';

export default function SearchOverlay({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center font-glacial"
        >
            <button onClick={onClose} className="absolute top-6 right-6 text-white hover:opacity-75 transition-opacity">
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/6df069398_IconographyIcons.png" alt="Close" className="w-8 h-8 filter invert" />
            </button>
            <div className="w-full max-w-2xl px-4">
                <AnimatedSearchBar onSearch={() => {}} onSelect={onClose} />
            </div>
        </motion.div>
    );
}
