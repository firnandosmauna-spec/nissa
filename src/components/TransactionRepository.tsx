import React, { useState, useMemo } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import { Transaction, TransactionType, TransactionCategory, CATEGORIES, CATEGORY_COLORS } from '@/types/transaction';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Calendar, Filter, Search, Trash2, Edit } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import TransactionDetailModal from './TransactionDetailModal';

const TransactionRepository: React.FC = () => {
  const { transactions } = useTransactions();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<TransactionCategory | 'all'>('all');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch = 
        t.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.amount.toString().includes(searchTerm);
      
      const matchesType = filterType === 'all' || t.type === filterType;
      const matchesCategory = filterCategory === 'all' || t.category === filterCategory;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [transactions, searchTerm, filterType, filterCategory]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-display font-bold text-[#f5f1e8]">Transaction Repository</h1>
        <p className="text-[#64748b]">View and manage all your transactions</p>
      </div>

      {/* Filters */}
      <div className="bg-[#252930] rounded-xl p-4 border border-[#2d3238] space-y-4">
        <div className="flex items-center gap-2 text-[#f5f1e8] font-semibold">
          <Filter size={18} />
          <span>Filters</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" size={18} />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search transactions..."
              className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] placeholder:text-[#64748b] pl-10 focus:border-[#10b981] focus:ring-[#10b981]"
            />
          </div>

          {/* Type Filter */}
          <Select value={filterType} onValueChange={(value) => setFilterType(value as TransactionType | 'all')}>
            <SelectTrigger className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] focus:border-[#10b981] focus:ring-[#10b981]">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="bg-[#252930] border-[#2d3238]">
              <SelectItem value="all" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                All Types
              </SelectItem>
              <SelectItem value="cash-in" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                Cash In
              </SelectItem>
              <SelectItem value="cash-out" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                Cash Out
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select value={filterCategory} onValueChange={(value) => setFilterCategory(value as TransactionCategory | 'all')}>
            <SelectTrigger className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] focus:border-[#10b981] focus:ring-[#10b981]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="bg-[#252930] border-[#2d3238]">
              <SelectItem value="all" className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]">
                All Categories
              </SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem
                  key={cat}
                  value={cat}
                  className="text-[#f5f1e8] focus:bg-[#1a1d23] focus:text-[#f5f1e8]"
                >
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(searchTerm || filterType !== 'all' || filterCategory !== 'all') && (
          <div className="flex items-center justify-between pt-2 border-t border-[#2d3238]">
            <p className="text-[#64748b] text-sm">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''} found
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setFilterType('all');
                setFilterCategory('all');
              }}
              className="text-[#64748b] hover:text-[#f5f1e8] hover:bg-[#1a1d23]"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {filteredTransactions.length === 0 ? (
          <div className="bg-[#252930] rounded-xl p-12 border border-[#2d3238] text-center">
            <p className="text-[#64748b] text-lg">No transactions found</p>
            <p className="text-[#64748b] text-sm mt-2">
              {searchTerm || filterType !== 'all' || filterCategory !== 'all'
                ? 'Try adjusting your filters'
                : 'Add your first transaction to get started'}
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {filteredTransactions.map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.03, duration: 0.3 }}
                onClick={() => setSelectedTransaction(transaction)}
                className="bg-[#252930] rounded-xl p-4 border border-[#2d3238] hover:border-[#10b981]/50 cursor-pointer transition-all duration-200 hover:shadow-lg group"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Icon */}
                    <div className={`p-3 rounded-xl ${
                      transaction.type === 'cash-in'
                        ? 'bg-[#10b981]/10'
                        : 'bg-[#ef4444]/10'
                    }`}>
                      {transaction.type === 'cash-in' ? (
                        <ArrowUpRight className="text-[#10b981]" size={20} />
                      ) : (
                        <ArrowDownRight className="text-[#ef4444]" size={20} />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-[#f5f1e8]">
                          {transaction.category}
                        </h3>
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: `${CATEGORY_COLORS[transaction.category]}20`,
                            color: CATEGORY_COLORS[transaction.category],
                          }}
                        >
                          {transaction.category}
                        </span>
                      </div>
                      {transaction.notes && (
                        <p className="text-[#64748b] text-sm truncate">{transaction.notes}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1 text-[#64748b] text-xs font-mono-data">
                        <Calendar size={12} />
                        <span>{format(new Date(transaction.date), 'MMM dd, yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <p className={`text-2xl font-display font-bold ${
                      transaction.type === 'cash-in' ? 'text-[#10b981]' : 'text-[#ef4444]'
                    }`}>
                      {transaction.type === 'cash-in' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </p>
                    <p className="text-[#64748b] text-xs font-mono-data mt-1">
                      {format(new Date(transaction.createdAt), 'HH:mm')}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
};

export default TransactionRepository;
