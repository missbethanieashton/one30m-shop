
import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LayoutGrid, List } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import BrandDetailModal from '@/components/directory/BrandDetailModal';

const TaxonomyBadge = ({ children }) =>
<span className="bg-white/20 text-white text-[10px] uppercase tracking-wider px-2 py-1">{children}</span>;

const BrandCard = ({ brand, onClick }) => {
    const taxonomies = [
        brand.isMinorityOwned && 'Minority Owned',
        brand.isFemaleFounded && 'Female Founded',
        brand.isSocialEnterprise && 'Social Enterprise'
    ].filter(Boolean);

    return (
        <button onClick={onClick} className="relative group thumbnail aspect-[4/5] bg-gray-900 overflow-hidden text-left">
            <img src={brand.thumbnailUrl} alt={brand.name} className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-0 left-0 p-4 text-white font-glacial">
                <h3 className="text-xl font-bold uppercase tracking-wider">{brand.name}</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                    {brand.origin && <TaxonomyBadge>{brand.origin}</TaxonomyBadge>}
                    {taxonomies.map((tag) => <TaxonomyBadge key={tag}>{tag}</TaxonomyBadge>)}
                </div>
            </div>
        </button>
    );
}

const BrandListItem = ({ brand, onClick }) => {
    const taxonomies = [
        brand.isMinorityOwned && 'Minority Owned',
        brand.isFemaleFounded && 'Female Founded',
        brand.isSocialEnterprise && 'Social Enterprise'
    ].filter(Boolean);

    return (
        <button onClick={onClick} className="w-full flex items-center p-4 border-b border-gray-800 hover:bg-gray-900/50 transition-colors duration-200 text-left">
            <img src={brand.thumbnailUrl} alt={brand.name} className="w-20 h-24 object-cover mr-6 thumbnail flex-shrink-0" />
            <div className="flex-grow font-glacial">
                <h3 className="text-xl font-bold uppercase tracking-wider text-white">{brand.name}</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                    {brand.origin && <TaxonomyBadge>{brand.origin}</TaxonomyBadge>}
                    {taxonomies.map((tag) => <TaxonomyBadge key={tag}>{tag}</TaxonomyBadge>)}
                </div>
            </div>
            <span className="text-white uppercase text-xs font-bold tracking-widest ml-auto hidden md:block">VIEW DETAILS</span>
        </button>
    );
}

export default function DesignerDirectoryPage() {
    const [view, setView] = useState('grid'); // 'grid' or 'list'
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sortOrder, setSortOrder] = useState('asc');

    const { data: brands, isLoading } = useQuery({
        queryKey: ['brands', sortOrder],
        queryFn: async () => {
             const brandList = await base44.entities.Brand.list();
             return brandList.sort((a,b) => {
                 if (sortOrder === 'asc') return a.name.localeCompare(b.name);
                 return b.name.localeCompare(a.name);
             })
        },
        initialData: []
    });

    const handleBrandClick = (brand) => {
        setSelectedBrand(brand);
        setIsModalOpen(true);
    };

    return (
        <div className="font-glacial">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-white text-2xl font-bold uppercase tracking-wider">DESIGNER DIRECTORY</h1>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')} className="text-gray-500 hover:text-white">
                            A-Z
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setView('grid')} className={view === 'grid' ? 'text-white bg-white/10' : 'text-gray-500'}>
                            <LayoutGrid className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setView('list')} className={view === 'list' ? 'text-white bg-white/10' : 'text-gray-500'}>
                            <List className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>
            
            {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
                    {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5] thumbnail" />)}
                </div>
            ) : view === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-0">
                    {brands.map(brand => brand.thumbnailUrl && <BrandCard key={brand.name} brand={brand} onClick={() => handleBrandClick(brand)} />)}
                </div>
            ) : (
                <div className="container mx-auto px-4">
                    {brands.map(brand => brand.thumbnailUrl && <BrandListItem key={brand.name} brand={brand} onClick={() => handleBrandClick(brand)} />)}
                </div>
            )}

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="bg-black/80 backdrop-blur-md border-gray-700 max-w-3xl p-0 rounded-none">
                     <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-white z-20 hover:opacity-75 transition-opacity">
                       <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/6df069398_IconographyIcons.png" alt="Close" className="w-6 h-6 filter invert" />
                    </button>
                    <BrandDetailModal brand={selectedBrand} />
                </DialogContent>
            </Dialog>
        </div>
    );
}
