import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import ProductThumbnail from '@/components/shop/ProductThumbnail';
import HeroSection from '@/components/shared/HeroSection';
import ContentBlock from '@/components/shared/ContentBlock';
import InspirationCarousel from '@/components/home/InspirationCarousel';
import DesignerSpotlight from '@/components/home/DesignerSpotlight';
import SeasonalTrendsCarousel from '@/components/home/SeasonalTrendsCarousel';
import DynamicSectionRenderer from '@/components/shared/DynamicSectionRenderer';
import FeaturedProductBox from '@/components/home/FeaturedProductBox'; // New import

export default function Shop() {
  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['featuredProducts'],
    queryFn: () => base44.entities.Product.filter({ isFeatured: true }, 'featuredOrder'),
    initialData: [],
  });

  const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
    queryKey: ['wishlistItems'],
    queryFn: () => base44.entities.WishlistItem.list(),
    initialData: [],
  });

  const { data: dynamicSections, isLoading: isLoadingSections } = useQuery({
    queryKey: ['dynamicSections', 'HOME'],
    queryFn: () => base44.entities.DynamicSection.filter({ pageIdentifier: 'HOME' }, 'displayOrder'),
    initialData: [],
  });

  const isLoading = isLoadingProducts || isLoadingWishlist;

  return (
    <div>
      <div className="relative"> {/* New wrapper div */}
        <HeroSection pageIdentifier="HOME" />
        <FeaturedProductBox pageIdentifier="HOME" /> {/* Modified */}
      </div>

      <div className="w-full">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-0">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="w-full aspect-[3/4] thumbnail" />
              ))
            : products
                .slice(0, 10)
                .map((product) => (
                    <ProductThumbnail 
                      key={product.id} 
                      product={product}
                      wishlistItems={wishlistItems}
                      isLoadingWishlist={isLoadingWishlist} 
                    />
                ))}
        </div>
      </div>
      
      {isLoadingSections ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        dynamicSections.map(section => <DynamicSectionRenderer key={section.id} section={section} />)
      )}

      <ContentBlock pageIdentifier="HOME_PROMO" />
      <SeasonalTrendsCarousel />
      <InspirationCarousel />
      <DesignerSpotlight />
    </div>
  );
}