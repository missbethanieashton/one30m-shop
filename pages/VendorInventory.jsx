
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export default function VendorInventory() {
    const { data: user, isLoading: isLoadingUser } = useQuery({
        queryKey: ['me'],
        queryFn: () => base44.auth.me(),
        onError: () => base44.auth.redirectToLogin(),
    });

    const vendorId = user?.apiUsername;

    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['vendorProducts', vendorId],
        queryFn: () => base44.entities.Product.filter({ vendorId }),
        enabled: !!vendorId,
        initialData: []
    });

    if (isLoadingUser || isLoadingProducts) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-lacquer">Inventory</h1>
            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-b-[#2a104f] hover:bg-transparent">
                                <TableHead className="w-[80px]"></TableHead>
                                <TableHead>Product Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.length > 0 ? products.map(product => (
                                <TableRow key={product.id} className="border-b-[#2a104f] hover:bg-white/5">
                                    <TableCell>
                                        <img src={product.thumbnailUrl} alt={product.name} className="w-16 h-20 object-cover rounded-sm" />
                                    </TableCell>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.category}</TableCell>
                                    <TableCell>€{product.price.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <span className="bg-green-500/20 text-green-400 px-2 py-1 text-xs rounded-full">Active</span>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-gray-400">
                                        No products found. Ensure your inventory is synced.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
