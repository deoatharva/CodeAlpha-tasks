const { db } = require('../config/db');
const bcrypt = require('bcryptjs');

const categories = [
  { id: 'compact', name: 'Compact', description: 'Pocket-sized and ultra-portable rain protection.' },
  { id: 'automatic', name: 'Automatic', description: 'Single-button auto-open and auto-close designs.' },
  { id: 'luxury', name: 'Luxury', description: 'Exquisite wooden handles, premium canopies, and Italian style.' },
  { id: 'windproof', name: 'Windproof', description: 'Double canopy construction tested to withstand 60+ mph winds.' },
  { id: 'golf', name: 'Golf', description: 'Oversized canopies for coverage on the course.' },
  { id: 'travel', name: 'Travel', description: 'Lightweight, quick-dry, and easy to pack.' },
  { id: 'kids', name: 'Kids', description: 'Fun, safe, lightweight, and colorful designs.' },
  { id: 'transparent', name: 'Transparent', description: 'Clear dome designs for high visibility and style.' },
  { id: 'designer', name: 'Designer', description: 'Fashion-forward prints, limited collections, and artistic frames.' },
  { id: 'folding', name: 'Folding', description: 'Traditional multi-fold umbrellas.' },
  { id: 'beach', name: 'Beach', description: 'UV-blocking, wind-vented large beach umbrellas.' },
  { id: 'patio', name: 'Patio', description: 'Durable, tiltable umbrellas for outdoor dining and gardens.' },
  { id: 'raincoats', name: 'Raincoats', description: 'Premium waterproof coats and ponchos.' },
  { id: 'accessories', name: 'Waterproof Accessories', description: 'Dry bags, waterproof sleeves, and care kits.' }
];

const products = [
  // Windproof
  {
    id: 'stormguard-navy',
    name: 'StormGuard Windproof Classic',
    slug: 'stormguard-windproof-classic',
    category: 'windproof',
    brand: 'VortexRain',
    color: 'Deep Navy',
    size: 'Standard',
    material: 'Premium Teflon Canopy, Carbon Fiber Ribs',
    windproofRating: 9,
    waterproofRating: 10,
    description: 'The StormGuard Classic is built to survive heavy storms. Armed with a reinforced double-canopy venting system, it lets wind pass through while keeping rain completely out.',
    specifications: {
      weight: '450g',
      openDiameter: '110cm',
      closedLength: '34cm',
      shaft: 'Heavy-duty steel'
    },
    warranty: 'Lifetime Warranty',
    price: 65.00,
    salePrice: 49.99,
    stock: 150,
    images: [
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1498842812179-c81beecf902c?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.8,
    reviews: [],
    featured: true,
    bestseller: true,
    createdAt: new Date().toISOString()
  },
  // Luxury
  {
    id: 'sir-regent-chestnut',
    name: 'Sir Regent Handcrafted Chestnut Umbrella',
    slug: 'sir-regent-handcrafted-chestnut',
    category: 'luxury',
    brand: 'RoyalCanopy',
    color: 'British Racing Green',
    size: 'Large',
    material: 'Hand-bent Chestnut Wood, Italian Twill Canopy',
    windproofRating: 8,
    waterproofRating: 9,
    description: 'A masterpiece of traditional craftsmanship. The shaft is carved from a single piece of chestnut wood, complemented by a luxurious solid brass collar and elegant weave canopy.',
    specifications: {
      weight: '620g',
      openDiameter: '115cm',
      closedLength: '95cm (Non-folding)',
      shaft: 'Single-piece Chestnut Wood'
    },
    warranty: '5-Year Premium Warranty',
    price: 180.00,
    salePrice: null,
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590244921951-3ac875f5762d?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviews: [],
    featured: true,
    bestseller: false,
    createdAt: new Date().toISOString()
  },
  // Compact
  {
    id: 'microflow-pocket-black',
    name: 'MicroFlow Pocket Umbrella',
    slug: 'microflow-pocket-umbrella',
    category: 'compact',
    brand: 'VortexRain',
    color: 'Carbon Black',
    size: 'Ultra-Compact',
    material: 'Aluminium Frame, 210T Ripstop Pongee',
    windproofRating: 6,
    waterproofRating: 9,
    description: 'Measuring just 18cm when closed, the MicroFlow Pocket fits easily into any handbag, glove box, or coat pocket, providing instant rain protection whenever you need it.',
    specifications: {
      weight: '220g',
      openDiameter: '92cm',
      closedLength: '18cm',
      shaft: '6-section Aviation Aluminium'
    },
    warranty: '2-Year Standard Warranty',
    price: 35.00,
    salePrice: 24.99,
    stock: 300,
    images: [
      'https://images.unsplash.com/photo-1565674484371-a90094649d30?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.3,
    reviews: [],
    featured: false,
    bestseller: true,
    createdAt: new Date().toISOString()
  },
  // Automatic
  {
    id: 'autoclose-executive',
    name: 'AutoClose Executive Umbrella',
    slug: 'autoclose-executive-umbrella',
    category: 'automatic',
    brand: 'DryStep',
    color: 'Slate Grey',
    size: 'Standard',
    material: 'Reinforced Steel Frame, Teflon-shielded Canopy',
    windproofRating: 8,
    waterproofRating: 9,
    description: 'Open and collapse the canopy instantly at the press of a single button. Designed with a premium rubberized handle for comfort and a firm grip in wet weather.',
    specifications: {
      weight: '380g',
      openDiameter: '102cm',
      closedLength: '28cm',
      shaft: 'Hardened Steel'
    },
    warranty: 'Lifetime Warranty',
    price: 45.00,
    salePrice: 39.99,
    stock: 200,
    images: [
      'https://images.unsplash.com/photo-1549417229-aa67d3263c09?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.6,
    reviews: [],
    featured: true,
    bestseller: false,
    createdAt: new Date().toISOString()
  },
  // Golf
  {
    id: 'fairway-titan-68',
    name: 'Fairway Titan 68" Golf Umbrella',
    slug: 'fairway-titan-68-golf',
    category: 'golf',
    brand: 'VortexRain',
    color: 'Black & White Grid',
    size: 'Oversized',
    material: 'Fiberglass Non-conductive Frame, Double Canopy Teflon',
    windproofRating: 10,
    waterproofRating: 10,
    description: 'Unmatched 68-inch coverage designed for golfers and outdoor professionals. Features a lightweight, non-conductive fiberglass shaft for storm safety on the course.',
    specifications: {
      weight: '750g',
      openDiameter: '150cm',
      closedLength: '105cm (Non-folding)',
      shaft: 'Industrial Fiberglass'
    },
    warranty: 'Lifetime Warranty',
    price: 85.00,
    salePrice: 74.99,
    stock: 80,
    images: [
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.7,
    reviews: [],
    featured: false,
    bestseller: true,
    createdAt: new Date().toISOString()
  },
  // Transparent
  {
    id: 'clairvoyant-clear-dome',
    name: 'Clairvoyant Panoramic Clear Dome',
    slug: 'clairvoyant-panoramic-clear-dome',
    category: 'transparent',
    brand: 'RoyalCanopy',
    color: 'Crystal Clear',
    size: 'Standard Dome',
    material: 'Premium TPU Film, Fiberglass Ribs',
    windproofRating: 7,
    waterproofRating: 10,
    description: 'Stay completely protected and see the world around you with our deep-dome transparent umbrella. Perfect for weddings, photography, and stylish city strolls.',
    specifications: {
      weight: '340g',
      openDiameter: '98cm',
      closedLength: '88cm (Non-folding)',
      shaft: 'Polished Chrome'
    },
    warranty: '1-Year Warranty',
    price: 29.99,
    salePrice: null,
    stock: 120,
    images: [
      'https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.5,
    reviews: [],
    featured: true,
    bestseller: true,
    createdAt: new Date().toISOString()
  },
  // Patio
  {
    id: 'solara-tilt-patio-9',
    name: 'Solara 9ft Sun & Rain Patio Umbrella',
    slug: 'solara-tilt-patio-9ft',
    category: 'patio',
    brand: 'Outdoorsy',
    color: 'Desert Sand',
    size: '9ft Canopy',
    material: 'Rust-free Powder Coated Aluminium, Fade-resistant Polyester',
    windproofRating: 8,
    waterproofRating: 9,
    description: 'Transform your backyard with our heavy-duty tilt patio umbrella. Waterproof coating prevents water accumulation, while the UV-shield block protects from sunlight.',
    specifications: {
      weight: '4800g',
      openDiameter: '274cm',
      closedLength: '150cm (Detachable pole)',
      shaft: 'Powder-coated Aluminium'
    },
    warranty: '3-Year Fabric Warranty',
    price: 150.00,
    salePrice: 129.99,
    stock: 45,
    images: [
      'https://images.unsplash.com/photo-1571244856002-39c2794cc7d4?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.4,
    reviews: [],
    featured: false,
    bestseller: false,
    createdAt: new Date().toISOString()
  },
  // Raincoats
  {
    id: 'rainshield-poncho-elite',
    name: 'RainShield Tech Raincoat Elite',
    slug: 'rainshield-tech-raincoat-elite',
    category: 'raincoats',
    brand: 'DryStep',
    color: 'Matte Yellow',
    size: 'Unisex Medium/Large',
    material: '3-Layer Waterproof Breathable Nylon',
    windproofRating: 10,
    waterproofRating: 10,
    description: 'An advanced waterproof coat designed with welded seams, waterproof zippers, and an adjustable peaked hood. Completely windproof and highly breathable.',
    specifications: {
      weight: '520g',
      waterproofIndex: '15,000mm hydrostatic head',
      breathability: '10,000g/m²/24h'
    },
    warranty: '3-Year Warranty',
    price: 110.00,
    salePrice: 89.99,
    stock: 75,
    images: [
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    reviews: [],
    featured: true,
    bestseller: true,
    createdAt: new Date().toISOString()
  }
];

const coupons = [
  {
    code: 'RAINY20',
    discountType: 'percentage',
    discountValue: 20,
    expiryDate: '2026-12-31T23:59:59.000Z',
    usageLimit: 1000,
    usageCount: 0
  },
  {
    code: 'BIGDRIP15',
    discountType: 'flat',
    discountValue: 15.00,
    expiryDate: '2026-10-31T23:59:59.000Z',
    usageLimit: 200,
    usageCount: 0
  },
  {
    code: 'FREESHIP',
    discountType: 'flat',
    discountValue: 5.00, // Covers standard shipping
    expiryDate: '2026-12-31T23:59:59.000Z',
    usageLimit: 500,
    usageCount: 0
  }
];

const blogs = [
  {
    blogId: 'buying-guide-2026',
    title: 'The Ultimate Umbrella Buying Guide',
    slug: 'the-ultimate-umbrella-buying-guide',
    category: 'Umbrella Buying Guides',
    content: `
# How to Choose the Best Umbrella for Your Lifestyle

When rain starts pouring, a good umbrella is your best friend. But with hundreds of options on the market, choosing the right one can be overwhelming. Here is a breakdown of what to look for in a quality umbrella.

## 1. Wind Resistance: Canopy Ventilation
Cheap umbrellas flip inside out at the slightest breeze. Look for a **double-canopy design**. This allows wind vents to release air pressure from underneath, while keeping rainwater from entering.

## 2. Frame Material: carbon fiber vs steel
- **Fiberglass/Carbon Fiber**: Lightweight, highly flexible, bends under wind instead of snapping.
- **Aluminium**: Very light, but vulnerable in strong gales.
- **Steel**: Heavy and extremely strong, but doesn't bend easily.

## 3. Fabric Treatment: Teflon Coating
Most standard canopies are made of polyester. Premium umbrellas use a **Teflon canopy coating** which repels water completely, allowing you to shake the umbrella dry instantly before packing.
    `,
    featuredImage: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
    author: 'Elena Winters',
    publishedAt: new Date().toISOString()
  },
  {
    blogId: 'rainy-travel-essentials',
    title: 'Rainy Day Travel Essentials: How to Pack Light',
    slug: 'rainy-day-travel-essentials',
    category: 'Travel Essentials',
    content: `
# Rainy Day Travel Essentials: How to Pack Light

Traveling during the rainy season doesn't mean carrying a heavy load of damp items. With the right gear, you can stay completely dry without checking in large bags.

## 1. The Micro Pocket Umbrella
Carry an ultra-compact umbrella under 20cm long. It slots into side pockets and weighs less than 250g.

## 2. Fast-Drying Materials
Choose garments and umbrellas with hydrophobic coatings. Quick-dry synthetic travel pants and Teflon-treated canopies ensure you don't carry damp moisture into planes or trains.

## 3. Waterproof Tech Sleeves
Always protect your passports, documents, and devices with TPU-sealed waterproof sleeves inside your primary backpack.
    `,
    featuredImage: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
    author: 'Marcus Vance',
    publishedAt: new Date().toISOString()
  }
];

async function seed() {
  console.log('Starting Database Seeding Process...');

  try {
    // 1. Seed Categories
    console.log('Seeding Categories...');
    for (const cat of categories) {
      await db.collection('categories').doc(cat.id).set(cat);
    }
    console.log(`Seeded ${categories.length} categories.`);

    // 2. Seed Products
    console.log('Seeding Products...');
    for (const prod of products) {
      await db.collection('products').doc(prod.id).set(prod);
    }
    console.log(`Seeded ${products.length} products.`);

    // 3. Seed Coupons
    console.log('Seeding Coupons...');
    for (const coup of coupons) {
      await db.collection('coupons').doc(coup.code).set(coup);
    }
    console.log(`Seeded ${coupons.length} coupons.`);

    // 4. Seed Blogs
    console.log('Seeding Blogs...');
    for (const blog of blogs) {
      await db.collection('blogs').doc(blog.blogId).set(blog);
    }
    console.log(`Seeded ${blogs.length} blogs.`);

    // 5. Seed Users (Demo Admin and Demo Customer)
    console.log('Seeding Users...');
    const hashedAdminPassword = await bcrypt.hash('Admin@hub123', 10);
    const hashedCustomerPassword = await bcrypt.hash('User@hub123', 10);

    const adminUser = {
      uid: 'admin_demo_uid',
      fullName: 'UmbrellaHub Admin',
      email: 'admin@umbrellahub.com',
      phone: '+18005550199',
      role: 'admin',
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
      passwordHash: hashedAdminPassword // local login backup
    };

    const customerUser = {
      uid: 'customer_demo_uid',
      fullName: 'Jane Raindancer',
      email: 'customer@umbrellahub.com',
      phone: '+18005550122',
      role: 'customer',
      addresses: [
        {
          id: 'addr_1',
          street: '456 Drizzle Lane',
          city: 'Seattle',
          state: 'WA',
          zip: '98101',
          country: 'United States',
          isDefault: true
        }
      ],
      wishlist: ['stormguard-navy'],
      createdAt: new Date().toISOString(),
      passwordHash: hashedCustomerPassword // local login backup
    };

    await db.collection('users').doc(adminUser.uid).set(adminUser);
    await db.collection('users').doc(customerUser.uid).set(customerUser);
    console.log('Seeded demo users.');

    // 6. Seed some mock reviews
    console.log('Seeding Reviews...');
    const mockReviews = [
      {
        reviewId: 'rev_1',
        productId: 'stormguard-navy',
        userId: 'customer_demo_uid',
        userName: 'Jane Raindancer',
        rating: 5,
        comment: 'This windproof umbrella survived a storm in Seattle with zero issues! Absolutely worth the premium price.',
        createdAt: new Date().toISOString(),
        approved: true
      },
      {
        reviewId: 'rev_2',
        productId: 'stormguard-navy',
        userId: 'customer_demo_uid',
        userName: 'Jane Raindancer',
        rating: 4,
        comment: 'Very solid handle grip, though it is slightly heavier than my old basic one.',
        createdAt: new Date().toISOString(),
        approved: true
      }
    ];

    for (const rev of mockReviews) {
      await db.collection('reviews').doc(rev.reviewId).set(rev);
      
      // Update the product's average rating and add review ref
      const prodRef = db.collection('products').doc(rev.productId);
      const snap = await prodRef.get();
      if (snap.exists) {
        const prodData = snap.data();
        const reviewsArray = prodData.reviews || [];
        reviewsArray.push(rev.reviewId);
        await prodRef.update({
          reviews: reviewsArray,
          rating: 4.8 // Seed average
        });
      }
    }
    console.log('Seeded reviews and updated product ratings.');

    console.log('Database Seeding Completed Successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Run if called directly
if (require.main === module) {
  seed();
}

module.exports = seed;
