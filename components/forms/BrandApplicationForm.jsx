import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, CheckCircle, ChevronDown } from 'lucide-react';
import { countries } from '@/components/data/countries';
import { countryPhoneCodes } from '@/components/data/countryPhoneCodes';

const MAIN_CATEGORIES = ["Clothing", "Bags", "Jewelry", "Accessories", "Footwear", "Skincare", "Wellness"];
const APPLICATION_TYPES = ["CREATOR SHOWROOM (Paris)", "SOCIAL MEDIA + SHOWROOM (France)", "WHOLESALE + SHOWROOM (Mediterranean)"];

const FormInput = (props) => (
    <Input {...props} className="bg-transparent border-0 border-b border-white/50 rounded-none text-white placeholder:text-gray-400 focus:ring-0 focus:border-b-white" />
);

const FormTextarea = (props) => (
    <Textarea {...props} className="bg-transparent border-0 border-b border-white/50 rounded-none text-white placeholder:text-gray-400 focus:ring-0 focus:border-b-white h-auto" />
);

export default function BrandApplicationForm() {
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', whatsappNumber: '', website: '', instagram: '',
        brandName: '', yearFounded: '', countryOfOrigin: '', mainCategory: '',
        companyAddress: '', latestCollectionLink: '', applicationType: ''
    });
    const [whatsappCountry, setWhatsappCountry] = useState(countryPhoneCodes.find(c => c.code === 'US'));
    const [errors, setErrors] = useState({});
    const [isSubmitted, setIsSubmitted] = useState(false);

    const applicationMutation = useMutation({
        mutationFn: (data) => base44.entities.BrandApplication.create(data),
        onSuccess: () => setIsSubmitted(true),
        onError: (err) => alert(`Submission failed: ${err.message}`),
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(p => ({ ...p, [name]: value }));
        if (errors[name]) setErrors(p => ({ ...p, [name]: null }));
    };

    const validate = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (formData.email && !emailRegex.test(formData.email)) {
            newErrors.email = "Please enter a valid email address.";
        }
        const urlRegex = /^(https?:\/\/)?(www\.)?instagram\.com\/.+/;
        if (formData.instagram && !urlRegex.test(formData.instagram)) {
            newErrors.instagram = "Please enter a valid Instagram URL.";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        
        const fullWhatsapp = `${whatsappCountry.dial_code} ${formData.whatsappNumber}`;
        applicationMutation.mutate({ ...formData, whatsapp: fullWhatsapp });
    };

    if (isSubmitted) {
        return (
            <div className="text-center p-8 flex flex-col items-center justify-center h-full text-white font-glacial">
                <CheckCircle className="w-16 h-16 text-green-400 mb-6" />
                <h2 className="text-2xl font-bold mb-3">APPLICATION RECEIVED</h2>
                <p className="text-gray-300">Thank you for your interest. Our team will review your submission and be in touch if your brand is a good fit for our concept showroom.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto h-full text-white font-glacial">
            <div className="text-center">
                <h2 className="text-2xl font-bold uppercase tracking-wider">Paris Concept Showroom Membership</h2>
                <p className="text-lg uppercase">Application Form</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <FormInput name="firstName" placeholder="NAME" value={formData.firstName} onChange={handleInputChange} required />
                <FormInput name="lastName" placeholder="SURNAME" value={formData.lastName} onChange={handleInputChange} required />
                <div>
                    <FormInput name="email" type="email" placeholder="EMAIL" value={formData.email} onChange={handleInputChange} required />
                    {errors.email && <p className="text-yellow-400 text-xs mt-1">{errors.email}</p>}
                </div>
                 <div className="flex items-end border-b border-white/50">
                    <Select value={whatsappCountry.code} onValueChange={(code) => setWhatsappCountry(countryPhoneCodes.find(c => c.code === code))}>
                        <SelectTrigger className="bg-transparent border-0 rounded-none w-28 focus:ring-0">
                            <SelectValue>
                                <span className="mr-2">{whatsappCountry.flag}</span>
                                {whatsappCountry.dial_code}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="bg-black border-gray-700 text-white max-h-60">
                            {countryPhoneCodes.map(c => <SelectItem key={c.code} value={c.code} className="focus:bg-gray-700">
                               <span className="mr-2">{c.flag}</span> {c.name} ({c.dial_code})
                            </SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormInput name="whatsappNumber" placeholder="WHATSAPP" value={formData.whatsappNumber} onChange={handleInputChange} className="flex-grow !border-0" />
                </div>
                <FormInput name="website" placeholder="WEBSITE" value={formData.website} onChange={handleInputChange} />
                <div>
                    <FormInput name="instagram" placeholder="INSTAGRAM @" value={formData.instagram} onChange={handleInputChange} />
                     {errors.instagram && <p className="text-yellow-400 text-xs mt-1">{errors.instagram}</p>}
                </div>
                <FormInput name="brandName" placeholder="BRAND NAME" value={formData.brandName} onChange={handleInputChange} required />
                <FormInput name="yearFounded" type="number" placeholder="YEAR FOUNDED" value={formData.yearFounded} onChange={handleInputChange} />
                
                <Select name="countryOfOrigin" value={formData.countryOfOrigin} onValueChange={(val) => setFormData(p => ({ ...p, countryOfOrigin: val }))}>
                    <SelectTrigger className="bg-transparent border-0 border-b border-white/50 rounded-none text-white placeholder:text-gray-400 h-10 w-full focus:ring-0">
                        <SelectValue placeholder="COUNTRY OF ORIGIN" />
                    </SelectTrigger>
                    <SelectContent className="bg-black border-gray-700 text-white max-h-60">
                        {countries.map((c) => <SelectItem key={c.code} value={c.name} className="focus:bg-gray-700">{c.name}</SelectItem>)}
                    </SelectContent>
                </Select>

                <div className="md:col-span-2">
                     <FormTextarea name="companyAddress" placeholder="COMPANY ADDRESS (required for a contract)" value={formData.companyAddress} onChange={handleInputChange} required />
                </div>
                <div className="md:col-span-2">
                    <FormInput name="latestCollectionLink" placeholder="LINK TO YOUR LATEST COLLECTION" value={formData.latestCollectionLink} onChange={handleInputChange} />
                </div>

                <div className="md:col-span-2 space-y-3">
                    <Label className="text-sm">MAIN CATEGORY</Label>
                    <RadioGroup name="mainCategory" value={formData.mainCategory} onValueChange={(v) => setFormData(p => ({...p, mainCategory: v}))} className="flex flex-wrap gap-x-4 gap-y-2">
                        {MAIN_CATEGORIES.map(cat => (
                            <div key={cat} className="flex items-center">
                                <RadioGroupItem value={cat} id={`cat-${cat}`} className="border-white text-white"/>
                                <Label htmlFor={`cat-${cat}`} className="ml-2 cursor-pointer font-normal">{cat}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>

                <div className="md:col-span-2 space-y-3">
                    <Label className="text-sm">I WOULD LIKE TO APPLY FOR</Label>
                    <RadioGroup name="applicationType" value={formData.applicationType} onValueChange={(v) => setFormData(p => ({...p, applicationType: v}))} className="space-y-2">
                        {APPLICATION_TYPES.map(type => (
                            <div key={type} className="flex items-center">
                                <RadioGroupItem value={type} id={`type-${type}`} className="border-white text-white"/>
                                <Label htmlFor={`type-${type}`} className="ml-2 cursor-pointer font-normal">{type}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
            </div>
            <Button type="submit" disabled={applicationMutation.isLoading} className="w-full h-12 text-lg uppercase bg-transparent border border-white text-white hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-all rounded-none">
                {applicationMutation.isLoading ? <Loader2 className="animate-spin" /> : 'Submit Application'}
            </Button>
        </form>
    );
}