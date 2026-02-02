import React, { useState } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TransactionType, TransactionCategory, CATEGORIES } from '@/types/transaction';
import { motion } from 'framer-motion';
import { X, ArrowUpRight, ArrowDownRight, Check } from 'lucide-react';
import { toast } from 'sonner';

interface TransactionFormProps {
  onClose: () => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onClose }) => {
  const { addTransaction } = useTransactions();
  const [type, setType] = useState<TransactionType>('cash-in');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Other');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    addTransaction({
      amount: parseFloat(amount),
      type,
      category,
      notes,
      date: new Date(date),
    });

    toast.success(`Transaction added: ${type === 'cash-in' ? '+' : '-'}$${amount}`);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-[#252930] rounded-t-2xl sm:rounded-2xl w-full max-w-md shadow-2xl border border-[#2d3238]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[#2d3238] flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold text-[#f5f1e8]">
            Add Transaction
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#1a1d23] rounded-lg transition-colors"
          >
            <X className="text-[#64748b]" size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Type Toggle */}
          <div className="space-y-2">
            <Label className="text-[#f5f1e8] text-sm font-medium">Transaction Type</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('cash-in')}
                className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-center gap-2 ${
                  type === 'cash-in'
                    ? 'bg-[#10b981]/10 border-[#10b981] text-[#10b981]'
                    : 'bg-[#1a1d23] border-[#2d3238] text-[#64748b] hover:border-[#10b981]/50'
                }`}
              >
                <ArrowUpRight size={20} />
                <span className="font-semibold">Cash In</span>
              </button>
              <button
                type="button"
                onClick={() => setType('cash-out')}
                className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-center gap-2 ${
                  type === 'cash-out'
                    ? 'bg-[#ef4444]/10 border-[#ef4444] text-[#ef4444]'
                    : 'bg-[#1a1d23] border-[#2d3238] text-[#64748b] hover:border-[#ef4444]/50'
                }`}
              >
                <ArrowDownRight size={20} />
                <span className="font-semibold">Cash Out</span>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-[#f5f1e8] text-sm font-medium">
              Amount
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b] text-lg">
                $
              </span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] placeholder:text-[#64748b] pl-8 text-lg font-display focus:border-[#10b981] focus:ring-[#10b981]"
                required
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-[#f5f1e8] text-sm font-medium">
              Category
            </Label>
            <Select value={category} onValueChange={(value) => setCategory(value as TransactionCategory)}>
              <SelectTrigger className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] focus:border-[#10b981] focus:ring-[#10b981]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#252930] border-[#2d3238]">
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

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date" className="text-[#f5f1e8] text-sm font-medium">
              Date
            </Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] focus:border-[#10b981] focus:ring-[#10b981]"
              required
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-[#f5f1e8] text-sm font-medium">
              Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional details..."
              className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] placeholder:text-[#64748b] min-h-[100px] focus:border-[#10b981] focus:ring-[#10b981]"
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1 bg-transparent border-[#2d3238] text-[#f5f1e8] hover:bg-[#1a1d23]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-[#10b981] hover:bg-[#059669] text-[#f5f1e8] font-semibold"
            >
              <Check size={18} className="mr-2" />
              Add Transaction
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default TransactionForm;
