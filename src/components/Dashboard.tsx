import React, { useEffect, useState } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import { ArrowDownRight, ArrowUpRight, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard: React.FC = () => {
  const { getBalance, getTodayCashIn, getTodayCashOut } = useTransactions();
  const [balance, setBalance] = useState(0);
  const [todayCashIn, setTodayCashIn] = useState(0);
  const [todayCashOut, setTodayCashOut] = useState(0);

  useEffect(() => {
    setBalance(getBalance());
    setTodayCashIn(getTodayCashIn());
    setTodayCashOut(getTodayCashOut());
  }, [getBalance, getTodayCashIn, getTodayCashOut]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.6,
        ease: 'easeOut',
      },
    }),
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-display font-bold text-[#f5f1e8]">Dashboard</h1>
        <p className="text-[#64748b]">Overview of your financial activity</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Balance Card - Larger emphasis */}
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="lg:col-span-2 bg-gradient-to-br from-[#252930] to-[#1f2227] rounded-2xl p-8 shadow-lg border border-[#2d3238] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-[#10b981]/10 rounded-lg">
                <TrendingUp className="text-[#10b981]" size={24} />
              </div>
              <h2 className="text-lg font-display font-semibold text-[#64748b]">Current Balance</h2>
            </div>
            
            <div className="mt-6">
              <p className="text-7xl font-display font-bold text-[#f5f1e8] tracking-tight">
                {formatCurrency(balance)}
              </p>
              <p className="text-[#64748b] mt-4 font-mono-data text-sm">
                Updated in real-time
              </p>
            </div>
          </div>
        </motion.div>

        {/* Cash In Card */}
        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="bg-[#252930] rounded-2xl p-6 shadow-lg border border-[#2d3238] hover:shadow-xl transition-shadow duration-200"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#10b981]/10 rounded-lg">
              <ArrowUpRight className="text-[#10b981]" size={20} />
            </div>
            <h2 className="text-sm font-display font-semibold text-[#64748b]">Today's Cash In</h2>
          </div>
          
          <p className="text-4xl font-display font-bold text-[#10b981] tracking-tight">
            {formatCurrency(todayCashIn)}
          </p>
        </motion.div>

        {/* Cash Out Card */}
        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="bg-[#252930] rounded-2xl p-6 shadow-lg border border-[#2d3238] hover:shadow-xl transition-shadow duration-200"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#ef4444]/10 rounded-lg">
              <ArrowDownRight className="text-[#ef4444]" size={20} />
            </div>
            <h2 className="text-sm font-display font-semibold text-[#64748b]">Today's Cash Out</h2>
          </div>
          
          <p className="text-4xl font-display font-bold text-[#ef4444] tracking-tight">
            {formatCurrency(todayCashOut)}
          </p>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="lg:col-span-2 bg-[#252930] rounded-2xl p-6 shadow-lg border border-[#2d3238]"
        >
          <h2 className="text-lg font-display font-semibold text-[#f5f1e8] mb-4">Today's Net</h2>
          <div className="flex items-baseline gap-2">
            <p className={`text-5xl font-display font-bold tracking-tight ${
              todayCashIn - todayCashOut >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'
            }`}>
              {formatCurrency(todayCashIn - todayCashOut)}
            </p>
            <span className="text-[#64748b] text-sm">net today</span>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="bg-gradient-to-r from-emerald-500/10 to-transparent rounded-xl p-6 border border-emerald-500/20"
      >
        <p className="text-[#f5f1e8] text-sm">
          💡 <span className="font-semibold">Tip:</span> Click the "+" button to add a new transaction and keep your finances up to date.
        </p>
      </motion.div>
    </div>
  );
};

export default Dashboard;
