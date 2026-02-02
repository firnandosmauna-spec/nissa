import React, { useState } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import { Transaction, TransactionCategory, CATEGORIES, CATEGORY_COLORS } from '@/types/transaction';
import { motion } from 'framer-motion';
import { X, Trash2, Edit, ArrowUpRight, ArrowDownRight, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

interface TransactionDetailModalProps {
  transaction: Transaction;
  onClose: () => void;
}

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
}) => {
  const { updateTransaction, deleteTransaction } = useTransactions();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const [editAmount, setEditAmount] = useState(transaction.amount.toString());
  const [editCategory, setEditCategory] = useState(transaction.category);
  const [editNotes, setEditNotes] = useState(transaction.notes || '');
  const [editDate, setEditDate] = useState(format(new Date(transaction.date), 'yyyy-MM-dd'));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleSave = () => {
    if (!editAmount || parseFloat(editAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    updateTransaction(transaction.id, {
      amount: parseFloat(editAmount),
      category: editCategory,
      notes: editNotes,
      date: new Date(editDate),
    });

    toast.success('Transaction updated successfully');
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteTransaction(transaction.id);
    toast.success('Transaction deleted');
    onClose();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-[#252930] rounded-2xl w-full max-w-lg shadow-2xl border border-[#2d3238]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-[#2d3238]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-display font-bold text-[#f5f1e8]">
                Transaction Details
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-[#1a1d23] rounded-lg transition-colors"
              >
                <X className="text-[#64748b]" size={20} />
              </button>
            </div>

            {/* Type Badge */}
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${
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
              <span className={`text-lg font-semibold ${
                transaction.type === 'cash-in' ? 'text-[#10b981]' : 'text-[#ef4444]'
              }`}>
                {transaction.type === 'cash-in' ? 'Cash In' : 'Cash Out'}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {isEditing ? (
              // Edit Mode
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-amount" className="text-[#f5f1e8] text-sm font-medium">
                    Amount
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b] text-lg">
                      $
                    </span>
                    <Input
                      id="edit-amount"
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] pl-8 text-lg font-display focus:border-[#10b981] focus:ring-[#10b981]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-category" className="text-[#f5f1e8] text-sm font-medium">
                    Category
                  </Label>
                  <Select value={editCategory} onValueChange={(value) => setEditCategory(value as TransactionCategory)}>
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

                <div className="space-y-2">
                  <Label htmlFor="edit-date" className="text-[#f5f1e8] text-sm font-medium">
                    Date
                  </Label>
                  <Input
                    id="edit-date"
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] focus:border-[#10b981] focus:ring-[#10b981]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-notes" className="text-[#f5f1e8] text-sm font-medium">
                    Notes
                  </Label>
                  <Textarea
                    id="edit-notes"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add any additional details..."
                    className="bg-[#1a1d23] border-[#2d3238] text-[#f5f1e8] placeholder:text-[#64748b] min-h-[100px] focus:border-[#10b981] focus:ring-[#10b981]"
                  />
                </div>
              </>
            ) : (
              // View Mode
              <>
                <div>
                  <p className="text-[#64748b] text-sm mb-2">Amount</p>
                  <p className={`text-5xl font-display font-bold ${
                    transaction.type === 'cash-in' ? 'text-[#10b981]' : 'text-[#ef4444]'
                  }`}>
                    {transaction.type === 'cash-in' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>

                <div>
                  <p className="text-[#64748b] text-sm mb-2">Category</p>
                  <span
                    className="inline-flex px-3 py-1.5 rounded-full text-sm font-medium"
                    style={{
                      backgroundColor: `${CATEGORY_COLORS[transaction.category]}20`,
                      color: CATEGORY_COLORS[transaction.category],
                    }}
                  >
                    {transaction.category}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[#64748b] text-sm mb-2 flex items-center gap-2">
                      <Calendar size={14} />
                      Transaction Date
                    </p>
                    <p className="text-[#f5f1e8] font-mono-data">
                      {format(new Date(transaction.date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748b] text-sm mb-2 flex items-center gap-2">
                      <Clock size={14} />
                      Created At
                    </p>
                    <p className="text-[#f5f1e8] font-mono-data">
                      {format(new Date(transaction.createdAt), 'MMM dd, HH:mm')}
                    </p>
                  </div>
                </div>

                {transaction.notes && (
                  <div>
                    <p className="text-[#64748b] text-sm mb-2">Notes</p>
                    <p className="text-[#f5f1e8] bg-[#1a1d23] rounded-lg p-4 border border-[#2d3238]">
                      {transaction.notes}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Actions */}
          <div className="p-6 border-t border-[#2d3238] flex gap-3">
            {isEditing ? (
              <>
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                  className="flex-1 bg-transparent border-[#2d3238] text-[#f5f1e8] hover:bg-[#1a1d23]"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-[#10b981] hover:bg-[#059669] text-[#f5f1e8] font-semibold"
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => setShowDeleteDialog(true)}
                  variant="outline"
                  className="flex-1 bg-transparent border-[#ef4444]/20 text-[#ef4444] hover:bg-[#ef4444]/10"
                >
                  <Trash2 size={16} className="mr-2" />
                  Delete
                </Button>
                <Button
                  onClick={() => setIsEditing(true)}
                  className="flex-1 bg-[#10b981] hover:bg-[#059669] text-[#f5f1e8] font-semibold"
                >
                  <Edit size={16} className="mr-2" />
                  Edit
                </Button>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[#252930] border-[#2d3238]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#f5f1e8]">
              Delete Transaction?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#64748b]">
              This action cannot be undone. This will permanently delete this transaction
              and update your balance accordingly.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[#2d3238] text-[#f5f1e8] hover:bg-[#1a1d23]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-[#ef4444] hover:bg-[#dc2626] text-[#f5f1e8]"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default TransactionDetailModal;
