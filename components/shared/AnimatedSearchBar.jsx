import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';

export default function AnimatedSearchBar() {
    const placeholder = 'what are you looking for?';
    const [currentPlaceholder, setCurrentPlaceholder] = useState('');
    const [searchValue, setSearchValue] = useState('');
    const navigate = useNavigate();
    const inputRef = useRef(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }

        let i = 0;
        const typingInterval = setInterval(() => {
            if (i < placeholder.length) {
                setCurrentPlaceholder(prev => prev + placeholder.charAt(i));
                i++;
            } else {
                clearInterval(typingInterval);
            }
        }, 50);

        return () => clearInterval(typingInterval);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchValue.trim()) {
            navigate(createPageUrl('Shop', { q: searchValue.trim() }));
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
        >
            <form onSubmit={handleSearch}>
                <input
                    ref={inputRef}
                    type="text"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder={currentPlaceholder}
                    className="w-full bg-transparent border-b border-gray-600 text-white placeholder-gray-500 py-3 text-2xl focus:outline-none focus:border-white transition-colors"
                />
            </form>
        </motion.div>
    );
}