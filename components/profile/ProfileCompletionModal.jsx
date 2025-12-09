
import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { countries } from '@/components/data/countries';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProfileCompletionModal({ user, isOpen, setIsOpen }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    country: '',
    email: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        country: user.country || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const updateUserMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setIsOpen(false);
    },
    onError: (error) => {
      alert(`Failed to update profile: ${error.message}`);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.country || !formData.email) {
      alert('Please fill out all fields.');
      return;
    }
    const { email, ...updateData } = formData;
    updateUserMutation.mutate(updateData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <AnimatePresence>
            {isOpen &&
      <motion.div
        className="fixed bottom-0 md:bottom-5 right-0 md:right-5 left-0 md:left-auto w-full md:w-[30%] h-auto md:h-auto bg-black/90 text-white z-50 rounded-none md:rounded-lg border-none font-glacial"
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}>

                    <button onClick={() => setIsOpen(false)} className="absolute top-6 right-6 text-white z-10 hover:opacity-75 transition-opacity">
                        <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/6df069398_IconographyIcons.png" alt="Close" className="w-8 h-8 filter invert" />
                    </button>
                    <div className="p-8 rounded-none space-y-6">
                        <h2 className="text-2xl font-bold uppercase">We would love you to join our cause</h2>
                        <p className="text-gray-300 text-sm">
                            Enjoy a personalized experience shopping with us, and see how your purchases help solve female illiteracy and support independent luxury brands.
                        </p>
                        
                        <form onSubmit={handleSubmit} className="rounded-none space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                 <Input
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="First Name" className="bg-white/10 text-white px-3 py-2 text-base rounded-none flex h-10 w-full border ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm border-white/20 placeholder:text-gray-400 focus:ring-white focus:border-white" />


                                <Input
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Last Name" className="bg-white/10 text-white px-3 py-2 text-base rounded-none flex h-10 w-full border ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm border-white/20 placeholder:text-gray-400 focus:ring-white focus:border-white" />


                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                placeholder="Email"
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:ring-white focus:border-white disabled:opacity-70"
                disabled />

                                <Select name="country" value={formData.country} onValueChange={(val) => setFormData((prev) => ({ ...prev, country: val }))}>
                                    <SelectTrigger className="bg-white/10 text-white px-3 py-2 text-sm rounded-none flex h-10 w-full items-center justify-between border ring-offset-background focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1 border-white/20 placeholder:text-gray-400 focus:ring-white focus:border-white">
                                        <SelectValue placeholder="Country of Origin" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-black border-gray-700 text-white max-h-60">
                                        {countries.map((c) => <SelectItem key={c.code} value={c.name} className="focus:bg-gray-700">{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <Button
              type="submit" className="bg-transparent text-white px-8 py-3 text-lg font-bold uppercase rounded-none inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 w-full border border-white transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] h-auto"

              disabled={updateUserMutation.isLoading}>

                                {updateUserMutation.isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Submit"}
                            </Button>
                        </form>
                    </div>
                </motion.div>
      }
        </AnimatePresence>);

}
