import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Sparkles, X } from 'lucide-react';

const categories = ["MAN", "WOMAN", "CHILD", "SKIN", "TRAVEL"];
const subcategories = ["DRESSES", "SKIRTS", "TROUSERS", "BLOUSE", "SHIRT", "OUTERWEAR", "ATHLEISURE", "LINGERIE", "ACCESSORIES", "SHOES", "JEWELRY", "BAGS"];
const occasions = ["CASUAL", "FORMAL", "EVENING", "WORK", "VACATION"];
const thumbnailTypes = ["image", "video"];

export default function ProductForm({ product, onSuccess }) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        vendorId: '', name: '', brand: '', price: '', thumbnailUrl: '', images: [], sizes: [],
        thumbnailType: 'image', isFeatured: false, featuredOrder: 0, category: '',
        subcategory: '', occasion: '', isSeasonalTrend: false, isEnabled: false, description: '', colorVariants: [],
        fabricComposition: '', materialsSourcing: '', circularityScore: 0, sizingNotes: '', brandBioLink: ''
    });
    const [newImage, setNewImage] = useState('');
    const [newSize, setNewSize] = useState('');
    const [newColorName, setNewColorName] = useState('');
    const [newColorHex, setNewColorHex] = useState('#000000');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData({
                ...product,
                price: product.price?.toString() || '',
                featuredOrder: product.featuredOrder?.toString() || '0',
                circularityScore: product.circularityScore?.toString() || '0',
                images: product.images || [],
                sizes: product.sizes || [],
                colorVariants: product.colorVariants || []
            });
        }
    }, [product]);

    const { data: vendors } = useQuery({ queryKey: ['vendors'], queryFn: () => base44.entities.User.filter({ accountType: 'vendor' }) });
    const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: () => base44.entities.Brand.list() });

    const mutation = useMutation({
        mutationFn: (data) => {
            const numericData = {
                ...data,
                price: parseFloat(data.price),
                featuredOrder: parseInt(data.featuredOrder, 10),
                circularityScore: parseInt(data.circularityScore, 10),
            };
            return product
                ? base44.entities.Product.update(product.id, numericData)
                : base44.entities.Product.create(numericData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            if (product) {
                 queryClient.invalidateQueries({ queryKey: ['vendorProducts', product.vendorId] });
            }
            if (onSuccess) onSuccess();
        },
        onError: (err) => alert(`Error: ${err.message}`),
    });

    const handleGenerateFabric = async () => {
        if (!formData.name && !formData.description) {
            alert("Please provide a product name or description first.");
            return;
        }
        setIsGenerating(true);
        try {
            const result = await base44.integrations.Core.InvokeLLM({
                prompt: `Based on the following product, suggest the fabric composition. Respond only with the fabric details (e.g., "100% Cotton" or "95% Polyester, 5% Spandex").\n\nName: ${formData.name}\nDescription: ${formData.description}`
            });
            setFormData(prev => ({ ...prev, fabricComposition: result }));
        } catch (error) {
            alert("Failed to generate fabric composition.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleCheckboxChange = (name) => setFormData({ ...formData, [name]: !formData[name] });

    const addImage = () => {
        if (newImage) {
            setFormData({ ...formData, images: [...formData.images, newImage] });
            setNewImage('');
        }
    };
    const removeImage = (index) => setFormData({ ...formData, images: formData.images.filter((_, i) => i !== index) });

    const addSize = () => {
        if (newSize) {
            setFormData({ ...formData, sizes: [...formData.sizes, newSize.toUpperCase()] });
            setNewSize('');
        }
    };
    const removeSize = (index) => setFormData({ ...formData, sizes: formData.sizes.filter((_, i) => i !== index) });

    const addColor = () => {
        if (newColorName) {
            setFormData({ ...formData, colorVariants: [...formData.colorVariants, { name: newColorName, hex: newColorHex }] });
            setNewColorName('');
            setNewColorHex('#000000');
        }
    };
    const removeColor = (index) => setFormData({ ...formData, colorVariants: formData.colorVariants.filter((_, i) => i !== index) });

    const handleSubmit = (e) => {
        e.preventDefault();
        mutation.mutate(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Column 1 */}
                <div className="space-y-4">
                    <Select value={formData.vendorId} onValueChange={(v) => setFormData({ ...formData, vendorId: v })} required>
                        <SelectTrigger><SelectValue placeholder="Select Vendor" /></SelectTrigger>
                        <SelectContent>{vendors?.map(v => <SelectItem key={v.id} value={v.id}>{v.brandName || v.email}</SelectItem>)}</SelectContent>
                    </Select>
                    <Input name="name" placeholder="Product Name" value={formData.name} onChange={handleInputChange} required />
                    <Select value={formData.brand} onValueChange={(v) => setFormData({ ...formData, brand: v })} required>
                        <SelectTrigger><SelectValue placeholder="Select Brand" /></SelectTrigger>
                        <SelectContent>{brands?.map(b => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Input name="price" type="number" placeholder="Price" value={formData.price} onChange={handleInputChange} required />
                    <Textarea name="description" placeholder="Description" value={formData.description} onChange={handleInputChange} />
                </div>

                {/* Column 2 */}
                <div className="space-y-4">
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })} required>
                        <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                        <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                     <Select value={formData.subcategory} onValueChange={(v) => setFormData({ ...formData, subcategory: v })}>
                        <SelectTrigger><SelectValue placeholder="Select Subcategory" /></SelectTrigger>
                        <SelectContent>{subcategories.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={formData.occasion} onValueChange={(v) => setFormData({ ...formData, occasion: v })}>
                        <SelectTrigger><SelectValue placeholder="Select Occasion" /></SelectTrigger>
                        <SelectContent>{occasions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                    <div className="flex items-center space-x-2"><Checkbox checked={formData.isEnabled} onCheckedChange={() => handleCheckboxChange('isEnabled')} /><label>Enabled on Site</label></div>
                    <div className="flex items-center space-x-2"><Checkbox checked={formData.isFeatured} onCheckedChange={() => handleCheckboxChange('isFeatured')} /><label>Featured on Homepage</label></div>
                    {formData.isFeatured && <Input name="featuredOrder" type="number" placeholder="Featured Order" value={formData.featuredOrder} onChange={handleInputChange} />}
                    <div className="flex items-center space-x-2"><Checkbox checked={formData.isSeasonalTrend} onCheckedChange={() => handleCheckboxChange('isSeasonalTrend')} /><label>Seasonal Trend</label></div>
                </div>
            </div>

            {/* Media and Variants */}
            <div className="space-y-4 border-t border-gray-800 pt-6">
                 <h3 className="font-bold">Media & Variants</h3>
                 <Input name="thumbnailUrl" placeholder="Thumbnail URL" value={formData.thumbnailUrl} onChange={handleInputChange} required />
                 <Select value={formData.thumbnailType} onValueChange={(v) => setFormData({ ...formData, thumbnailType: v })}>
                    <SelectTrigger><SelectValue placeholder="Thumbnail Type" /></SelectTrigger>
                    <SelectContent>{thumbnailTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
                <div>
                    <div className="flex gap-2"><Input value={newImage} onChange={(e) => setNewImage(e.target.value)} placeholder="Additional Image URL" /><Button type="button" onClick={addImage}>Add</Button></div>
                    <div className="flex flex-wrap gap-2 mt-2">{formData.images.map((img, i) => <div key={i} className="relative"><img src={img} className="w-20 h-20 object-cover" /><button type="button" onClick={() => removeImage(i)} className="absolute top-0 right-0 bg-red-500 rounded-full p-0.5"><X size={12}/></button></div>)}</div>
                </div>
                <div>
                    <div className="flex gap-2"><Input value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="Available Size" /><Button type="button" onClick={addSize}>Add</Button></div>
                    <div className="flex flex-wrap gap-2 mt-2">{formData.sizes.map((s, i) => <div key={i} className="relative bg-gray-700 px-2 py-1 rounded"><p>{s}</p><button type="button" onClick={() => removeSize(i)} className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5"><X size={12}/></button></div>)}</div>
                </div>
                 <div>
                    <div className="flex gap-2 items-center">
                        <Input value={newColorName} onChange={(e) => setNewColorName(e.target.value)} placeholder="Color Name" />
                        <Input type="color" value={newColorHex} onChange={(e) => setNewColorHex(e.target.value)} className="w-12 h-10 p-1" />
                        <Button type="button" onClick={addColor}>Add Color</Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">{formData.colorVariants.map((c, i) => <div key={i} className="relative flex items-center gap-2 bg-gray-700 px-2 py-1 rounded"><div className="w-4 h-4 rounded-full" style={{backgroundColor: c.hex}}></div><p>{c.name}</p><button type="button" onClick={() => removeColor(i)} className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5"><X size={12}/></button></div>)}</div>
                </div>
            </div>

            {/* Details & Sourcing */}
            <div className="space-y-4 border-t border-gray-800 pt-6">
                <h3 className="font-bold">Details & Sourcing</h3>
                <div className="relative">
                    <Textarea name="fabricComposition" placeholder="Fabric Composition" value={formData.fabricComposition} onChange={handleInputChange} />
                    <Button type="button" size="sm" className="absolute top-2 right-2" onClick={handleGenerateFabric} disabled={isGenerating}>
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Sparkles className="w-4 h-4"/>}
                        AI
                    </Button>
                </div>
                <Textarea name="materialsSourcing" placeholder="Materials Sourcing" value={formData.materialsSourcing} onChange={handleInputChange} />
                <Input name="circularityScore" type="number" placeholder="Circularity Score (0-3)" min="0" max="3" value={formData.circularityScore} onChange={handleInputChange} />
                <Textarea name="sizingNotes" placeholder="Sizing Notes" value={formData.sizingNotes} onChange={handleInputChange} />
                <Input name="brandBioLink" placeholder="Brand Bio Link (optional)" value={formData.brandBioLink} onChange={handleInputChange} />
            </div>

            <Button type="submit" disabled={mutation.isLoading} className="w-full">
                {mutation.isLoading ? <Loader2 className="animate-spin" /> : (product ? 'Update Product' : 'Create Product')}
            </Button>
        </form>
    );
}