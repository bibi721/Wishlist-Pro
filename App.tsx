import React, { useState, useEffect } from 'react';
import { Wishlist, ViewState } from './types';
import { loadWishlists, saveWishlists, getSeedData } from './services/storage';
import { Dashboard } from './views/Dashboard';
import { WishlistDetail } from './views/WishlistDetail';
import { Gift } from 'lucide-react';

const App: React.FC = () => {
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [activeWishlistId, setActiveWishlistId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize Data
  useEffect(() => {
    const data = loadWishlists();
    if (data.length === 0) {
      const seed = getSeedData();
      setWishlists(seed);
      saveWishlists(seed);
    } else {
      setWishlists(data);
    }
    setLoading(false);
  }, []);

  // Sync with LocalStorage
  useEffect(() => {
    if (!loading) {
      saveWishlists(wishlists);
    }
  }, [wishlists, loading]);

  const handleCreateWishlist = (title: string, description: string) => {
    const newList: Wishlist = {
      id: crypto.randomUUID(),
      title,
      description,
      themeColor: 'indigo',
      items: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setWishlists([newList, ...wishlists]);
  };

  const handleDeleteWishlist = (id: string) => {
    if (window.confirm('Are you sure? This will delete the list and all its items.')) {
      setWishlists(wishlists.filter(list => list.id !== id));
      if (activeWishlistId === id) {
        setCurrentView('DASHBOARD');
        setActiveWishlistId(null);
      }
    }
  };

  const handleSelectWishlist = (id: string) => {
    setActiveWishlistId(id);
    setCurrentView('WISHLIST_DETAIL');
  };

  const handleUpdateWishlist = (updatedList: Wishlist) => {
    setWishlists(wishlists.map(list => list.id === updatedList.id ? updatedList : list));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Gift className="w-8 h-8 text-primary-500 animate-bounce" />
      </div>
    );
  }

  const activeWishlist = wishlists.find(w => w.id === activeWishlistId);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 font-bold text-xl text-slate-900 cursor-pointer"
            onClick={() => { setCurrentView('DASHBOARD'); setActiveWishlistId(null); }}
          >
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
              <Gift className="w-5 h-5" />
            </div>
            <span>WishList<span className="text-primary-600">Pro</span></span>
          </div>
          <div className="text-xs text-slate-400 font-medium">
             V1.0
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {currentView === 'DASHBOARD' && (
          <Dashboard 
            wishlists={wishlists} 
            onCreate={handleCreateWishlist}
            onSelect={handleSelectWishlist}
            onDelete={handleDeleteWishlist}
          />
        )}
        
        {currentView === 'WISHLIST_DETAIL' && activeWishlist && (
          <WishlistDetail 
            wishlist={activeWishlist}
            onBack={() => setCurrentView('DASHBOARD')}
            onUpdateWishlist={handleUpdateWishlist}
          />
        )}
      </main>
    </div>
  );
};

export default App;