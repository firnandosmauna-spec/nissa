import React, { useState, useMemo } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import { CATEGORY_COLORS } from '@/types/transaction';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, format, subDays, eachDayOfInterval } from 'date-fns';

type DateRange = 'today' | 'week' | 'month' | 'all';

const Reports: React.FC = () => {
  const { transactions } = useTransactions();
  const [dateRange, setDateRange] = useState<DateRange>('week');

  const getDateRangeInterval = () => {
    const now = new Date();
    switch (dateRange) {
      case 'today':
        return { start: new Date(now.setHours(0, 0, 0, 0)), end: new Date(now.setHours(23, 59, 59, 999)) };
      case 'week':
        return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'all':
        return { start: new Date(0), end: new Date() };
    }
  };

  const filteredTransactions = useMemo(() => {
    const interval = getDateRangeInterval();
    return transactions.filter((t) =>
      isWithinInterval(new Date(t.date), interval)
    );
  }, [transactions, dateRange]);

  // Category Distribution Data
  const categoryData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    
    filteredTransactions.forEach((t) => {
      if (!categoryTotals[t.category]) {
        categoryTotals[t.category] = 0;
      }
      categoryTotals[t.category] += t.amount;
    });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name as keyof typeof CATEGORY_COLORS],
    }));
  }, [filteredTransactions]);

  // Daily Trend Data (for week/month view)
  const trendData = useMemo(() => {
    if (dateRange === 'today') return [];
    
    const interval = getDateRangeInterval();
    const days = eachDayOfInterval(interval);
    
    return days.map((day) => {
      const dayTransactions = filteredTransactions.filter((t) => {
        const tDate = new Date(t.date);
        return tDate.toDateString() === day.toDateString();
      });

      const cashIn = dayTransactions
        .filter((t) => t.type === 'cash-in')
        .reduce((sum, t) => sum + t.amount, 0);

      const cashOut = dayTransactions
        .filter((t) => t.type === 'cash-out')
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        date: format(day, dateRange === 'month' ? 'MMM dd' : 'EEE'),
        cashIn,
        cashOut,
      };
    });
  }, [filteredTransactions, dateRange]);

  // Summary Stats
  const totalCashIn = useMemo(
    () => filteredTransactions.filter((t) => t.type === 'cash-in').reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions]
  );

  const totalCashOut = useMemo(
    () => filteredTransactions.filter((t) => t.type === 'cash-out').reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions]
  );

  const netBalance = totalCashIn - totalCashOut;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleExport = () => {
    const reportData = {
      dateRange,
      period: `${format(getDateRangeInterval().start, 'MMM dd, yyyy')} - ${format(getDateRangeInterval().end, 'MMM dd, yyyy')}`,
      totalCashIn,
      totalCashOut,
      netBalance,
      transactionCount: filteredTransactions.length,
      categoryBreakdown: categoryData,
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cash-flow-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-display font-bold text-[#f5f1e8]">Reports</h1>
          <p className="text-[#64748b]">Visual breakdown of your financial activity</p>
        </div>
        
        <Button
          onClick={handleExport}
          className="bg-[#10b981] hover:bg-[#059669] text-[#f5f1e8]"
        >
          <Download size={18} className="mr-2" />
          Export Report
        </Button>
      </div>

      {/* Date Range Filter */}
      <div className="bg-[#252930] rounded-xl p-4 border border-[#2d3238]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[#f5f1e8]">
            <Calendar size={18} />
            <span className="font-semibold">Date Range:</span>
          </div>
          <Select value={dateRange} onValueChange={(value) => setDateRange(value as DateRange)}>
            <SelectTrigger className="w-[200px] bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] focus:border-[#10b981] focus:ring-[#10b981]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#252930] border-[#2d3238]">
              <SelectItem value="today" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                Today
              </SelectItem>
              <SelectItem value="week" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                This Week
              </SelectItem>
              <SelectItem value="month" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                This Month
              </SelectItem>
              <SelectItem value="all" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                All Time
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#10b981]/10 to-transparent rounded-xl p-6 border border-[#10b981]/20"
        >
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="text-[#10b981]" size={20} />
            <h3 className="text-[#64748b] font-semibold">Total Cash In</h3>
          </div>
          <p className="text-4xl font-display font-bold text-[#10b981]">
            {formatCurrency(totalCashIn)}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-br from-[#ef4444]/10 to-transparent rounded-xl p-6 border border-[#ef4444]/20"
        >
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="text-[#ef4444]" size={20} />
            <h3 className="text-[#64748b] font-semibold">Total Cash Out</h3>
          </div>
          <p className="text-4xl font-display font-bold text-[#ef4444]">
            {formatCurrency(totalCashOut)}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#252930] rounded-xl p-6 border border-[#2d3238]"
        >
          <h3 className="text-[#64748b] font-semibold mb-3">Net Balance</h3>
          <p className={`text-4xl font-display font-bold ${
            netBalance >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'
          }`}>
            {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
          </p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        {dateRange !== 'today' && trendData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-[#252930] rounded-xl p-6 border border-[#2d3238]"
          >
            <h3 className="text-xl font-display font-bold text-[#f5f1e8] mb-6">
              Daily Trends
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData}>
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1d23',
                    border: '1px solid #2d3238',
                    borderRadius: '8px',
                    color: '#f5f1e8',
                  }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                />
                <Bar dataKey="cashIn" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="cashOut" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Category Distribution */}
        {categoryData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#252930] rounded-xl p-6 border border-[#2d3238]"
          >
            <h3 className="text-xl font-display font-bold text-[#f5f1e8] mb-6">
              Category Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1d23',
                    border: '1px solid #2d3238',
                    borderRadius: '8px',
                    color: '#f5f1e8',
                  }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {filteredTransactions.length === 0 && (
        <div className="bg-[#252930] rounded-xl p-12 border border-[#2d3238] text-center">
          <p className="text-[#64748b] text-lg">No transactions in this period</p>
          <p className="text-[#64748b] text-sm mt-2">
            Try selecting a different date range or add some transactions
          </p>
        </div>
      )}
    </div>
  );
};

export default Reports;
