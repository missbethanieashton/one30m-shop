
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Package, Settings, FileText, BarChart2, LogOut, Users, DollarSign } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const NavLink = ({ to, icon: Icon, children }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                isActive 
                ? 'bg-white/10 text-white' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
        >
            <Icon className="w-5 h-5 mr-3" />
            <span>{children}</span>
        </Link>
    );
};

export default function VendorLayout({ children }) {
    const handleLogout = () => {
        base44.auth.logout();
    };

    return (
        <div className="flex min-h-screen bg-[#0c0317] text-white font-glacial">
            <aside className="w-64 bg-[#19072c]/50 p-4 border-r border-[#2a104f] flex flex-col">
                <div className="mb-8">
                     <Link to={createPageUrl('Shop')}>
                        <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/00e2d8485_ONE30MLogoW.png" alt="ONE30M Logo" className="h-24 w-auto mx-auto"/>
                    </Link>
                </div>
                <nav className="flex-grow space-y-2">
                    <NavLink to={createPageUrl('VendorDashboard')} icon={BarChart2}>Analytics</NavLink>
                    <NavLink to={createPageUrl('VendorInventory')} icon={Package}>Inventory</NavLink>
                    <NavLink to={createPageUrl('VendorCustomers')} icon={Users}>Customers</NavLink>
                    <NavLink to={createPageUrl('VendorBilling')} icon={DollarSign}>Billing</NavLink>
                    <NavLink to={createPageUrl('VendorSettings')} icon={Settings}>Settings</NavLink>
                    <NavLink to={createPageUrl('VendorContract')} icon={FileText}>Contract</NavLink>
                </nav>
                <div className="mt-auto">
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-md text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
            <main className="flex-grow py-8 px-5 overflow-auto">
                {children}
            </main>
        </div>
    );
}
