
import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { sub, format, parseISO, startOfMonth } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const VendorDashboardLoader = () => (
    <div className="space-y-8">
        <Skeleton className="h-10 w-64 rounded-none" />
        <div className="grid md:grid-cols-3 gap-8">
            <Skeleton className="h-28 w-full rounded-none" />
            <Skeleton className="h-28 w-full rounded-none" />
            <Skeleton className="h-28 w-full rounded-none" />
        </div>
        <Skeleton className="h-96 w-full rounded-none" />
        <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-80 w-full rounded-none" />
            <Skeleton className="h-80 w-full rounded-none" />
        </div>
    </div>
);

const kpiData = [
    { title: 'Total Sales', value: '0' },
    { title: 'Total Revenue', value: '$0.00' },
    { title: 'Avg. Order Value', value: '$0.00' }
];

export default function VendorDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
    onError: () => base44.auth.redirectToLogin(),
  });

  const vendorId = user?.id; // Use user.id for filtering

  const { data: sales, isLoading: isLoadingSales } = useQuery({
    queryKey: ['vendorSales', vendorId],
    queryFn: () => base44.entities.Sale.filter({ vendorId }), // Assuming Sale entity has vendorId
    enabled: !!vendorId,
    initialData: []
  });

  const processedData = useMemo(() => {
    if (!sales || sales.length === 0) return { kpis: kpiData, chartData: [] };

    const now = new Date();
    const timeframeMap = {
        '7d': sub(now, { days: 7 }),
        '30d': sub(now, { days: 30 }),
        '90d': sub(now, { days: 90 }),
        '1y': sub(now, { years: 1 }),
    };
    const startDate = timeframeMap[timeframe] || sub(now, { years: 10 }); // Default to a long time ago for safety

    const filteredSales = sales.filter(s => parseISO(s.saleDate) >= startDate);
    
    const totalSales = filteredSales.length;
    const totalRevenue = filteredSales.reduce((sum, s) => sum + s.amount, 0);
    const avgOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

    const newKpis = [
        { title: 'Total Sales', value: totalSales.toLocaleString() },
        { title: 'Total Revenue', value: `€${totalRevenue.toFixed(2)}` },
        { title: 'Avg. Order Value', value: `€${avgOrderValue.toFixed(2)}` }
    ];

    let grouper, formatter;
    if (timeframe === '7d' || timeframe === '30d') {
        grouper = (date) => format(date, 'yyyy-MM-dd');
        formatter = (dateStr) => format(parseISO(dateStr), 'MMM d');
    } else { // 90d or 1y
        grouper = (date) => format(startOfMonth(date), 'yyyy-MM-01');
        formatter = (dateStr) => format(parseISO(dateStr), 'MMM yyyy');
    }

    const groupedSales = filteredSales.reduce((acc, sale) => {
        const key = grouper(parseISO(sale.saleDate));
        if (!acc[key]) {
            acc[key] = { revenue: 0, sales: 0 };
        }
        acc[key].revenue += sale.amount;
        acc[key].sales += 1;
        return acc;
    }, {});
    
    const chartData = Object.entries(groupedSales)
        .map(([date, data]) => ({
            name: formatter(date),
            Revenue: data.revenue,
            Sales: data.sales,
        }))
        .sort((a, b) => new Date(a.name) - new Date(b.name));


    return { kpis: newKpis, chartData };
  }, [sales, timeframe]);
  
  if (isLoadingUser || isLoadingSales) {
    return <VendorDashboardLoader />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col">
        <h1 className="text-3xl font-lacquer">DASHBOARD</h1>
        <p className="text-lg text-gray-400 font-glacial mt-2">Welcome, {user?.vendorContactFirstName || 'Valued Partner'}</p>
        <p className="text-2xl font-glacial uppercase tracking-widest mt-1">{user?.brandName}</p>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {processedData.kpis.map(kpi => (
              <Card key={kpi.title} className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                  <CardHeader>
                      <CardTitle className="text-base font-normal text-gray-400">{kpi.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-4xl font-bold">{kpi.value}</p>
                  </CardContent>
              </Card>
          ))}
      </div>
      
      <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
        <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle>Sales Performance</CardTitle>
            <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger className="w-[180px] bg-transparent border-gray-600 rounded-none"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#19072c] border-[#2a104f] text-white rounded-none">
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                    <SelectItem value="30d">Last 30 Days</SelectItem>
                    <SelectItem value="90d">Last 90 Days</SelectItem>
                    <SelectItem value="1y">Last Year</SelectItem>
                </SelectContent>
            </Select>
        </CardHeader>
        <CardContent className="h-96">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processedData.chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis yAxisId="left" orientation="left" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `€${value}`} />
                    <YAxis yAxisId="right" orientation="right" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#19072c', border: '1px solid #2a104f' }} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="Revenue" fill="#8884d8" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="Sales" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader><CardTitle>Customer Demographics (by Origin)</CardTitle></CardHeader>
                <CardContent className="h-64 flex items-center justify-center text-gray-500">
                    Data Not Available
                </CardContent>
            </Card>
            <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
                <CardHeader><CardTitle>New vs. Returning Customers</CardTitle></CardHeader>
                <CardContent className="h-64 flex items-center justify-center text-gray-500">
                    Data Not Available
                </CardContent>
            </Card>
        </div>
         <Card className="bg-[#19072c]/50 border-[#2a104f] rounded-none">
            <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle>Export Customer Data</CardTitle>
                <Button disabled>Export as CSV</Button>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-gray-500">Export a list of customers who have purchased your products. This feature is coming soon.</p>
            </CardContent>
        </Card>
    </div>
  );
}
