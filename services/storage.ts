import { Wishlist } from '../types';

const STORAGE_KEY = 'wishlist_pro_data_v1';

export const loadWishlists = (): Wishlist[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load wishlists', error);
    return [];
  }
};

export const saveWishlists = (wishlists: Wishlist[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlists));
  } catch (error) {
    console.error('Failed to save wishlists', error);
  }
};

// Seed data for first-time users
export const getSeedData = (): Wishlist[] => {
  return [
    {
      id: 'list-1',
      title: 'Tech Upgrades',
      description: 'Gadgets and tools I need for my desk setup.',
      themeColor: 'indigo',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      items: [
        {
          id: 'item-1',
          name: 'Mechanical Keyboard',
          description: 'Keychron Q1 Pro with banana switches.',
          link: 'https://keychron.com',
          price: 199,
          currency: 'USD',
          isCompleted: true,
          priority: 'high',
          createdAt: Date.now() - 100000,
        },
        {
          id: 'item-2',
          name: 'Ultrawide Monitor',
          description: '34-inch curved display for productivity.',
          price: 450,
          currency: 'USD',
          isCompleted: false,
          priority: 'medium',
          createdAt: Date.now(),
        },
      ],
    },
    {
      id: 'list-2',
      title: 'Birthday Ideas',
      description: 'Things I might want for my upcoming birthday.',
      themeColor: 'rose',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      items: [],
    },
  ];
};