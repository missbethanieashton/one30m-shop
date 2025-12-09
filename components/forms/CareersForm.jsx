import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, UploadCloud, CheckCircle } from 'lucide-react';

const ROLES = ["marketing", "technology", "content producer", "admin", "volunteer"];

export default function CareersForm() {
    const [formData, setFormData] = useState({
        firstName: '',
        currentTitle: '',
        portfolioLink: '',
        linkedinHandle: '',
        instagramHandle: '',
        applyingFor: '',
    });
    const [resumeFile, setResumeFile] = useState(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errors, setErrors] = useState({});

    const uploadMutation = useMutation({
        mutationFn: (file) => base44.integrations.Core.UploadFile({ file }),
    });

    const applicationMutation = useMutation({
        mutationFn: (data) => base44.entities.JobApplication.create(data),
        onSuccess: () => {
            setIsSubmitted(true);
        },
        onError: (err) => {
            alert(`Submission failed: ${err.message}`);
        }
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(p => ({ ...p, [name]: value }));
        if (errors[name]) {
            setErrors(p => ({...p, [name]: null}));
        }
    };

    const handleFileChange = (e) => {
        setResumeFile(e.target.files[0]);
    };

    const validateLinks = () => {
        const newErrors = {};
        const urlRegex = /^(https?:\/\/)/;
        if (formData.portfolioLink && !urlRegex.test(formData.portfolioLink)) {
            newErrors.portfolioLink = "Please enter a full URL (e.g., https://...).";
        }
        if (formData.linkedinHandle && !urlRegex.test(formData.linkedinHandle)) {
            newErrors.linkedinHandle = "Please enter a full URL (e.g., https://...).";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateLinks()) {
            return;
        }
        if (!resumeFile || !formData.applyingFor || !formData.firstName) {
            alert('Please fill in your name, select a role, and upload a resume.');
            return;
        }

        try {
            const uploadResult = await uploadMutation.mutateAsync(resumeFile);
            await applicationMutation.mutateAsync({
                ...formData,
                resumeUrl: uploadResult.file_url,
            });
        } catch (error) {
            // Error is handled by mutation's onError callback
        }
    };
    
    const isLoading = uploadMutation.isLoading || applicationMutation.isLoading;

    if (isSubmitted) {
        return (
            <div className="text-center p-8 flex flex-col items-center justify-center h-full">
                <CheckCircle className="w-16 h-16 text-green-400 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
                <p className="text-gray-300">Your application has been received. We will be in touch if your profile is a match.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto h-full font-glacial">
            <h2 className="text-3xl font-lacquer text-center mb-6">Join Our Team</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <Input name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleInputChange} required className="input rounded-none"/>
                <Input name="currentTitle" placeholder="Current Title" value={formData.currentTitle} onChange={handleInputChange} className="input rounded-none"/>
                
                <div>
                    <Input name="portfolioLink" type="url" placeholder="Portfolio Website" value={formData.portfolioLink} onChange={handleInputChange} className="input rounded-none"/>
                    {errors.portfolioLink && <p className="text-yellow-400 text-xs mt-1">{errors.portfolioLink}</p>}
                </div>
                <div>
                     <Input name="linkedinHandle" placeholder="LinkedIn Profile" value={formData.linkedinHandle} onChange={handleInputChange} className="input rounded-none"/>
                     {errors.linkedinHandle && <p className="text-yellow-400 text-xs mt-1">{errors.linkedinHandle}</p>}
                </div>

                <div className="md:col-span-1">
                     <Input name="instagramHandle" placeholder="Instagram" value={formData.instagramHandle} onChange={handleInputChange} className="input rounded-none"/>
                </div>

                <div className="md:col-span-2 grid md:grid-cols-2 gap-6 items-start">
                    <div className="space-y-2">
                         <div className="relative flex flex-col items-center justify-center w-full p-4 border-2 border-dashed rounded-lg border-gray-600 hover:border-gray-400 transition-colors">
                            <UploadCloud className="w-8 h-8 text-gray-400 mb-2"/>
                            <p className="text-sm text-gray-400">{resumeFile ? resumeFile.name : 'Drag & drop or click to upload resume'}</p>
                            <Input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required/>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <RadioGroup name="applyingFor" value={formData.applyingFor} onValueChange={(val) => setFormData(p => ({ ...p, applyingFor: val }))} className="flex flex-col space-y-2 pt-2">
                            {ROLES.map(role => (
                                <div key={role} className="flex items-center">
                                    <RadioGroupItem value={role} id={role} className="border-white text-white"/>
                                    <Label htmlFor={role} className="ml-3 capitalize cursor-pointer">{role}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>
                </div>
            </div>
            <Button type="submit" disabled={isLoading} className="w-full h-12 text-lg uppercase bg-white text-black hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-shadow rounded-none">
                {isLoading ? <Loader2 className="animate-spin" /> : 'Submit Application'}
            </Button>
        </form>
    );
}