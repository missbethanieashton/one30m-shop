import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, UploadCloud } from 'lucide-react';

const defaultSection = {
    pageIdentifier: 'HOME',
    displayOrder: 0,
    layoutType: 'TEXT_LEFT_MEDIA_RIGHT',
    heading: '',
    subheading: '',
    ctaText: '',
    ctaLink: '',
    mediaUrl: '',
    mediaType: 'image',
    backgroundColor: '#000000',
};

export default function DynamicSectionForm({ section, onSave, onCancel, isSaving }) {
    const [formData, setFormData] = useState(defaultSection);
    const [mediaFile, setMediaFile] = useState(null);

    useEffect(() => {
        if (section) {
            setFormData({ ...defaultSection, ...section });
        } else {
            setFormData(defaultSection);
        }
        setMediaFile(null);
    }, [section]);

    const uploadMutation = useMutation({
        mutationFn: (file) => base44.integrations.Core.UploadFile({ file }),
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setMediaFile(file);
            setFormData(prev => ({
                ...prev,
                mediaType: file.type.startsWith('video') ? 'video' : 'image'
            }));
        }
    };

    const handleSave = async () => {
        let updatedData = { ...formData };
        try {
            if (mediaFile) {
                const result = await uploadMutation.mutateAsync(mediaFile);
                updatedData.mediaUrl = result.file_url;
            }
            onSave(updatedData);
        } catch (error) {
            alert(`File upload failed: ${error.message}`);
        }
    };

    const isUploading = uploadMutation.isLoading;

    return (
        <div className="space-y-4 max-h-[80vh] overflow-y-auto p-2 font-glacial">
            <div>
                <Label>Page</Label>
                <Select name="pageIdentifier" value={formData.pageIdentifier} onValueChange={v => setFormData(p => ({...p, pageIdentifier: v}))}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent><SelectItem value="HOME">Home</SelectItem></SelectContent>
                </Select>
            </div>
            <div>
                <Label>Layout</Label>
                <Select name="layoutType" value={formData.layoutType} onValueChange={v => setFormData(p => ({...p, layoutType: v}))}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="TEXT_LEFT_MEDIA_RIGHT">Text Left, Media Right</SelectItem>
                        <SelectItem value="MEDIA_LEFT_TEXT_RIGHT">Media Left, Text Right</SelectItem>
                        <SelectItem value="FULL_WIDTH_MEDIA">Full Width Media</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div><Label>Heading</Label><Input name="heading" value={formData.heading} onChange={handleInputChange}/></div>
                <div><Label>Display Order</Label><Input name="displayOrder" type="number" value={formData.displayOrder} onChange={handleInputChange}/></div>
            </div>
            <div>
                <Label>Subheading / Description</Label>
                <Textarea name="subheading" value={formData.subheading} onChange={handleInputChange} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div><Label>CTA Text</Label><Input name="ctaText" value={formData.ctaText} onChange={handleInputChange}/></div>
                <div><Label>CTA Link</Label><Input name="ctaLink" value={formData.ctaLink} onChange={handleInputChange}/></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <Label>Background Color</Label>
                  <Input name="backgroundColor" type="color" value={formData.backgroundColor} onChange={handleInputChange} className="p-1 h-10"/>
               </div>
                <div>
                    <Label>Media (Image/Video)</Label>
                    <Input type="file" onChange={handleFileChange} className="mt-1"/>
                    {formData.mediaUrl && !mediaFile && <p className="text-xs mt-1">Current: <a href={formData.mediaUrl} target="_blank" rel="noreferrer" className="underline">View Media</a></p>}
                </div>
            </div>
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-700">
                <Button variant="outline" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSave} disabled={isSaving || isUploading}>
                    {(isSaving || isUploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Section
                </Button>
            </div>
        </div>
    );
}