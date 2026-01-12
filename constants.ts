import { Product } from './types';

// Using placeholder images, but in a real app these would be real product shots
export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Neem Coated Urea (45kg)',
    category: 'Fertilizer',
    price: 266,
    description: 'High quality nitrogen fertilizer for rapid crop growth. Government subsidized rate.',
    image: 'https://picsum.photos/400/400?random=1',
    inStock: true,
  },
  {
    id: '2',
    name: 'DAP (Di-ammonium Phosphate)',
    category: 'Fertilizer',
    price: 1350,
    description: 'Essential phosphorus fertilizer for root development. Ideal for sugarcane and cotton.',
    image: 'https://picsum.photos/400/400?random=2',
    inStock: true,
  },
  {
    id: '3',
    name: 'MOP (Muriate of Potash)',
    category: 'Fertilizer',
    price: 1700,
    description: 'Potassium rich fertilizer to improve crop quality and disease resistance.',
    image: 'https://picsum.photos/400/400?random=3',
    inStock: true,
  },
  {
    id: '4',
    name: 'Coragen (Insecticide) 60ml',
    category: 'Medicine',
    price: 650,
    description: 'Effective control against bollworms in cotton and borers in sugarcane.',
    image: 'https://picsum.photos/400/400?random=4',
    inStock: true,
  },
  {
    id: '5',
    name: 'Roundup (Herbicide) 1L',
    category: 'Medicine',
    price: 450,
    description: 'Systemic herbicide for effective weed control in open fields.',
    image: 'https://picsum.photos/400/400?random=5',
    inStock: true,
  },
  {
    id: '6',
    name: 'Hybrid Cotton Seeds (Packet)',
    category: 'Seeds',
    price: 850,
    description: 'High-yield Bt Cotton seeds suitable for Rahuri climate.',
    image: 'https://picsum.photos/400/400?random=6',
    inStock: true,
  },
  {
    id: '7',
    name: 'Micronutrient Mix (5kg)',
    category: 'Fertilizer',
    price: 500,
    description: 'Balanced mix of Zinc, Boron, Iron, and Magnesium for deficiency correction.',
    image: 'https://picsum.photos/400/400?random=7',
    inStock: true,
  },
  {
    id: '8',
    name: 'Knapsack Sprayer (16L)',
    category: 'Equipment',
    price: 2200,
    description: 'Manual battery-operated sprayer pump for pesticide application.',
    image: 'https://picsum.photos/400/400?random=8',
    inStock: true,
  },
];

export const SHOP_PHONE = "919876543210"; // Placeholder for owner's number
export const SHOP_NAME = "Tirthraj Krushi Seva Kendra";
export const SHOP_LOCATION = "Rahuri, Maharashtra";
