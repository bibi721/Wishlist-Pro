import React from 'react';
import { Wish } from '../types';
import { Check, ExternalLink, Trash2, GripVertical, ChevronUp, ChevronDown, Edit2 } from 'lucide-react';

interface WishItemCardProps {
  wish: Wish;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (wish: Wish) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  isFirst: boolean;
  isLast: boolean;
}

export const WishItemCard: React.FC<WishItemCardProps> = ({
  wish,
  onToggle,
  onDelete,
  onEdit,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}) => {
  return (
    <div className={`
      group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border transition-all duration-200
      ${wish.isCompleted 
        ? 'bg-slate-50 border-slate-100 opacity-75' 
        : 'bg-white border-slate-100 hover:border-primary-200 hover:shadow-md'
      }
      page-break
    `}>
      {/* Checkbox Section */}
      <button
        onClick={() => onToggle(wish.id)}
        className={`
          flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
          ${wish.isCompleted 
            ? 'bg-green-500 border-green-500 text-white' 
            : 'border-slate-300 text-transparent hover:border-primary-400'
          }
          no-print
        `}
        aria-label={wish.isCompleted ? "Mark as incomplete" : "Mark as completed"}
      >
        <Check className="w-3.5 h-3.5" strokeWidth={3} />
      </button>

      {/* Content Section */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className={`font-medium truncate ${wish.isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
            {wish.name}
          </h3>
          {wish.priority === 'high' && !wish.isCompleted && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-600 uppercase tracking-wide">High</span>
          )}
        </div>
        
        {wish.description && (
          <p className="text-sm text-slate-500 mb-2 line-clamp-2">{wish.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          {wish.price !== undefined && (
             <span className={`font-semibold ${wish.isCompleted ? 'text-slate-400' : 'text-slate-700'}`}>
              {wish.currency || '$'}{wish.price.toLocaleString()}
            </span>
          )}
          
          {wish.link && (
            <a 
              href={wish.link} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary-600 transition-colors no-print"
            >
              <ExternalLink className="w-3 h-3" />
              Link
            </a>
          )}
        </div>
      </div>

      {/* Actions Section */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity sm:self-center self-end no-print">
        <div className="flex flex-col mr-2">
           <button 
            disabled={isFirst}
            onClick={() => onMoveUp(wish.id)}
            className="p-1 text-slate-400 hover:text-primary-600 disabled:opacity-30 disabled:hover:text-slate-400"
           >
             <ChevronUp className="w-4 h-4" />
           </button>
           <button 
            disabled={isLast}
            onClick={() => onMoveDown(wish.id)}
            className="p-1 text-slate-400 hover:text-primary-600 disabled:opacity-30 disabled:hover:text-slate-400"
           >
             <ChevronDown className="w-4 h-4" />
           </button>
        </div>

        <button 
          onClick={() => onEdit(wish)}
          className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          title="Edit"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button 
          onClick={() => onDelete(wish.id)}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};