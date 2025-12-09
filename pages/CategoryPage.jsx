
import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLocation } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LayoutGrid, Rows } from 'lucide-react';
import ProductThumbnail from '@/components/shop/ProductThumbnail';
import HeroSection from '@/components/shared/HeroSection';
import FeaturedProductBox from '@/components/home/FeaturedProductBox';
import ProductFilters from '@/components/shop/ProductFilters'; // New component

const CategoryPageLoader = () => (
    <div>
        <Skeleton className="h-[85vh] w-full" />
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <Skeleton className="h-10 w-64" />
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-10 w-10" />
                </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-0">
                {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="w-full aspect-[3/4]" />)}
            </div>
        </div>
    </div>
);

export default function CategoryPage() {
    const [category, setCategory] = useState(null);
    const [layout, setLayout] = useState('large'); // 'large' or 'small'
    const [filters, setFilters] = useState({});
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const cat = params.get('category');
        const subcat = params.get('subcategory');

        if (cat) {
            setCategory(cat.toUpperCase());
            const initialFilters = {};
            if (subcat) {
                // The subcategory from URL needs to be capitalized to match values
                initialFilters.subcategory = subcat.toUpperCase();
            }
            setFilters(initialFilters); // Reset filters on category change, applying subcat if present
        } else {
            // If no category param, it's a "Shop All" page
            setCategory(null); // Ensure category is null for "Shop All"
            setFilters({}); // Reset filters
        }
    }, [location.search]);

    // Updated pageIdentifier: If no specific category, use 'SHOP_ALL_PAGE'
    const pageIdentifier = category ? `CATEGORY_${category}` : 'SHOP_ALL_PAGE';

    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['products', category],
        queryFn: () => {
            const baseFilter = { isEnabled: true };
            if (category) {
                baseFilter.category = category;
            }
            return base44.entities.Product.filter(baseFilter);
        },
        enabled: category !== undefined, 
        initialData: []
    });

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const subcategoryMatch = !filters.subcategory || product.subcategory === filters.subcategory;
            const brandMatch = !filters.brand || product.brand === filters.brand;
            const originMatch = !filters.brandOrigin || product.brandOrigin === filters.brandOrigin;
            const sizeMatch = !filters.size || (product.sizes && product.sizes.includes(filters.size));
            
            const colorMatch = !filters.color || 
                (product.colorVariants && product.colorVariants.some(variant => variant.name === filters.color));

            return subcategoryMatch && brandMatch && originMatch && sizeMatch && colorMatch;
        });
    }, [products, filters]);

    const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
        queryKey: ['wishlistItems'],
        queryFn: () => base44.entities.WishlistItem.list(),
        initialData: [],
    });

    // isLoading now considers the products query, which is always enabled.
    // We can also add a check for products being null/undefined initially if needed,
    // but initialData: [] prevents that.
    const isLoading = isLoadingProducts || isLoadingWishlist;

    if (isLoading) return <CategoryPageLoader />;
    
    const gridCols = layout === 'large' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-3 md:grid-cols-5';

    return (
        <div>
            <div className="relative">
                <HeroSection pageIdentifier={pageIdentifier} />
                <FeaturedProductBox pageIdentifier={pageIdentifier} />
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold uppercase tracking-wider">
                        {category ? category : "Shop All"} {/* Display "Shop All" if no category */}
                    </h2>
                    <div className="flex items-center gap-2">
                         <Button variant="ghost" size="icon" onClick={() => setLayout('large')} className={layout === 'large' ? 'text-white' : 'text-gray-500'}>
                            <Rows className="h-6 w-6" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setLayout('small')} className={layout === 'small' ? 'text-white' : 'text-gray-500'}>
                            <LayoutGrid className="h-6 w-6" />
                        </Button>
                    </div>
                </div>
                <ProductFilters allProducts={products} onFilterChange={setFilters} currentFilters={filters} />
            </div>
            
            <div className="w-full">
                <div className={`grid ${gridCols} gap-0`}>
                    {filteredProducts.map(product => (
                        <ProductThumbnail
                            key={product.id}
                            product={product}
                            wishlistItems={wishlistItems}
                            isLoadingWishlist={isLoadingWishlist}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
