export interface Wish {
  id: string;
  name: string;
  description?: string;
  link?: string;
  price?: number;
  currency?: string;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
}

export interface Wishlist {
  id: string;
  title: string;
  description?: string;
  themeColor: string;
  items: Wish[];
  createdAt: number;
  updatedAt: number;
}

export type ViewState = 'DASHBOARD' | 'WISHLIST_DETAIL';

export interface ViewProps {
  changeView: (view: ViewState, wishlistId?: string) => void;
}

export interface SortOption {
  label: string;
  value: 'date_desc' | 'date_asc' | 'price_desc' | 'price_asc' | 'priority';
}