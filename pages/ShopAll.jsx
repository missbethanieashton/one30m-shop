
import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LayoutGrid, Rows } from 'lucide-react';
import ProductThumbnail from '@/components/shop/ProductThumbnail';
import ShopAllFilters from '@/components/shop/ShopAllFilters';
import FeaturedProductBox from '@/components/home/FeaturedProductBox';

const ShopAllLoader = () =>
<div>
        <Skeleton className="h-[85vh] w-full" />
        <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-16 w-full mb-8" />
            <div className="flex justify-between items-center mb-8">
                <Skeleton className="h-10 w-64" />
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-10 w-10" />
                </div>
            </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-0">
            {Array.from({ length: 15 }).map((_, i) => <Skeleton key={i} className="w-full aspect-[3/4]" />)}
        </div>
    </div>;


const ShopAllHero = () => {
  const { data: heroSettings, isLoading } = useQuery({
    queryKey: ['heroSettings', 'SHOP_ALL'],
    queryFn: async () => {
      const results = await base44.entities.HeroSetting.filter({ pageIdentifier: 'SHOP_ALL' });
      return results[0] || null;
    }
  });

  if (isLoading || !heroSettings) {
    return <Skeleton className="bg-muted rounded-none animate-pulse relative min-h-[85vh] w-full" />;
  }

  const { heading, subheading, mediaUrl } = heroSettings;

  return (
    <div className="relative min-h-[85vh] w-full flex items-center justify-center text-white text-center" style={{ backgroundImage: `url(${mediaUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <div className="relative z-10 p-4">
                <h1 className="font-glacial text-7xl md:text-9xl tracking-widest">{heading}</h1>
                <p className="font-glacial text-lg mt-2 max-w-2xl">{subheading}</p>
            </div>
        </div>);

};

export default function ShopAllPage() {
  const [layoutCols, setLayoutCols] = useState(5);
  const [filters, setFilters] = useState({});

  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.filter({ isEnabled: true }),
    initialData: []
  });

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter((product) => {
      const categoryMatch = !filters.category || product.category === filters.category;
      const subcategoryMatch = !filters.subcategory || product.subcategory === filters.subcategory;
      const brandMatch = !filters.brand || product.brand === filters.brand;
      const originMatch = !filters.brandOrigin || product.brandOrigin === filters.brandOrigin;
      const occasionMatch = !filters.occasion || product.occasion === filters.occasion;
      const sizeMatch = !filters.size || product.sizes && product.sizes.includes(filters.size);
      const colorMatch = !filters.color ||
      product.colorVariants && product.colorVariants.some((variant) => variant.name === filters.color);

      return categoryMatch && subcategoryMatch && brandMatch && originMatch && occasionMatch && sizeMatch && colorMatch;
    });
  }, [products, filters]);

  const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
    queryKey: ['wishlistItems'],
    queryFn: () => base44.entities.WishlistItem.list(),
    initialData: []
  });

  const isLoading = isLoadingProducts || isLoadingWishlist;

  if (isLoading) return <ShopAllLoader />;

  const gridClass = `grid-cols-2 md:grid-cols-3 lg:grid-cols-${layoutCols}`;

  return (
    <div>
            <div className="relative">
                <ShopAllHero />
                <FeaturedProductBox pageIdentifier="SHOP_ALL" />
            </div>

            <ShopAllFilters allProducts={products} onFilterChange={setFilters} />
            
            <div className="container mx-auto px-4 mb-4">
                 <div className="flex justify-end items-center gap-2">
                     <Button variant="ghost" size="icon" onClick={() => setLayoutCols(3)} className={layoutCols === 3 ? 'text-white' : 'text-gray-500'}>
                        <Rows className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setLayoutCols(5)} className={layoutCols === 5 ? 'text-white' : 'text-gray-500'}>
                        <LayoutGrid className="h-6 w-6" />
                    </Button>
                </div>
            </div>

            <div className="w-full">
                <div className={`grid ${gridClass} gap-0`}>
                    {filteredProducts.map((product) =>
          <ProductThumbnail
            key={product.id}
            product={product}
            wishlistItems={wishlistItems}
            isLoadingWishlist={isLoadingWishlist} />

          )}
                </div>
            </div>
        </div>);

}
