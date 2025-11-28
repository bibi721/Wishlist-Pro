import React, { useState } from 'react';
import { Wishlist } from '../types';
import { Button } from '../components/Button';
import { Plus, Gift, ArrowRight, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Input } from '../components/Input';

interface DashboardProps {
  wishlists: Wishlist[];
  onCreate: (title: string, description: string) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ wishlists, onCreate, onSelect, onDelete }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreate(newTitle, newDesc);
    setIsCreating(false);
    setNewTitle('');
    setNewDesc('');
  };

  const getCompletionStats = (list: Wishlist) => {
    const total = list.items.length;
    const completed = list.items.filter(i => i.isCompleted).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, percentage };
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Wishlists</h1>
          <p className="text-slate-500 mt-1">Organize your dreams and tracking pricing.</p>
        </div>
        <Button onClick={() => setIsCreating(true)} leftIcon={<Plus className="w-4 h-4" />}>
          New List
        </Button>
      </div>

      {isCreating && (
        <div className="mb-8 bg-white p-6 rounded-xl shadow-lg border border-primary-100 ring-4 ring-primary-50/50">
          <form onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold mb-4 text-slate-900">Create New Wishlist</h2>
            <Input
              label="Title"
              placeholder="e.g., Summer Vacation, Tech Setup..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              autoFocus
            />
            <Input
              label="Description (Optional)"
              placeholder="What is this list for?"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
            <div className="flex justify-end gap-3 mt-4">
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit" disabled={!newTitle.trim()}>Create Wishlist</Button>
            </div>
          </form>
        </div>
      )}

      {wishlists.length === 0 ? (
        <EmptyState
          icon={Gift}
          title="No wishlists yet"
          description="Create your first wishlist to start tracking items you want to buy or receive."
          action={
            !isCreating && (
              <Button onClick={() => setIsCreating(true)} variant="secondary">
                Get Started
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {wishlists.map((list) => {
            const stats = getCompletionStats(list);
            return (
              <div 
                key={list.id} 
                className="group bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all cursor-pointer relative"
                onClick={() => onSelect(list.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2.5 rounded-lg bg-${list.themeColor || 'indigo'}-50 text-${list.themeColor || 'indigo'}-600`}>
                    <Gift className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(list.id); }}
                    className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete list"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-xl font-semibold text-slate-900 mb-1 group-hover:text-primary-600 transition-colors">
                  {list.title}
                </h3>
                <p className="text-slate-500 text-sm mb-6 h-10 line-clamp-2">
                  {list.description || 'No description provided.'}
                </p>

                <div className="flex items-center justify-between mt-auto">
                   <div className="flex flex-col gap-1 w-full mr-4">
                     <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
                       <span>{stats.completed} of {stats.total} items</span>
                       <span>{stats.percentage}%</span>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-primary-500 rounded-full transition-all duration-500" 
                         style={{ width: `${stats.percentage}%` }}
                       />
                     </div>
                   </div>
                   <div className="text-primary-600 opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all">
                     <ArrowRight className="w-5 h-5" />
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};