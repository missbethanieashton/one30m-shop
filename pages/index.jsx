import Layout from "./Layout.jsx";

import VendorDashboard from "./VendorDashboard";

import AdminDashboard from "./AdminDashboard";

import Shop from "./Shop";

import ProductDetail from "./ProductDetail";

import Cart from "./Cart";

import Wishlist from "./Wishlist";

import Profile from "./Profile";

import CategoryPage from "./CategoryPage";

import ShopAll from "./ShopAll";

import AdminCategories from "./AdminCategories";

import DesignerDirectory from "./DesignerDirectory";

import VendorInventory from "./VendorInventory";

import VendorSettings from "./VendorSettings";

import VendorContract from "./VendorContract";

import VendorBilling from "./VendorBilling";

import VendorCustomers from "./VendorCustomers";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    VendorDashboard: VendorDashboard,
    
    AdminDashboard: AdminDashboard,
    
    Shop: Shop,
    
    ProductDetail: ProductDetail,
    
    Cart: Cart,
    
    Wishlist: Wishlist,
    
    Profile: Profile,
    
    CategoryPage: CategoryPage,
    
    ShopAll: ShopAll,
    
    AdminCategories: AdminCategories,
    
    DesignerDirectory: DesignerDirectory,
    
    VendorInventory: VendorInventory,
    
    VendorSettings: VendorSettings,
    
    VendorContract: VendorContract,
    
    VendorBilling: VendorBilling,
    
    VendorCustomers: VendorCustomers,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<VendorDashboard />} />
                
                
                <Route path="/VendorDashboard" element={<VendorDashboard />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/Shop" element={<Shop />} />
                
                <Route path="/ProductDetail" element={<ProductDetail />} />
                
                <Route path="/Cart" element={<Cart />} />
                
                <Route path="/Wishlist" element={<Wishlist />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/CategoryPage" element={<CategoryPage />} />
                
                <Route path="/ShopAll" element={<ShopAll />} />
                
                <Route path="/AdminCategories" element={<AdminCategories />} />
                
                <Route path="/DesignerDirectory" element={<DesignerDirectory />} />
                
                <Route path="/VendorInventory" element={<VendorInventory />} />
                
                <Route path="/VendorSettings" element={<VendorSettings />} />
                
                <Route path="/VendorContract" element={<VendorContract />} />
                
                <Route path="/VendorBilling" element={<VendorBilling />} />
                
                <Route path="/VendorCustomers" element={<VendorCustomers />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}