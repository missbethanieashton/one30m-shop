
import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UploadCloud } from 'lucide-react';

const defaultBrand = {
    name: '',
    description: '',
    thumbnailUrl: '',
    origin: '',
    isMinorityOwned: false,
    isFemaleFounded: false,
    isSocialEnterprise: false,
};

export default function BrandForm({ brand, onSave, onCancel, isSaving }) {
    const [formData, setFormData] = useState(defaultBrand);
    const [thumbnailFile, setThumbnailFile] = useState(null);

    useEffect(() => {
        setFormData(brand ? { ...defaultBrand, ...brand } : defaultBrand);
        setThumbnailFile(null); // Clear selected file when brand changes
    }, [brand]);

    const uploadMutation = useMutation({
        mutationFn: (file) => base44.integrations.Core.UploadFile({ file }),
    });

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setThumbnailFile(selectedFile);
        // Clear the input's value to allow selecting the same file again later,
        // which ensures the onChange event fires even if the user picks the same file consecutively.
        if (e.target) {
            e.target.value = '';
        }
    };

    const handleSave = async () => {
        let updatedData = { ...formData };

        try {
            if (thumbnailFile) {
                const result = await uploadMutation.mutateAsync(thumbnailFile);
                updatedData.thumbnailUrl = result.file_url;
            }
            onSave(updatedData);
        } catch (error) {
            alert(`File upload failed: ${error.message}`);
        }
    };

    const isUploading = uploadMutation.isLoading;

    return (
        <div className="space-y-6 max-h-[80vh] overflow-y-auto p-2 font-glacial">
            <div className="space-y-1">
                <Label htmlFor="name">Brand Name</Label>
                <Input id="name" name="name" placeholder="e.g., ONE30M" value={formData.name} onChange={handleInputChange} />
            </div>
             <div className="space-y-1">
                <Label htmlFor="origin">Brand Origin</Label>
                <Select name="origin" value={formData.origin} onValueChange={(v) => setFormData(p => ({...p, origin: v}))}>
                    <SelectTrigger id="origin"><SelectValue placeholder="Select Origin"/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="NORTH AMERICA">NORTH AMERICA</SelectItem>
                        <SelectItem value="SOUTH AMERICA">SOUTH AMERICA</SelectItem>
                        <SelectItem value="AFRICA">AFRICA</SelectItem>
                        <SelectItem value="ASIA">ASIA</SelectItem>
                        <SelectItem value="EUROPE">EUROPE</SelectItem>
                        <SelectItem value="MIDDLE EAST">MIDDLE EAST</SelectItem>
                        <SelectItem value="OCEANIA">OCEANIA</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-1">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="A short description of the brand for the directory." value={formData.description} onChange={handleInputChange} className="h-32" />
            </div>
             <div className="space-y-2">
                <Label>Brand Thumbnail</Label>
                <div className="relative flex flex-col items-center justify-center w-full p-4 border-2 border-dashed rounded-lg border-gray-600 hover:border-gray-400 transition-colors">
                    <UploadCloud className="w-8 h-8 text-gray-400 mb-2"/>
                    <p className="text-sm text-gray-400">Drag & drop or click to upload</p>
                    <Input id="thumbnail-upload" type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/>
                </div>
                {thumbnailFile ? (
                    <div className="text-sm text-gray-300">New: {thumbnailFile.name}</div>
                ) : formData.thumbnailUrl && (
                     <div className="text-xs text-gray-400">Current: <a href={formData.thumbnailUrl} target="_blank" rel="noreferrer" className="underline">View Image</a></div>
                )}
            </div>

             <div className="space-y-3 pt-4 border-t border-gray-800">
                <h3 className="font-semibold text-lg">Brand Taxonomies</h3>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                    <div className="flex items-center gap-2">
                        <Checkbox id="isMinorityOwned" name="isMinorityOwned" checked={formData.isMinorityOwned} onCheckedChange={(c) => setFormData(p=>({...p, isMinorityOwned: Boolean(c)}))} />
                        <Label htmlFor="isMinorityOwned">Minority Owned</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="isFemaleFounded" name="isFemaleFounded" checked={formData.isFemaleFounded} onCheckedChange={(c) => setFormData(p=>({...p, isFemaleFounded: Boolean(c)}))} />
                        <Label htmlFor="isFemaleFounded">Female Founded</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="isSocialEnterprise" name="isSocialEnterprise" checked={formData.isSocialEnterprise} onCheckedChange={(c) => setFormData(p=>({...p, isSocialEnterprise: Boolean(c)}))} />
                        <Label htmlFor="isSocialEnterprise">Social Enterprise</Label>
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
                <Button onClick={onCancel} variant="outline">Cancel</Button>
                <Button onClick={handleSave} disabled={isSaving || isUploading}>
                    {(isSaving || isUploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Brand
                </Button>
            </div>
        </div>
    );
}
