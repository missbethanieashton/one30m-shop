import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin } from 'lucide-react';

const TaxonomyBadge = ({ children }) =>
<span className="bg-white/20 text-white text-[10px] uppercase tracking-wider px-2 py-1">{children}</span>;

const placeholderDescription = "This designer is redefining modern luxury with a commitment to ethical practices and innovative design. Their collections are a testament to timeless elegance and contemporary artistry.";

export default function BrandDetailModal({ brand }) {
  if (!brand) return null;

  const taxonomies = [
        brand.isMinorityOwned && 'Minority Owned',
        brand.isFemaleFounded && 'Female Founded',
        brand.isSocialEnterprise && 'Social Enterprise'
    ].filter(Boolean);

  return (
    <div className="flex flex-col md:flex-row items-center gap-8 p-4 font-glacial text-white">
            <div className="w-full md:w-1/3 flex-shrink-0">
                <img src={brand.thumbnailUrl} alt={brand.name} className="w-full h-auto object-cover aspect-[4/5]" />
            </div>
            <div className="w-full md:w-2/3 flex flex-col items-start text-left">
                {brand.origin && (
                    <div className="flex items-center gap-2 mb-2 text-gray-300">
                        <MapPin className="w-3 h-3"/>
                        <span className="text-xs uppercase tracking-widest">{brand.origin}</span>
                    </div>
                )}
                <h3 className="text-3xl font-bold uppercase tracking-wider mb-2">{brand.name}</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                    {taxonomies.map((tag) => <TaxonomyBadge key={tag}>{tag}</TaxonomyBadge>)}
                </div>
                <p className="text-sm normal-case text-gray-300 mb-6 max-w-md">{brand.description || placeholderDescription}</p>
                <Link to={createPageUrl(`CategoryPage?brand=${brand.name}`)}>
                    <Button variant="outline" className="bg-transparent border border-white text-white hover:bg-white hover:text-black rounded-none">
                        SHOP COLLECTION
                    </Button>
                </Link>
            </div>
        </div>);

}