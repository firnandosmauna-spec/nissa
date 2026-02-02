import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Dashboard from './Dashboard';
import TransactionRepository from './TransactionRepository';
import Reports from './Reports';
import TransactionForm from './TransactionForm';
import { LayoutDashboard, List, BarChart3, Plus, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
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
import { Toaster } from '@/components/ui/sonner';

type View = 'dashboard' | 'repository' | 'reports';

const MainLayout: React.FC = () => {
  const { logout, user } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const navItems = [
    { id: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'repository' as View, label: 'Repository', icon: List },
    { id: 'reports' as View, label: 'Reports', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Toaster position="top-center" theme="dark" />
      
      {/* Sidebar Navigation */}
      <aside className="lg:w-64 bg-[#252930] border-b lg:border-r border-[#2d3238] p-6 flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-display font-bold text-[#f5f1e8] mb-1">
            Cash Flow
          </h1>
          <p className="text-[#64748b] text-sm">{user?.email}</p>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-[#10b981] text-[#f5f1e8] shadow-lg'
                    : 'text-[#64748b] hover:bg-[#1a1d23] hover:text-[#f5f1e8]'
                }`}
              >
                <Icon size={20} />
                <span className="font-semibold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <Button
          onClick={() => setShowLogoutDialog(true)}
          variant="outline"
          className="w-full bg-transparent border-[#2d3238] text-[#64748b] hover:bg-[#1a1d23] hover:text-[#f5f1e8] justify-start"
        >
          <LogOut size={18} className="mr-3" />
          Logout
        </Button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'repository' && <TransactionRepository />}
            {currentView === 'reports' && <Reports />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowTransactionForm(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-[#10b981] hover:bg-[#059669] rounded-full shadow-2xl flex items-center justify-center text-[#f5f1e8] z-40 transition-colors duration-200"
      >
        <Plus size={28} strokeWidth={3} />
      </motion.button>

      {/* Transaction Form Modal */}
      <AnimatePresence>
        {showTransactionForm && (
          <TransactionForm onClose={() => setShowTransactionForm(false)} />
        )}
      </AnimatePresence>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="bg-[#252930] border-[#2d3238]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#f5f1e8]">
              Logout Confirmation
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#64748b]">
              Are you sure you want to logout? Your data will remain saved locally.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[#2d3238] text-[#f5f1e8] hover:bg-[#1a1d23]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={logout}
              className="bg-[#ef4444] hover:bg-[#dc2626] text-[#f5f1e8]"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MainLayout;
