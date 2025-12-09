
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ProductForm from './ProductForm';

const ProductThumbnail = ({ product, onToggle, onEdit }) => (
    <div className="relative group border border-gray-800">
        <div className="absolute top-2 right-2 z-10 bg-black/50 rounded-full p-1">
            <Checkbox
                checked={product.isEnabled}
                onCheckedChange={onToggle}
                className="w-5 h-5 border-white"
            />
        </div>
        <img src={product.thumbnailUrl} alt={product.name} className={`w-full h-full object-cover transition-opacity ${!product.isEnabled && 'opacity-40'}`} />
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-white text-xs font-bold truncate">{product.name}</p>
            <p className="text-white text-xs">€{product.price}</p>
            <Button size="xs" variant="outline" className="w-full mt-2 h-7" onClick={onEdit}>Edit</Button>
        </div>
    </div>
);

export default function VendorProductGrid({ vendorId }) {
    const queryClient = useQueryClient();
    const [editingProduct, setEditingProduct] = useState(null);

    const { data: products, isLoading } = useQuery({
        queryKey: ['vendorProducts', vendorId],
        queryFn: () => base44.entities.Product.filter({ vendorId: vendorId }, '-created_date'),
        enabled: !!vendorId,
        initialData: []
    });

    const updateProductMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Product.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vendorProducts', vendorId] });
            queryClient.invalidateQueries({ queryKey: ['products'] }); // Invalidate general products query
        },
    });

    const handleToggle = (product) => {
        updateProductMutation.mutate({ id: product.id, data: { isEnabled: !product.isEnabled } });
    };

    if (isLoading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4]" />)}
            </div>
        );
    }
    
    if (products.length === 0) {
        return <p className="text-gray-500 text-center py-8">No products found for this vendor.</p>;
    }

    return (
        <div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {products.map(product => (
                    <ProductThumbnail 
                        key={product.id} 
                        product={product}
                        onToggle={() => handleToggle(product)}
                        onEdit={() => setEditingProduct(product)}
                    />
                ))}
            </div>
            <Dialog open={!!editingProduct} onOpenChange={(isOpen) => !isOpen && setEditingProduct(null)}>
                <DialogContent className="w-[80vw] max-w-none h-[90vh] flex flex-col bg-[#0c0317] border-gray-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Edit Product</DialogTitle>
                    </DialogHeader>
                    <div className="flex-grow overflow-y-auto -mx-6 px-6">
                        <ProductForm 
                            product={editingProduct} 
                            onClose={() => setEditingProduct(null)} 
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
