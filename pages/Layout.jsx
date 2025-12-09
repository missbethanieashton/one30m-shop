

import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from "@/utils";
import Header from './components/shared/Header';
import GalaxyBackground from './components/shared/GalaxyBackground';
import ProfileCompletionModal from "./components/profile/ProfileCompletionModal";
import MobileMenu from './components/shared/MobileMenu';
import FooterModal from './components/shared/FooterModal';
import CareersForm from './components/forms/CareersForm';
import ModalContentView from './components/shared/ModalContentView';
import ModalCarousel from './components/shared/ModalCarousel';
import BrandApplicationView from "./components/shared/BrandApplicationView";
import AffiliateRegistrationView from "./components/shared/AffiliateRegistrationView";
import VendorLayout from "./components/vendor/VendorLayout"; // Import the new VendorLayout

const FooterSection = ({ title, links, onLinkClick }) => (
  <div>
    <h3 className="text-sm font-semibold tracking-wider uppercase text-gray-400 mb-4">{title}</h3>
    <ul className="space-y-2 font-glacial">
      {links.map((link) => (
        <li key={link.name}>
          {link.href ? (
             <Link to={link.href} className="text-gray-300 hover:text-white transition-colors duration-200 text-sm">
                {link.name}
             </Link>
          ) : (
            <button onClick={() => onLinkClick(link.id)} className="text-gray-300 hover:text-white transition-colors duration-200 text-sm text-left">
              {link.name}
            </button>
          )}
        </li>
      ))}
    </ul>
  </div>
);


export default function Layout({ children }) {
  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list(),
    initialData: []
  });

  const { data: cartItems } = useQuery({
    queryKey: ['cartItems'],
    queryFn: async () => {
        try {
            // Only fetch if user is authenticated
            if(await base44.auth.isAuthenticated()) {
                const user = await base44.auth.me();
                return base44.entities.CartItem.filter({ created_by: user.email });
            }
            return [];
        } catch(e) {
            return [];
        }
    },
    initialData: []
  });
  
  const { data: user, status } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
        try {
            if (await base44.auth.isAuthenticated()) {
                return await base44.auth.me();
            }
        } catch(e) {
            return null;
        }
        return null;
    },
    retry: false,
  });

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isJiggling, setIsJiggling] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFooterModalOpen, setIsFooterModalOpen] = useState(false);
  const [modalContentKey, setModalContentKey] = useState(null);
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState('');

  useEffect(() => {
    // Show modal if user is logged in but hasn't filled out their first name.
    if (status === 'success' && user && !user.firstName) {
        setIsProfileModalOpen(true);
    }
  }, [user, status]);

  useEffect(() => {
    // Set a default title for the main application layout.
    // When VendorLayout is rendered, it should handle its own document title.
    document.title = "ONE30M - Fashion & Culture";
  }, []);

  const fullText = "Our community can pre-order straight from Paris Fashion Week runways, access events, and listen to our podcast.";
  const placeholderFullText = "enter email to join";
  
  const handleMusicToggle = () => {
    setIsMusicPlaying(!isMusicPlaying);
    setIsJiggling(true);
    setTimeout(() => setIsJiggling(false), 500);
  };

  const handleFooterLinkClick = (key) => {
    setModalContentKey(key);
    setIsFooterModalOpen(true);
  };

  const companyLinks = [
      { name: "Story", id: "story" },
      { name: "Verified Ethical", id: "ethical" },
      { name: "Mission Driven", id: "mission" },
      { name: "Brand Application", id: "application" },
      { name: "Affiliates", id: "affiliate" },
      { name: "Vendors", href: createPageUrl('VendorDashboard') },
      { name: "Careers", id: "careers" },
  ];

  const customerLinks = [
      { name: "My Account", href: createPageUrl('Profile') },
      { name: "Giving Back", id: "giving" },
      { name: "Shipping", id: "shipping" },
      { name: "Terms + Conditions", id: "terms" },
      { name: "Returns", id: "returns" },
      { name: "Privacy Policy", id: "privacy" },
      { name: "Cookie Policy", id: "cookie" },
      { name: "Contact Support", id: "support" },
  ];
  
  const modalData = {
    story: {
      title: 'Our Story',
      content: 'ONE30M is a cause-led digital gallery and creative studio, curating fashion, automotive, and travel content from global Fashion Weeks to your screen. We connect our community with verified ethical brands and empower indie designers through technology.',
      imageUrl: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/efda4e321_Screenshot2025-10-16at91540PM.png'
    },
    ethical: {
      title: 'Verified Ethical',
      content: 'Every brand on our platform undergoes a rigorous verification process to ensure they meet our high standards for ethical production, sustainability, and social responsibility. We believe in fashion that feels good, inside and out.',
      imageUrl: 'https://images.unsplash.com/photo-1594938384213-7b54133c53b6?q=80&w=3464&auto=format&fit=crop'
    },
    mission: {
      title: 'Mission Driven',
      content: 'Our mission is to build a more equitable and sustainable future for fashion. A portion of every purchase contributes to our Giving Back fund, supporting education for women and girls in underserved communities globally.',
      imageUrl: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=3456&auto=format&fit=crop'
    },
    application: {
      title: 'Brand Application',
      content: 'Are you an emerging designer or ethical brand looking to join a global community? We invite you to apply to be featured on ONE30M. \n\nContact us at: hello@one30m.com',
      imageUrl: 'https://images.unsplash.com/photo-1557762121-765f949ec3d9?q=80&w=3249&auto=format&fit=crop'
    },
    giving: {
      title: 'Giving Back',
      content: 'Your purchases make a difference. We partner with leading non-profits to fund educational programs, providing resources and opportunities that empower the next generation of female leaders.',
      imageUrl: 'https://images.unsplash.com/photo-1498429072022-15a0a52146ca?q=80&w=3540&auto=format&fit=crop'
    },
    support: {
      title: 'Contact Support',
      content: 'Need help? Our customer support team is here for you. \n\nFor order inquiries, style advice, or any other questions, please reach out to us at: orders@one30m.com',
      imageUrl: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/9649b1772_FaveTeam.jpg'
    },
    shipping: {
        title: 'Shipping',
        content: 'We offer global shipping. Rates and times vary by destination. All orders are processed within 2 business days. Express options are available at checkout. You will receive a tracking number once your order has shipped.',
        imageUrl: 'https://images.unsplash.com/photo-1587145742833-356244a037b5?q=80&w=3540&auto=format&fit=crop'
    },
    terms: {
        title: 'Terms + Conditions',
        content: 'By using our site, you agree to our terms. All content is our property. We are not liable for inaccuracies or errors. We reserve the right to refuse service. Prices are subject to change. For full terms, please contact our legal department.',
        imageUrl: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?q=80&w=3540&auto=format&fit=crop'
    },
    returns: {
        title: 'Returns',
        content: 'We accept returns on unworn items with original tags within 30 days of purchase. Please use our online portal to initiate a return. Refunds will be processed to the original payment method within 5-7 business days of receipt.',
        imageUrl: 'https://images.unsplash.com/photo-1555529771-83c03c545062?q=80&w=3540&auto=format&fit=crop'
    },
    privacy: {
        title: 'Privacy Policy',
        content: 'We respect your privacy. We collect data to process orders and improve our service. We do not sell your information to third parties. You can opt-out of marketing communications at any time. Our site uses cookies to enhance user experience.',
        imageUrl: 'https://images.unsplash.com/photo-1558522195-e1a0a52146ca?q=80&w=3540&auto=format&fit=crop'
    },
    cookie: {
        title: 'Cookie Policy',
        content: 'This site uses cookies to provide a better experience. Essential cookies are required for site functionality. Analytics cookies help us understand traffic. Marketing cookies are used for personalizing ads. You can manage your cookie preferences in your browser settings.',
        imageUrl: 'https://images.unsplash.com/photo-1582094354228-a232a58a743b?q=80&w=3333&auto=format&fit=crop'
    }
  };

  const companyCarouselKeys = ['story', 'ethical', 'mission'];
  const companyCarouselSlides = companyCarouselKeys.map(key => modalData[key]);
  const isCompanyCarouselKey = companyCarouselKeys.includes(modalContentKey);

  const customerCarouselKeys = ['giving', 'shipping', 'terms', 'returns', 'privacy', 'cookie', 'support'];
  const customerCarouselSlides = customerCarouselKeys.map(key => modalData[key]);
  const isCustomerCarouselKey = customerCarouselKeys.includes(modalContentKey);

  // If the user is a vendor, render the VendorLayout instead of the main layout
  if (user && user.accountType === 'vendor') {
    return <VendorLayout>{children}</VendorLayout>;
  }

  return (
    <div className="bg-[#0c0317] text-gray-200 font-sans min-h-screen flex flex-col">
      <style jsx global>{`
        @import url('https://fonts.cdnfonts.com/css/glacial-indifference');
        @import url('https://fonts.googleapis.com/css2?family=Lacquer&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime&display=swap');
        
        body {
          background: linear-gradient(to bottom right, #0c0317, #19072c);
          color: #E5E7EB;
          font-family: 'Glacial Indifference', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .font-lacquer { font-family: 'Lacquer', cursive; }
        .font-glacial { font-family: 'Glacial Indifference', sans-serif; }
        .font-courier { font-family: 'Courier Prime', monospace; }

        h1, h2, h3, h4, h5, h6 {
            letter-spacing: -0.025em;
        }

        button {
          font-family: 'Glacial Indifference', sans-serif !important;
        }
        
        .card, .input, .btn, .thumbnail, .select-trigger {
          border-radius: 0px !important;
        }
        
        /* Mobile Overrides */
        @media (max-width: 768px) {
          .input-mobile { border-radius: 30px !important; }
          .btn-mobile { border-radius: 50px !important; }
          .thumbnail-mobile { border-radius: 0px !important; }
        }

        @keyframes jiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-15deg); }
          50% { transform: rotate(15deg); }
          75% { transform: rotate(-10deg); }
        }

        .jiggle {
          animation: jiggle 0.5s ease-in-out;
        }
      `}</style>
      <Header allProducts={products} cartCount={cartItems.length} onMusicToggle={handleMusicToggle} isJiggling={isJiggling} onMenuToggle={() => setIsMenuOpen(true)} />
      
      {user && <ProfileCompletionModal user={user} isOpen={isProfileModalOpen} setIsOpen={setIsProfileModalOpen} />}
      <main className="flex-grow">{children}</main>
      <footer className="w-full bg-transparent border-t border-[#2a104f] pt-8 pb-12 overflow-hidden relative">
          <GalaxyBackground />
          <div className="relative z-10 container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="md:col-span-1">
                <FooterSection title="Company" links={companyLinks} onLinkClick={handleFooterLinkClick} />
              </div>
              <div className="md:col-span-1">
                <FooterSection title="Customer" links={customerLinks} onLinkClick={handleFooterLinkClick} />
              </div>
              <div className="col-span-2 md:col-span-2 flex flex-col items-start md:items-end">
                   <form className="w-full max-w-sm text-right">
                        <div className="relative w-full">
                            <img 
                                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/d03f1f92a_blacktape.png" 
                                alt="email background" 
                                className="w-full h-auto pointer-events-none"
                                style={{ clipPath: 'inset(25% 0 25% 0)' }}
                            />
                            <input 
                                type="email" 
                                placeholder={placeholderFullText} 
                                className="font-courier absolute inset-0 w-full h-full bg-transparent border-none text-white placeholder-white focus:ring-0 text-center tracking-wider"
                            />
                        </div>
                        <div className="bg-black p-4 w-full max-w-sm">
                           <p className="text-sm text-gray-300 h-auto min-h-[6rem]">Our community can pre-order straight from Paris Fashion Week runways, access events, and listen to our podcast.</p>
                        </div>
                        <button type="submit" className="bg-transparent text-white mt-4 tracking-widest uppercase text-sm hover:opacity-75 transition-opacity">
                              Submit
                          </button>
                     </form>
              </div>
          </div>
          <div className="relative z-10 container mx-auto px-4 mt-12 border-t border-[#2a104f] pt-8 flex justify-between items-center">
              <p className="text-sm text-gray-500">&copy; 2025 ONE30M LLC. All Rights Reserved.</p>
          </div>
      </footer>

      <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} isMusicPlaying={isMusicPlaying} onMusicToggle={handleMusicToggle} isJiggling={isJiggling} />
      
      <FooterModal isOpen={isFooterModalOpen} onClose={() => { setIsFooterModalOpen(false); setModalContentKey(null); }}>
        {modalContentKey === 'careers' ? (
          <CareersForm />
        ) : modalContentKey === 'application' ? (
          <BrandApplicationView />
        ) : modalContentKey === 'affiliate' ? (
          <AffiliateRegistrationView />
        ) : isCompanyCarouselKey ? (
          <ModalCarousel slides={companyCarouselSlides} initialSlideIndex={companyCarouselKeys.indexOf(modalContentKey)} />
        ) : isCustomerCarouselKey ? (
          <ModalCarousel slides={customerCarouselSlides} initialSlideIndex={customerCarouselKeys.indexOf(modalContentKey)} />
        ) : (
          modalContentKey && modalData[modalContentKey] && (
            <ModalContentView
              title={modalData[modalContentKey].title}
              content={modalData[modalContentKey].content}
              imageUrl={modalData[modalContentKey].imageUrl}
            />
          )
        )}
      </FooterModal>
    </div>
  );
}

