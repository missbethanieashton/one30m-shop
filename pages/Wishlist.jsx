
import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import WishlistItemThumbnail from '@/components/wishlist/WishlistItemThumbnail';
import AIRecommendationsCarousel from '@/components/wishlist/AIRecommendationsCarousel'; // New import

export default function WishlistPage() {
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (error) {
        base44.auth.redirectToLogin();
      } finally {
        setIsLoadingUser(false);
      }
    };
    fetchUser();
  }, []);

  const { data: wishlistItems, isLoading: isLoadingWishlist } = useQuery({
    queryKey: ['wishlistItems', user?.id],
    queryFn: () => base44.entities.WishlistItem.list(),
    enabled: !!user,
    initialData: []
  });

  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Ensure wishlistItems is an array before mapping
  const categories = ['ALL', ...(wishlistItems || []).map((item) => item.productSnapshot.category).filter((value, index, self) => self.indexOf(value) === index)];

  const filteredItems = selectedCategory === 'ALL' ?
  wishlistItems :
  wishlistItems.filter((item) => item.productSnapshot.category === selectedCategory);

  const isLoading = isLoadingUser || isLoadingWishlist;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
                 <Skeleton className="h-16 w-1/2 mx-auto mb-8" />
                 <div className="flex justify-center gap-4 mb-8">
                     {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-24" />)}
                 </div>
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                     {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="w-full aspect-[3/4]" />)}
                 </div>
            </div>);

  }

  return (
    <div className="container mx-auto px-4 py-12 text-white">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Lacquer&display=swap');
                .font-lacquer { font-family: 'Lacquer', cursive; }
            `}</style>
            <h1 className="font-lacquer text-5xl text-center mb-8">Wishlist</h1>

            {wishlistItems.length === 0 ?
      <div className="text-center py-20">
                    <p className="mb-4 text-sm normal-case">Your wishlist is empty. Start dreaming today, and add to cart when you're ready to purchase.</p>
                    <Link to={createPageUrl('Shop')}>
                        <Button className="bg-white text-black px-4 py-2 text-sm font-medium rounded-none inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-10 hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow">Start Shopping</Button>
                    </Link>
                </div> :

      <>
                    <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-8">
                        {categories.map((category) =>
          <Button
            key={category}
            variant="outline"
            onClick={() => setSelectedCategory(category)} className="bg-white text-black px-4 py-2 text-xs font-medium uppercase tracking-widest rounded-none inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border hover:text-accent-foreground h-10 transition-colors hover:bg-gray-300 border-white">






                                {category}
                            </Button>
          )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {filteredItems.map((item) =>
          <WishlistItemThumbnail key={item.id} item={item} />
          )}
                    </div>

                    {/* AI Recommendations Section */}
                    {user && // Only show recommendations if user is logged in
        <div className="mt-16"> {/* Add some top margin */}
                            <AIRecommendationsCarousel
            userId={user.id}
            currentWishlistItems={wishlistItems}
            // Pass the selected category to make recommendations dynamic and context-aware
            selectedCategory={selectedCategory !== 'ALL' ? selectedCategory : undefined} />

                        </div>
        }
                </>
      }
        </div>);

}