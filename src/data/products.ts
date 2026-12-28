export type Category = 'sauces' | 'kits' | 'pantry';
export type Heat = 1 | 2 | 3 | 4 | 5;

export interface Variant {
  id: string;
  label: string;
  sku: string;
  /** price in cents */
  price: number;
}

export interface ProductImage {
  src: string;
  alt: string;
}

export interface Product {
  slug: string;
  name: string;
  flavour: string;
  category: Category;
  heat: Heat;
  tagline: string;
  story: string;
  ingredients: string;
  scoville: string;
  /** background colour used for the product tile */
  tile: string;
  /** text colour that reads on the tile */
  ink: string;
  badge?: string;
  rating: number;
  reviews: number;
  images: ProductImage[];
  variants: Variant[];
  pairsWith: string[];
}

export const categories: { id: Category; label: string }[] = [
  { id: 'sauces', label: 'Sauces' },
  { id: 'kits', label: 'Kits' },
  { id: 'pantry', label: 'Pantry' },
];

export const heatLabels: Record<Heat, string> = {
  1: 'Barely there',
  2: 'Warm',
  3: 'Proper heat',
  4: 'Sweat starts',
  5: 'Sign a waiver',
};

export const FREE_SHIPPING_AT = 4000;

export const products: Product[] = [
  {
    slug: 'ember',
    name: 'Ember',
    flavour: 'Smoked chipotle + coffee',
    category: 'sauces',
    heat: 3,
    tagline: 'Smoke first. Fire second.',
    story:
      'Chipotle smoked over mesquite, blended with cold-brew coffee and a spoon of tamarind. Dark, savoury and slow. This is the bottle that goes on eggs at eight in the morning and on brisket at eight at night.',
    ingredients: 'Chipotle, cold-brew coffee, tamarind, apple cider vinegar, garlic, sea salt',
    scoville: '3,500 SHU',
    tile: '#F3E7CE',
    ink: '#1E120A',
    badge: 'Best seller',
    rating: 4.8,
    reviews: 214,
    images: [
      { src: '/img/ember-1.webp', alt: 'Bottle of Ember smoked chipotle hot sauce on a warm studio backdrop' },
      { src: '/img/ember-2.webp', alt: 'Ember bottle lit from the left against a dark background' },
      { src: '/img/ember-3.webp', alt: 'Ember bottle in front of the word EMBER in oversized type' },
    ],
    variants: [
      { id: 'ember-150', label: '150 ml', sku: 'SC-EMB-150', price: 1400 },
      { id: 'ember-250', label: '250 ml', sku: 'SC-EMB-250', price: 2200 },
    ],
    pairsWith: ['blackout', 'smoked-salt'],
  },
  {
    slug: 'verde-asesina',
    name: 'Verde Asesina',
    flavour: 'Jalapeño + serrano + lime',
    category: 'sauces',
    heat: 2,
    tagline: 'Green, sharp, gone by Friday.',
    story:
      'Roasted jalapeño and serrano with a lot of lime and a little coriander seed. Bright enough to cut through fried food, hot enough to keep you honest. The bottle we finish fastest in the test kitchen.',
    ingredients: 'Jalapeño, serrano, lime juice, coriander seed, distilled vinegar, sea salt',
    scoville: '1,800 SHU',
    tile: '#0D1510',
    ink: '#C9F24D',
    rating: 4.7,
    reviews: 168,
    images: [
      { src: '/img/verde-asesina-1.webp', alt: 'Bottle of Verde Asesina green hot sauce on a warm studio backdrop' },
      { src: '/img/verde-asesina-2.webp', alt: 'Verde Asesina bottle under a pool of green light' },
      { src: '/img/verde-asesina-3.webp', alt: 'Verde Asesina bottle in front of oversized type' },
    ],
    variants: [
      { id: 'verde-150', label: '150 ml', sku: 'SC-VRD-150', price: 1400 },
      { id: 'verde-250', label: '250 ml', sku: 'SC-VRD-250', price: 2200 },
    ],
    pairsWith: ['ember', 'smoked-salt'],
  },
  {
    slug: 'mango-static',
    name: 'Mango Static',
    flavour: 'Mango + habanero',
    category: 'sauces',
    heat: 4,
    tagline: 'Sweet on the way in. Loud on the way out.',
    story:
      'Alphonso mango, habanero and a hit of orange zest. It starts like a smoothie and ends like a dare. Built for wings, grilled prawns and anything that needs a sweet-hot argument.',
    ingredients: 'Alphonso mango, habanero, orange zest, lime, white vinegar, sea salt',
    scoville: '28,000 SHU',
    tile: '#1B3BC0',
    ink: '#F6ECD6',
    badge: 'New',
    rating: 4.9,
    reviews: 96,
    images: [
      { src: '/img/mango-static-1.webp', alt: 'Bottle of Mango Static mango habanero sauce on a warm studio backdrop' },
      { src: '/img/mango-static-2.webp', alt: 'Mango Static bottle lit against a dark background' },
      { src: '/img/mango-static-3.webp', alt: 'Mango Static bottle in front of oversized type' },
    ],
    variants: [
      { id: 'mango-150', label: '150 ml', sku: 'SC-MNG-150', price: 1400 },
      { id: 'mango-250', label: '250 ml', sku: 'SC-MNG-250', price: 2200 },
    ],
    pairsWith: ['reaper-hour', 'ember'],
  },
  {
    slug: 'reaper-hour',
    name: 'Reaper Hour',
    flavour: 'Carolina reaper + blood orange',
    category: 'sauces',
    heat: 5,
    tagline: 'For the last hour of the night.',
    story:
      'Carolina reaper, blood orange and a little raw honey. The heat is not a joke: it lands late, it stays, and it brings friends. Use a spoon, not a pour. Keep away from anyone who says "I can handle spice".',
    ingredients: 'Carolina reaper, blood orange, raw honey, cider vinegar, garlic, sea salt',
    scoville: '220,000 SHU',
    tile: '#F0C33C',
    ink: '#170C08',
    badge: 'Hot',
    rating: 4.9,
    reviews: 311,
    images: [
      { src: '/img/reaper-hour-1.webp', alt: 'Bottle of Reaper Hour Carolina reaper sauce on a warm studio backdrop' },
      { src: '/img/reaper-hour-2.webp', alt: 'Reaper Hour bottle glowing against a dark background' },
      { src: '/img/reaper-hour-3.webp', alt: 'Reaper Hour bottle in front of oversized type' },
    ],
    variants: [
      { id: 'reaper-150', label: '150 ml', sku: 'SC-RPR-150', price: 1600 },
      { id: 'reaper-250', label: '250 ml', sku: 'SC-RPR-250', price: 2400 },
    ],
    pairsWith: ['mango-static', 'heat-kit'],
  },
  {
    slug: 'pineapple-ghost',
    name: 'Pineapple Ghost',
    flavour: 'Pineapple + ghost pepper',
    category: 'sauces',
    heat: 4,
    tagline: 'Tropical, then trouble.',
    story:
      'Grilled pineapple, ghost pepper and a splash of fish sauce for depth. It tastes like a holiday for about four seconds. Then the ghost pepper clocks in. Excellent on pork, rice and anything you were going to eat anyway.',
    ingredients: 'Grilled pineapple, ghost pepper, fish sauce, lime, rice vinegar, palm sugar',
    scoville: '85,000 SHU',
    tile: '#14100E',
    ink: '#F3E7CE',
    rating: 4.6,
    reviews: 74,
    images: [
      { src: '/img/pineapple-ghost-1.webp', alt: 'Bottle of Pineapple Ghost hot sauce on a warm studio backdrop' },
      { src: '/img/pineapple-ghost-2.webp', alt: 'Pineapple Ghost bottle under warm light against a dark background' },
      { src: '/img/pineapple-ghost-3.webp', alt: 'Pineapple Ghost bottle in front of oversized type' },
    ],
    variants: [
      { id: 'ghost-150', label: '150 ml', sku: 'SC-PGH-150', price: 1500 },
      { id: 'ghost-250', label: '250 ml', sku: 'SC-PGH-250', price: 2300 },
    ],
    pairsWith: ['verde-asesina', 'smoked-salt'],
  },
  {
    slug: 'blackout',
    name: 'Blackout',
    flavour: 'Black garlic + ancho',
    category: 'sauces',
    heat: 2,
    tagline: 'The quiet one.',
    story:
      'Black garlic aged six weeks, ancho chilli and a little molasses. Almost no burn, a lot of flavour. This is the bottle for people who want the taste of heat without the argument. Also the best thing to happen to a cheese toastie.',
    ingredients: 'Black garlic, ancho chilli, molasses, sherry vinegar, olive oil, sea salt',
    scoville: '1,200 SHU',
    tile: '#E6DCCB',
    ink: '#14100E',
    rating: 4.7,
    reviews: 141,
    images: [
      { src: '/img/blackout-1.webp', alt: 'Bottle of Blackout black garlic sauce on a warm studio backdrop' },
      { src: '/img/blackout-2.webp', alt: 'Blackout bottle against a dark background' },
      { src: '/img/blackout-3.webp', alt: 'Blackout bottle in front of oversized type' },
    ],
    variants: [
      { id: 'blackout-150', label: '150 ml', sku: 'SC-BLK-150', price: 1500 },
      { id: 'blackout-250', label: '250 ml', sku: 'SC-BLK-250', price: 2300 },
    ],
    pairsWith: ['ember', 'smoked-salt'],
  },
  {
    slug: 'heat-kit',
    name: 'The Full Heat Kit',
    flavour: 'Three sauces, one box',
    category: 'kits',
    heat: 5,
    tagline: 'Three bottles. One escalating problem.',
    story:
      'The complete ladder: Ember to start, Mango Static for the middle, Reaper Hour for the people who ask for it. Boxed with a heat guide card and shipped in recycled pulp. The gift that gets talked about at work on Monday.',
    ingredients: 'Ember 150 ml, Mango Static 150 ml, Reaper Hour 150 ml, heat guide card',
    scoville: '3,500 – 220,000 SHU',
    tile: '#E3D9C8',
    ink: '#14110E',
    badge: 'Save $6',
    rating: 5,
    reviews: 58,
    images: [
      { src: '/img/heat-kit-1.webp', alt: 'Three SCORCH hot sauce bottles standing together' },
      { src: '/img/heat-kit-2.webp', alt: 'Close crop of the three bottles in the heat kit' },
      { src: '/img/heat-kit-3.webp', alt: 'Reaper Hour bottle in front of oversized type' },
    ],
    variants: [{ id: 'kit-3', label: '3 × 150 ml', sku: 'SC-KIT-003', price: 4200 }],
    pairsWith: ['smoked-salt', 'reaper-hour'],
  },
  {
    slug: 'smoked-salt',
    name: 'Smoked Salt',
    flavour: 'Sea salt + chilli flake',
    category: 'pantry',
    heat: 1,
    tagline: 'Finish everything with it.',
    story:
      'Flaked sea salt smoked over oak, tossed with cracked chilli and a little lime zest. Not a sauce, not quite a spice. It goes on tomatoes, eggs, chips, margaritas, and once, memorably, on ice cream.',
    ingredients: 'Sea salt, oak smoke, chilli flake, lime zest',
    scoville: '600 SHU',
    tile: '#D8C5A8',
    ink: '#14100E',
    rating: 4.8,
    reviews: 203,
    images: [
      { src: '/img/smoked-salt-1.webp', alt: 'Jar of Smoked Salt on a warm studio backdrop' },
      { src: '/img/smoked-salt-2.webp', alt: 'Smoked Salt jar in front of oversized type' },
      { src: '/img/smoked-salt-3.webp', alt: 'Smoked Salt jar against a dark background' },
    ],
    variants: [{ id: 'salt-120', label: '120 g', sku: 'SC-SLT-120', price: 1200 }],
    pairsWith: ['ember', 'heat-kit'],
  },
];

export const bySlug = (slug: string): Product | undefined => products.find((p) => p.slug === slug);

export const fromPrice = (product: Product): number =>
  product.variants.reduce((min, v) => Math.min(min, v.price), product.variants[0].price);
