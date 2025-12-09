import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardContent, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Trash2 } from 'lucide-react';

const TAXONOMY_TYPES = ["SUBCATEGORY", "OCCASION", "BRAND_ORIGIN"];

const MainCategoryManager = () => {
    const queryClient = useQueryClient();
    const [newCategory, setNewCategory] = useState('');

    const { data: categories = [], isLoading } = useQuery({
        queryKey: ['categories'],
        queryFn: () => base44.entities.Category.list('name'),
    });

    const createMutation = useMutation({
        mutationFn: (name) => base44.entities.Category.create({ name }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            setNewCategory('');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Category.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
    });

    return (
        <Card>
            <CardHeader><CardTitle>Main Categories</CardTitle></CardHeader>
            <CardContent>
                {isLoading ? <Loader2 className="animate-spin" /> : (
                    <Table>
                        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {categories.map(cat => (
                                <TableRow key={cat.id}>
                                    <TableCell>{cat.name}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="destructive" size="icon" onClick={() => deleteMutation.mutate(cat.id)} disabled={deleteMutation.isLoading}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
            <CardFooter className="flex gap-2">
                <Input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="New Category Name..." />
                <Button onClick={() => createMutation.mutate(newCategory)} disabled={!newCategory || createMutation.isLoading}>
                    {createMutation.isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add
                </Button>
            </CardFooter>
        </Card>
    );
};

const TaxonomyManager = ({ type }) => {
    const queryClient = useQueryClient();
    const [newValue, setNewValue] = useState('');

    const { data: terms = [], isLoading } = useQuery({
        queryKey: ['taxonomyTerms', type],
        queryFn: () => base44.entities.TaxonomyTerm.filter({ taxonomyType: type }, 'value'),
    });

    const createMutation = useMutation({
        mutationFn: (value) => base44.entities.TaxonomyTerm.create({ taxonomyType: type, value }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['taxonomyTerms', type] });
            setNewValue('');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.TaxonomyTerm.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['taxonomyTerms', type] }),
    });

    return (
        <div>
            {isLoading ? <Loader2 className="animate-spin" /> : (
                <Table>
                    <TableHeader><TableRow><TableHead>Value</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {terms.map(term => (
                            <TableRow key={term.id}>
                                <TableCell>{term.value}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="destructive" size="icon" onClick={() => deleteMutation.mutate(term.id)} disabled={deleteMutation.isLoading}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
            <div className="flex gap-2 mt-4">
                <Input value={newValue} onChange={e => setNewValue(e.target.value)} placeholder={`New ${type.toLowerCase().replace('_', ' ')}...`} />
                <Button onClick={() => createMutation.mutate(newValue)} disabled={!newValue || createMutation.isLoading}>
                    {createMutation.isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add
                </Button>
            </div>
        </div>
    );
};

export default function AdminCategoriesPage() {
    return (
        <div className="space-y-8 p-4 md:p-8">
            <h1 className="text-3xl font-bold">Category & Taxonomy Management</h1>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <MainCategoryManager />
                </div>
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader><CardTitle>Taxonomies</CardTitle></CardHeader>
                        <CardContent>
                            <Tabs defaultValue={TAXONOMY_TYPES[0]}>
                                <TabsList>
                                    {TAXONOMY_TYPES.map(type => (
                                        <TabsTrigger key={type} value={type}>{type.replace('_', ' ')}</TabsTrigger>
                                    ))}
                                </TabsList>
                                {TAXONOMY_TYPES.map(type => (
                                    <TabsContent key={type} value={type} className="pt-4">
                                        <TaxonomyManager type={type} />
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}