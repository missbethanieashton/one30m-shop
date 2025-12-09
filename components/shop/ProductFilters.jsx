import React, { useState, useMemo, useEffect } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

const FilterSection = ({ title, children }) => (
    <AccordionItem value={title} className="border-b border-gray-700">
        <AccordionTrigger className="hover:no-underline py-3 uppercase text-sm font-semibold tracking-wider">
            {title}
        </AccordionTrigger>
        <AccordionContent className="pt-2 pb-4">
            <div className="space-y-2">
                {children}
            </div>
        </AccordionContent>
    </AccordionItem>
);

const FilterButton = ({ label, isSelected, onClick }) => (
    <button
        onClick={onClick}
        className={`text-left text-sm normal-case ${isSelected ? 'text-white font-bold' : 'text-gray-400 hover:text-white'}`}
    >
        {label}
    </button>
);

export default function ProductFilters({ allProducts, onFilterChange }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeFilters, setActiveFilters] = useState({});

    useEffect(() => {
        onFilterChange(activeFilters);
    }, [activeFilters]);

    const filterOptions = useMemo(() => {
        const subcategories = new Set();
        const brands = new Set();
        const brandOrigins = new Set();
        const sizes = new Set();
        const colors = new Map();

        allProducts.forEach(p => {
            if (p.subcategory) subcategories.add(p.subcategory);
            if (p.brand) brands.add(p.brand);
            if (p.brandOrigin) brandOrigins.add(p.brandOrigin);
            p.sizes?.forEach(s => sizes.add(s));
            p.colorVariants?.forEach(c => {
                if (!colors.has(c.name)) {
                    colors.set(c.name, c.hex);
                }
            });
        });

        return {
            subcategory: Array.from(subcategories).sort(),
            brand: Array.from(brands).sort(),
            brandOrigin: Array.from(brandOrigins).sort(),
            size: Array.from(sizes).sort(),
            color: Array.from(colors.keys()).sort(),
        };
    }, [allProducts]);
    
    const handleFilterClick = (type, value) => {
        setActiveFilters(prev => {
            const newFilters = { ...prev };
            if (newFilters[type] === value) {
                delete newFilters[type]; // Toggle off
            } else {
                newFilters[type] = value; // Set new or change
            }
            return newFilters;
        });
    };

    const clearFilters = () => {
        setActiveFilters({});
    };

    const activeFilterCount = Object.keys(activeFilters).length;

    return (
        <div className="border-y border-gray-700 mb-8">
            <div className="flex justify-between items-center py-3">
                 <button className="uppercase font-semibold tracking-wider" onClick={() => setIsExpanded(!isExpanded)}>
                    Filter {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>
                {activeFilterCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs normal-case h-auto py-1">
                        Clear All <X className="w-3 h-3 ml-1"/>
                    </Button>
                )}
            </div>

            {isExpanded && (
                <Accordion type="multiple" className="w-full">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-x-8">
                        <FilterSection title="Subcategory">
                            {filterOptions.subcategory.map(item => (
                                <FilterButton key={item} label={item} isSelected={activeFilters.subcategory === item} onClick={() => handleFilterClick('subcategory', item)} />
                            ))}
                        </FilterSection>
                        <FilterSection title="Brand">
                            {filterOptions.brand.map(item => (
                                <FilterButton key={item} label={item} isSelected={activeFilters.brand === item} onClick={() => handleFilterClick('brand', item)} />
                            ))}
                        </FilterSection>
                        <FilterSection title="Origin">
                            {filterOptions.brandOrigin.map(item => (
                                <FilterButton key={item} label={item} isSelected={activeFilters.brandOrigin === item} onClick={() => handleFilterClick('brandOrigin', item)} />
                            ))}
                        </FilterSection>
                        <FilterSection title="Size">
                            {filterOptions.size.map(item => (
                                <FilterButton key={item} label={item} isSelected={activeFilters.size === item} onClick={() => handleFilterClick('size', item)} />
                            ))}
                        </FilterSection>
                        <FilterSection title="Color">
                            {filterOptions.color.map(item => (
                                <FilterButton key={item} label={item} isSelected={activeFilters.color === item} onClick={() => handleFilterClick('color', item)} />
                            ))}
                        </FilterSection>
                    </div>
                </Accordion>
            )}
        </div>
    );
}