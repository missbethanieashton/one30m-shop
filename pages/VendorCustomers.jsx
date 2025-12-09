import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function VendorCustomers() {
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-lacquer">Customers</h1>

            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader>
                    <CardTitle>Customer Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-gray-500 py-16">
                        Customer relationship management tools and detailed customer lists will be available here soon.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}