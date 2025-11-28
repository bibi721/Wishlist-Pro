import React, { useState, useMemo } from 'react';
import { Wishlist, Wish } from '../types';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { WishItemCard } from '../components/WishItemCard';
import { EmptyState } from '../components/EmptyState';
import { ArrowLeft, Plus, Share2, Search, Filter, Printer, ShoppingBag } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface WishlistDetailProps {
  wishlist: Wishlist;
  onBack: () => void;
  onUpdateWishlist: (updated: Wishlist) => void;
}

const COLORS = ['#8b5cf6', '#e2e8f0']; // Primary-500, Slate-200

export const WishlistDetail: React.FC<WishlistDetailProps> = ({ wishlist, onBack, onUpdateWishlist }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formLink, setFormLink] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formPriority, setFormPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Search/Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'active'>('all');

  const resetForm = () => {
    setFormName('');
    setFormDesc('');
    setFormLink('');
    setFormPrice('');
    setFormPriority('medium');
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEditInit = (wish: Wish) => {
    setFormName(wish.name);
    setFormDesc(wish.description || '');
    setFormLink(wish.link || '');
    setFormPrice(wish.price ? wish.price.toString() : '');
    setFormPriority(wish.priority);
    setEditingId(wish.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const priceNum = formPrice ? parseFloat(formPrice) : undefined;
    
    if (editingId) {
      // Edit mode
      const updatedItems = wishlist.items.map(item => {
        if (item.id === editingId) {
          return {
            ...item,
            name: formName,
            description: formDesc,
            link: formLink,
            price: priceNum,
            priority: formPriority
          };
        }
        return item;
      });
      onUpdateWishlist({ ...wishlist, items: updatedItems });
    } else {
      // Add mode
      const newWish: Wish = {
        id: crypto.randomUUID(),
        name: formName,
        description: formDesc,
        link: formLink,
        price: priceNum,
        isCompleted: false,
        priority: formPriority,
        createdAt: Date.now(),
      };
      onUpdateWishlist({ ...wishlist, items: [...wishlist.items, newWish] });
    }
    resetForm();
  };

  const toggleItem = (id: string) => {
    const updatedItems = wishlist.items.map(item => 
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    );
    onUpdateWishlist({ ...wishlist, items: updatedItems });
  };

  const deleteItem = (id: string) => {
    if (window.confirm('Are you sure you want to delete this wish?')) {
       const updatedItems = wishlist.items.filter(item => item.id !== id);
       onUpdateWishlist({ ...wishlist, items: updatedItems });
    }
  };

  const moveItem = (id: string, direction: 'up' | 'down') => {
    const index = wishlist.items.findIndex(i => i.id === id);
    if (index === -1) return;
    
    const newItems = [...wishlist.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex >= 0 && targetIndex < newItems.length) {
      [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
      onUpdateWishlist({ ...wishlist, items: newItems });
    }
  };

  // Filter Logic
  const filteredItems = useMemo(() => {
    return wishlist.items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' 
        ? true 
        : filterStatus === 'completed' ? item.isCompleted : !item.isCompleted;
      return matchesSearch && matchesStatus;
    });
  }, [wishlist.items, searchQuery, filterStatus]);

  // Stats for Charts
  const chartData = useMemo(() => {
    const completed = wishlist.items.filter(i => i.isCompleted).length;
    const pending = wishlist.items.length - completed;
    if (completed === 0 && pending === 0) return [];
    return [
      { name: 'Purchased', value: completed },
      { name: 'Pending', value: pending },
    ];
  }, [wishlist.items]);

  const totalPrice = useMemo(() => {
    return wishlist.items.reduce((sum, item) => sum + (item.price || 0), 0);
  }, [wishlist.items]);
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-32">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 no-print">
        <Button variant="ghost" onClick={onBack} size="icon">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{wishlist.title}</h1>
          <p className="text-slate-500 text-sm">{wishlist.description || 'Manage your items'}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" size="sm" leftIcon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
            Print
          </Button>
          <Button onClick={() => setIsAdding(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Add Item
          </Button>
        </div>
      </div>
      
      {/* Print Only Header */}
      <div className="hidden print-only mb-8">
        <h1 className="text-4xl font-bold text-black mb-2">{wishlist.title}</h1>
        <p className="text-gray-600">{wishlist.description}</p>
        <div className="mt-4 pt-4 border-t border-gray-200">
             <p className="text-sm">Total Value: ${totalPrice.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main List Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Controls */}
          {wishlist.items.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm no-print">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search wishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-2 text-sm bg-slate-50 rounded-lg border-none focus:ring-2 focus:ring-primary-500 text-slate-700 font-medium cursor-pointer"
              >
                <option value="all">All Items</option>
                <option value="active">To Buy</option>
                <option value="completed">Purchased</option>
              </select>
            </div>
          )}

          {/* Add/Edit Form */}
          {isAdding && (
            <div className="bg-white p-6 rounded-xl shadow-lg border border-primary-100 ring-4 ring-primary-50/50 animate-fade-in no-print">
              <h3 className="font-semibold text-slate-900 mb-4">{editingId ? 'Edit Wish' : 'Add New Wish'}</h3>
              <form onSubmit={handleSubmit}>
                <Input
                  label="Item Name"
                  placeholder="What do you want?"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  autoFocus
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Price (Optional)"
                    type="number"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                  />
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                    <select
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value as any)}
                      className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 sm:text-sm"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <Input
                  label="Link (Optional)"
                  placeholder="https://..."
                  value={formLink}
                  onChange={(e) => setFormLink(e.target.value)}
                />
                <div className="mb-4">
                   <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                   <textarea
                    rows={3}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 sm:text-sm"
                    placeholder="Size, color, details..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                   />
                </div>
                <div className="flex justify-end gap-3 mt-4">
                  <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
                  <Button type="submit">{editingId ? 'Save Changes' : 'Add to List'}</Button>
                </div>
              </form>
            </div>
          )}

          {/* List */}
          <div className="space-y-3">
            {filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400">No items found.</p>
              </div>
            ) : (
              filteredItems.map((item, index) => (
                <WishItemCard
                  key={item.id}
                  wish={item}
                  onToggle={toggleItem}
                  onDelete={deleteItem}
                  onEdit={handleEditInit}
                  onMoveUp={(id) => moveItem(id, 'up')}
                  onMoveDown={(id) => moveItem(id, 'down')}
                  isFirst={index === 0}
                  isLast={index === filteredItems.length - 1}
                />
              ))
            )}
          </div>
        </div>

        {/* Sidebar / Stats */}
        <div className="lg:col-span-1 space-y-6 no-print">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm sticky top-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-primary-500" />
              Overview
            </h3>
            
            <div className="flex justify-between items-center mb-6 p-4 bg-slate-50 rounded-lg">
               <div>
                 <p className="text-xs text-slate-500 uppercase font-semibold">Total Value</p>
                 <p className="text-2xl font-bold text-slate-900">${totalPrice.toLocaleString()}</p>
               </div>
               <div className="text-right">
                 <p className="text-xs text-slate-500 uppercase font-semibold">Items</p>
                 <p className="text-xl font-bold text-slate-900">{wishlist.items.length}</p>
               </div>
            </div>

            {/* Chart */}
            <div className="h-48 w-full relative">
              {chartData.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={chartData}
                     cx="50%"
                     cy="50%"
                     innerRadius={40}
                     outerRadius={60}
                     paddingAngle={5}
                     dataKey="value"
                   >
                     {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#1e293b', fontSize: '12px' }}
                   />
                 </PieChart>
               </ResponsiveContainer>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
                  Add items to see stats
                </div>
              )}
            </div>
            
            <div className="flex justify-center gap-4 text-xs text-slate-500 mt-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                <span>Purchased</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                <span>Pending</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};