
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Plus, ArrowUp, ArrowDown, Pencil, Trash2 } from 'lucide-react';
import DynamicSectionForm from './DynamicSectionForm';

// Updated component signature to accept pageIdentifier and title props
export default function DynamicSectionPanel({ pageIdentifier, title }) {
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false); // Renamed from isFormOpen for clarity with the new Dialog structure
    const [selectedSection, setSelectedSection] = useState(null); // Used for editing or initial data for new sections

    const { data: sections, isLoading } = useQuery({
        queryKey: ['dynamicSections'],
        queryFn: () => base44.entities.DynamicSection.list('displayOrder'),
        initialData: [],
    });

    // Memoize sections grouped by page for efficient access across all pages
    const sectionsByPage = useMemo(() => {
        return sections.reduce((acc, section) => {
            (acc[section.pageIdentifier] = acc[section.pageIdentifier] || []).push(section);
            return acc;
        }, {});
    }, [sections]);

    // Filter sections relevant to the current pageIdentifier for display in this panel
    const currentPageSections = useMemo(() => {
        return sectionsByPage[pageIdentifier] || [];
    }, [sectionsByPage, pageIdentifier]);

    // Handler for managing the dialog's open state and resetting selectedSection
    const handleOpenChange = (isOpen) => {
        setIsDialogOpen(isOpen);
        if (!isOpen) {
            setSelectedSection(null); // Clear selected section when dialog closes
        }
    };

    const saveMutation = useMutation({
        mutationFn: ({ id, data }) => id ? base44.entities.DynamicSection.update(id, data) : base44.entities.DynamicSection.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['dynamicSections'] });
            handleOpenChange(false); // Use the new handler to close and reset
        },
        onError: (err) => alert(`Error: ${err.message}`),
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.DynamicSection.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dynamicSections'] }),
        onError: (err) => alert(`Error: ${err.message}`),
    });

    const handleSave = (formData) => {
        const id = selectedSection ? selectedSection.id : null;
        saveMutation.mutate({ id, data: formData });
    };

    const handleEdit = (section) => {
        setSelectedSection(section);
        setIsDialogOpen(true); // Open dialog for editing
    };

    const handleAddNew = () => {
        // Calculate highest displayOrder only for the sections on the current page
        const highestOrder = currentPageSections.length > 0 ? Math.max(...currentPageSections.map(s => s.displayOrder)) : 0;
        setSelectedSection({ pageIdentifier: pageIdentifier, displayOrder: highestOrder + 10 }); // Initialize with current pageIdentifier
        setIsDialogOpen(true); // Open dialog for adding new
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this section?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleReorder = async (section, direction) => {
        // Use sectionsByPage to get the full list of sections for the specific page
        // This ensures reordering is handled correctly even if this panel is filtering
        const pageSections = sectionsByPage[section.pageIdentifier]; 
        const currentIndex = pageSections.findIndex(s => s.id === section.id);
        const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

        if (targetIndex < 0 || targetIndex >= pageSections.length) return;

        const otherSection = pageSections[targetIndex];
        
        // Swap displayOrder values
        const newOrderForCurrent = otherSection.displayOrder;
        const newOrderForOther = section.displayOrder;

        try {
            // Perform updates
            await base44.entities.DynamicSection.update(section.id, { displayOrder: newOrderForCurrent });
            await base44.entities.DynamicSection.update(otherSection.id, { displayOrder: newOrderForOther });
            queryClient.invalidateQueries({ queryKey: ['dynamicSections'] }); // Invalidate to refetch and re-sort
        } catch (err) {
            alert(`Error reordering sections: ${err.message}`);
        }
    };

    return (
        // The main Card component
        <Card className="bg-transparent border-gray-800 mb-8"> {/* Updated card styling */}
            <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle>{title}</CardTitle> {/* Use title prop for the card header */}
                {/* The Dialog for add/edit operations is now embedded here */}
                <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}> 
                    <DialogTrigger asChild>
                        <Button onClick={handleAddNew}><Plus className="mr-2 h-4 w-4" /> Add Section</Button>
                    </DialogTrigger>
                    <DialogContent className="w-[80vw] max-w-none bg-gray-900 text-white border-gray-700"> {/* Widened modal and preserved original styles */}
                        <DialogHeader>
                            <DialogTitle>{selectedSection?.id ? 'Edit Section' : 'Add New Section'}</DialogTitle>
                        </DialogHeader>
                        <DynamicSectionForm
                            section={selectedSection}
                            onSave={handleSave}
                            onCancel={() => handleOpenChange(false)} // Use handleOpenChange to close and reset
                            isSaving={saveMutation.isLoading}
                        />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent className="space-y-6">
                {isLoading ? <Loader2 className="animate-spin" /> : (
                    <div>
                        {/* Removed the page identifier heading as this component is now page-specific */}
                        <div className="border rounded-md">
                            {currentPageSections.length === 0 ? (
                                <p className="p-4 text-center text-gray-500">No sections found for this page. Add one!</p>
                            ) : (
                                currentPageSections.map((section, index) => (
                                    <div key={section.id} className="flex items-center justify-between p-3 border-b last:border-b-0">
                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col gap-1">
                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleReorder(section, 'up')} disabled={index === 0}><ArrowUp className="h-4 w-4" /></Button>
                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleReorder(section, 'down')} disabled={index === currentPageSections.length - 1}><ArrowDown className="h-4 w-4" /></Button>
                                            </div>
                                            <div>
                                                <p className="font-bold">{section.heading || 'Untitled Section'}</p>
                                                <p className="text-sm text-gray-500">{section.layoutType.replace(/_/g, ' ')}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="icon" onClick={() => handleEdit(section)}><Pencil className="h-4 w-4"/></Button>
                                            <Button variant="destructive" size="icon" onClick={() => handleDelete(section.id)}><Trash2 className="h-4 w-4"/></Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
