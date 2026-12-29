import { VidexAd } from '../types';

export const MARKETING_CATEGORIES: string[] = [
  "Real Estate & Luxury",
  "Luxury Real Estate",
  "Commercial Real Estate",
  "Digital Marketing & SEO",
  "SaaS & Cloud Software",
  "Cloud Services",
  "E-Commerce & DTC Retail",
  "Automotive & Electric Vehicles",
  "FinTech & Neo-Banking",
  "AI & Machine Learning",
  "CyberSecurity",
  "Web3 & Crypto Assets",
  "Health & Longevity",
  "Fitness & Gym Apparel",
  "Mobile Gaming & Esports",
  "EdTech & Online Courses",
  "Travel & Luxury Resorts",
  "Fashion & Streetwear",
  "Food Delivery & Dining",
  "Home Improvement & Smart Home",
  "Solar Energy & Cleantech",
  "Investment & Wealth Management",
  "Creator Tools & Video Editing",
  "B2B Lead Generation",
  "Personal Finance & Credit",
  "Pet Supplies & Nutrition",
  "Streaming Services & Music",
  "Cosmetics & Skincare",
  "Coffee & Craft Beverages",
  "Logistics & Supply Chain",
  "Legal Tech & Consulting",
  "Human Resources & Hiring",
  "Project Management Tools",
  "Podcast Hosting & Audio",
  "Smartphones & Mobile Gadgets",
  "Smartwatches & Wearables",
  "Interior Design & Furniture",
  "Wine & Craft Spirits",
  "Mental Health & Teletherapy",
  "Car Insurance & Mobility",
  "Consumer Electronics & Drones",
  "Photography & Camera Gear",
  "Outdoor Gear & Camping",
  "Eco-friendly Packaging",
  "Coworking & Office Spaces",
  "Organic Grocery & Meal Kits",
  "Jewelry & Luxury Watches",
  "Dentistry & Oral Care",
  "Online Masterclasses",
  "Event Management & Ticketing",
  "Bicycle & E-Mobility",
  "Baby & Parenting Products",
  "Virtual Private Networks (VPN)",
  "Web Hosting & Domain Names",
  "Accounting & Invoicing",
  "Customer Support CRM",
  "Influencer Marketing Platforms",
  "Affiliate Marketing Networks",
  "Email Marketing & Automations",
  "Commercial Real Estate",
  "Yacht & Jet Charters",
  "Sleep Tech & Mattresses",
  "Clean Beauty & Hair Care",
  "Plant-based Foods & Supplements",
  "Veterinary Telehealth",
  "Solar Batteries & Off-Grid",
  "Home Security & CCTV",
  "Audio & Hi-Fi Headphones",
  "Gaming Hardware & Monitors",
  "Sports Betting & Analytics",
  "Golf Gear & Luxury Clubs",
  "Tennis & Pickleball Gear",
  "Martial Arts & Combat Sports",
  "Spas & Wellness Retreats",
  "Airline & Private Flights",
  "Language Learning Apps",
  "Kids Coding & STEM Kits",
  "Crowdfunding & Startup Investing",
  "Book Publishing & Audiobooks",
  "Art & NFT Galleries",
  "Antique & Luxury Auctions",
  "Smart Kitchen Appliances",
  "Sustainable Fashion & Shoes",
  "Hiking & Trekking Expeditions",
  "Scuba Diving & Watersports",
  "Skiing & Winter Resorts",
  "Music Instruments & Synths",
  "Home Barista & Espresso Machines",
  "Bespoke Tailoring & Suits",
  "Zero-Proof Beverages & Mocktails",
  "Smart Garden & Hydroponics",
  "Air Purifiers & Clean Air",
  "EV Charging Networks & Home Wallboxes",
  "Luggage & Travel Bags",
  "Optometry & Designer Eyewear",
  "Digital Notary & Legal Forms",
  "Medical Devices & Diagnostics",
  "Robotics & Home Automation",
  "Virtual Reality & Headsets",
  "DevOps & Cloud Infrastructure",
  "Data Analytics & Business Intelligence",
  "API Gateways & Microservices",
  "Social Media Analytics"
];

export interface AdTargetCategory {
  id: string;
  name: string;
  group?: string;
  targetAudience?: string;
  keywords: string[];
  icon?: string;
}

export const AD_TARGET_CATEGORIES: AdTargetCategory[] = MARKETING_CATEGORIES.map((cat, idx) => {
  const words = cat.toLowerCase().replace(/&/g, '').split(' ').filter(w => w.length > 2);
  const id = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    id,
    name: cat,
    group: idx < 20 ? 'Tech & Digital' : idx < 40 ? 'Finance & Business' : idx < 60 ? 'Lifestyle & Goods' : idx < 80 ? 'Media & Commerce' : 'Services & Industry',
    targetAudience: `Audience interested in ${cat}, with high intent across video streaming and contextual programming.`,
    keywords: words,
    icon: 'tag'
  };
});

export interface MotionStyleDefinition {
  id: 'kinetic' | 'neon-pulse' | 'parallax-3d' | 'particles' | 'glass-shimmer' | 'cinematic-zoom';
  name: string;
  label: string;
  description: string;
  accent: string;
  badge: string;
}

export const MOTION_AD_STYLES: MotionStyleDefinition[] = [
  {
    id: 'kinetic',
    name: 'Kinetic Typography',
    label: 'Kinetic Typography',
    description: 'Dynamic word-by-word rhythmic text animation with high-velocity tracking and scale accents.',
    accent: '#3b82f6',
    badge: 'KINETIC'
  },
  {
    id: 'neon-pulse',
    name: 'Neon Cyber Pulse',
    label: 'Neon Cyber Pulse',
    description: 'Electric pulsing aura borders, cybernetic glow highlights, and energized accent ring.',
    accent: '#06b6d4',
    badge: 'NEON'
  },
  {
    id: 'parallax-3d',
    name: '3D Parallax Tilt',
    label: '3D Parallax Tilt',
    description: 'Interactive gyroscope/mouse perspective tilt with layered depth and dynamic specular reflections.',
    accent: '#8b5cf6',
    badge: '3D TILT'
  },
  {
    id: 'particles',
    name: 'Particle Sparkle Field',
    label: 'Particle Sparkle Field',
    description: 'Ambient luminous drifting particles and starlight burst effects framing the video creative.',
    accent: '#f59e0b',
    badge: 'PARTICLES'
  },
  {
    id: 'glass-shimmer',
    name: 'Glass Hologram Sweep',
    label: 'Glass Hologram Sweep',
    description: 'Continuous chromatic light sweep across glassmorphic frosted frame with crystalline edges.',
    accent: '#ec4899',
    badge: 'HOLOGRAPHIC'
  },
  {
    id: 'cinematic-zoom',
    name: 'Cinematic Ken Burns',
    label: 'Cinematic Ken Burns',
    description: 'Slow, cinematic scale-zoom camera pan effect creating immersive documentary-grade presence.',
    accent: '#10b981',
    badge: 'CINEMATIC'
  }
];

export const SAMPLE_REAL_ESTATE_MOTION_ADS: VidexAd[] = [
  {
    id: 'videx-ad-realestate-dlf',
    title: 'DLF Cybercity Sky Penthouses & Signature Towers',
    advertiser: 'DLF Luxury Real Estate',
    description: 'Ultra-luxury 4 & 5 BHK sky duplex penthouses with private heated infinity pools, 360° panoramic skyline vistas, and bespoke concierge services.',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    type: 'video',
    duration: 20,
    aspectRatio: '16:9',
    targetUrl: 'https://dlf.in/luxury-residences',
    isActive: false,
    category: 'Real Estate & Luxury',
    ctaText: 'Schedule Villa Tour',
    badge: 'ULTRA LUXURY',
    discountCode: 'DLFSKY2026',
    rating: 4.9,
    audioEnabled: true,
    overlayText: 'Exclusive Sky Duplex Penthouses · Private Heated Infinity Pools',
    overlaySubtext: 'DLF Signature Towers · Limited VIP Invitations Open',
    colorTheme: 'from-amber-500 via-yellow-600 to-zinc-950',
    isMotionAd: true,
    motionStyle: 'parallax-3d',
    motionSpeed: 'smooth',
    motionAccentColor: '#f59e0b',
    motionInteractive: true
  },
  {
    id: 'videx-ad-realestate-sobha',
    title: 'Sobha Palm Grove Smart Luxury Eco-Villas',
    advertiser: 'Sobha Developers',
    description: 'Private 4-acre smart eco-villas featuring German modular architecture, landscaped Zen gardens, solar microgrids, and biometric automation.',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    type: 'video',
    duration: 15,
    aspectRatio: '9:16',
    targetUrl: 'https://sobha.com/luxury-villas',
    isActive: false,
    category: 'Real Estate & Luxury',
    ctaText: 'Download Brochure & Plan',
    badge: 'SMART VILLA',
    discountCode: 'SOBHA2026',
    rating: 4.9,
    audioEnabled: true,
    overlayText: 'Smart 4-Acre Private Eco-Villas · Solar Integrated Living',
    overlaySubtext: 'Sobha Palm Grove Estates · German Engineered Living',
    colorTheme: 'from-emerald-600 via-teal-700 to-zinc-950',
    isMotionAd: true,
    motionStyle: 'neon-pulse',
    motionSpeed: 'normal',
    motionAccentColor: '#10b981',
    motionInteractive: true
  },
  {
    id: 'videx-ad-realestate-beverly',
    title: 'Beverly Hills Signature Modern Mansions',
    advertiser: "Christie's International Real Estate",
    description: 'Iconic modern architectural masterpiece with cantilevered terraces, zero-edge infinity pool, 12-car collector gallery, and climate wine cellar.',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackSeeTheWorld.mp4',
    type: 'video',
    duration: 15,
    aspectRatio: '16:9',
    targetUrl: 'https://christiesrealestate.com/luxury-estates',
    isActive: false,
    category: 'Real Estate & Luxury',
    ctaText: 'View Architectural Film',
    badge: 'WORLD CLASS',
    discountCode: 'BEVERLYLUX',
    rating: 5.0,
    audioEnabled: true,
    overlayText: 'Cantilevered Modern Architectural Masterpiece · 14,000 Sq Ft',
    overlaySubtext: "Christie's International Real Estate · Private Showing by Appointment",
    colorTheme: 'from-slate-800 via-zinc-900 to-black',
    isMotionAd: true,
    motionStyle: 'cinematic-zoom',
    motionSpeed: 'smooth',
    motionAccentColor: '#d97706',
    motionInteractive: true
  },
  {
    id: 'videx-ad-realestate-godrej',
    title: 'Godrej Horizon Waterfront Sky Residences',
    advertiser: 'Godrej Properties',
    description: 'Breathtaking 180° oceanfront luxury condominiums with Italian marble finishes, private marina club berths, and five-star resort amenities.',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    type: 'video',
    duration: 20,
    aspectRatio: '16:9',
    targetUrl: 'https://godrejproperties.com/waterfront',
    isActive: false,
    category: 'Real Estate & Luxury',
    ctaText: 'Book VIP Preview',
    badge: 'OCEANFRONT',
    discountCode: 'GODREJOASIS',
    rating: 4.9,
    audioEnabled: true,
    overlayText: '180° Oceanfront Panoramic Condominiums · Private Yacht Berths',
    overlaySubtext: 'Godrej Horizon Waterfront · Now Open for VIP Reservations',
    colorTheme: 'from-cyan-600 via-blue-700 to-slate-950',
    isMotionAd: true,
    motionStyle: 'kinetic',
    motionSpeed: 'normal',
    motionAccentColor: '#06b6d4',
    motionInteractive: true
  },
  {
    id: 'videx-ad-realestate-lodha',
    title: "Lodha Altamount Billionaires' Row Sky Mansions",
    advertiser: 'Lodha Luxury Living',
    description: "Cantilevered glass sky mansions on Billionaires' Row with double-height atriums, private Michelin-star in-residence dining, and private helipad access.",
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    type: 'video',
    duration: 10,
    aspectRatio: '9:16',
    targetUrl: 'https://lodhagroup.com/billionaires-row',
    isActive: false,
    category: 'Real Estate & Luxury',
    ctaText: 'Request Private Showing',
    badge: 'BILLIONAIRES ROW',
    discountCode: 'LODHAALT',
    rating: 5.0,
    audioEnabled: true,
    overlayText: "Billionaires' Row Ultra Sky Mansions · Double Height Atriums",
    overlaySubtext: 'Lodha Altamount · Private Showing by Invitation Only',
    colorTheme: 'from-purple-900 via-zinc-900 to-black',
    isMotionAd: true,
    motionStyle: 'glass-shimmer',
    motionSpeed: 'smooth',
    motionAccentColor: '#8b5cf6',
    motionInteractive: true
  },
  {
    id: 'videx-ad-realestate-prestige',
    title: 'Prestige Lakeside Habitat Championship Golf Condos',
    advertiser: 'Prestige Group',
    description: '102 acres of rolling green township overlooking serene waters with 18-hole championship putting greens, Olympic lap pools, and luxury clubhouse.',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    type: 'video',
    duration: 15,
    aspectRatio: '16:9',
    targetUrl: 'https://prestigeconstructions.com/lakeside',
    isActive: false,
    category: 'Real Estate & Luxury',
    ctaText: 'Explore Lakeside Living',
    badge: '102 ACRE GREENS',
    discountCode: 'PRESTIGE2026',
    rating: 4.8,
    audioEnabled: true,
    overlayText: '102-Acre Championship Golf Community · Lakeside Living',
    overlaySubtext: 'Prestige Lakeside Habitat · 2, 3 & 4 BHK Luxury Suites',
    colorTheme: 'from-teal-600 via-emerald-700 to-zinc-900',
    isMotionAd: true,
    motionStyle: 'particles',
    motionSpeed: 'normal',
    motionAccentColor: '#10b981',
    motionInteractive: true
  }
];

export const AI_VIDEO_MOTION_ADS: VidexAd[] = [
  ...SAMPLE_REAL_ESTATE_MOTION_ADS,
  {
    "id": "videx-ad-mktg-001",
    "title": "Experience Digital Marketing & SEO Excellence",
    "advertiser": "Digital Studio",
    "description": "Discover leading-edge solutions in Digital Marketing & SEO. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/digital-marketing-and-seo",
    "isActive": false,
    "category": "Digital Marketing & SEO",
    "ctaText": "Learn More",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Digital Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-002",
    "title": "Experience SaaS & Cloud Software Excellence",
    "advertiser": "SaaS Pro",
    "description": "Discover leading-edge solutions in SaaS & Cloud Software. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/saas-and-cloud-software",
    "isActive": false,
    "category": "SaaS & Cloud Software",
    "ctaText": "Shop Now",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with SaaS Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-003",
    "title": "Experience E-Commerce & DTC Retail Excellence",
    "advertiser": "E-Commerce Pro",
    "description": "Discover leading-edge solutions in E-Commerce & DTC Retail. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/e-commerce-and-dtc-retail",
    "isActive": false,
    "category": "E-Commerce & DTC Retail",
    "ctaText": "Claim 50% Off",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with E-Commerce Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-004",
    "title": "Experience Luxury Real Estate Excellence",
    "advertiser": "Skyline Premier Residences",
    "description": "Discover leading-edge solutions in Luxury Real Estate. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/luxury-real-estate",
    "isActive": false,
    "category": "Luxury Real Estate",
    "ctaText": "Start Free Trial",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Skyline Premier Residences",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-005",
    "title": "Experience Automotive & Electric Vehicles Excellence",
    "advertiser": "Apex Electrics Motors",
    "description": "Discover leading-edge solutions in Automotive & Electric Vehicles. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/automotive-and-electric-vehicles",
    "isActive": false,
    "category": "Automotive & Electric Vehicles",
    "ctaText": "Book VIP Demo",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Apex Electrics Motors",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-006",
    "title": "Experience FinTech & Neo-Banking Excellence",
    "advertiser": "Horizon NeoPay",
    "description": "Discover leading-edge solutions in FinTech & Neo-Banking. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/fintech-and-neo-banking",
    "isActive": false,
    "category": "FinTech & Neo-Banking",
    "ctaText": "Get Started",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Horizon NeoPay",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-007",
    "title": "Experience AI & Machine Learning Excellence",
    "advertiser": "Nexus AI Labs",
    "description": "Discover leading-edge solutions in AI & Machine Learning. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/ai-and-machine-learning",
    "isActive": false,
    "category": "AI & Machine Learning",
    "ctaText": "Download App",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Nexus AI Labs",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-008",
    "title": "Experience CyberSecurity Excellence",
    "advertiser": "CyberSecurity Pro",
    "description": "Discover leading-edge solutions in CyberSecurity. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/cybersecurity",
    "isActive": false,
    "category": "CyberSecurity",
    "ctaText": "Explore Now",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with CyberSecurity Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-009",
    "title": "Experience Web3 & Crypto Assets Excellence",
    "advertiser": "Aetherium Network",
    "description": "Discover leading-edge solutions in Web3 & Crypto Assets. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/web3-and-crypto-assets",
    "isActive": false,
    "category": "Web3 & Crypto Assets",
    "ctaText": "Learn More",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Aetherium Network",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-010",
    "title": "Experience Health & Longevity Excellence",
    "advertiser": "Health Pro",
    "description": "Discover leading-edge solutions in Health & Longevity. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/health-and-longevity",
    "isActive": false,
    "category": "Health & Longevity",
    "ctaText": "Shop Now",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Health Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-011",
    "title": "Experience Fitness & Gym Apparel Excellence",
    "advertiser": "Titan Peak Athletic",
    "description": "Discover leading-edge solutions in Fitness & Gym Apparel. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/fitness-and-gym-apparel",
    "isActive": false,
    "category": "Fitness & Gym Apparel",
    "ctaText": "Claim 50% Off",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Titan Peak Athletic",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-012",
    "title": "Experience Mobile Gaming & Esports Excellence",
    "advertiser": "Mobile Studio",
    "description": "Discover leading-edge solutions in Mobile Gaming & Esports. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/mobile-gaming-and-esports",
    "isActive": false,
    "category": "Mobile Gaming & Esports",
    "ctaText": "Start Free Trial",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Mobile Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-013",
    "title": "Experience EdTech & Online Courses Excellence",
    "advertiser": "EdTech Pro",
    "description": "Discover leading-edge solutions in EdTech & Online Courses. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/edtech-and-online-courses",
    "isActive": false,
    "category": "EdTech & Online Courses",
    "ctaText": "Book VIP Demo",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with EdTech Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-014",
    "title": "Experience Travel & Luxury Resorts Excellence",
    "advertiser": "Travel Pro",
    "description": "Discover leading-edge solutions in Travel & Luxury Resorts. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/travel-and-luxury-resorts",
    "isActive": false,
    "category": "Travel & Luxury Resorts",
    "ctaText": "Get Started",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Travel Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-015",
    "title": "Experience Fashion & Streetwear Excellence",
    "advertiser": "Fashion Pro",
    "description": "Discover leading-edge solutions in Fashion & Streetwear. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/fashion-and-streetwear",
    "isActive": false,
    "category": "Fashion & Streetwear",
    "ctaText": "Download App",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Fashion Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-016",
    "title": "Experience Food Delivery & Dining Excellence",
    "advertiser": "Food Studio",
    "description": "Discover leading-edge solutions in Food Delivery & Dining. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/food-delivery-and-dining",
    "isActive": false,
    "category": "Food Delivery & Dining",
    "ctaText": "Explore Now",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Food Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-017",
    "title": "Experience Home Improvement & Smart Home Excellence",
    "advertiser": "Home Studio",
    "description": "Discover leading-edge solutions in Home Improvement & Smart Home. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/home-improvement-and-smart-home",
    "isActive": false,
    "category": "Home Improvement & Smart Home",
    "ctaText": "Learn More",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Home Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-018",
    "title": "Experience Solar Energy & Cleantech Excellence",
    "advertiser": "Solar Studio",
    "description": "Discover leading-edge solutions in Solar Energy & Cleantech. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/solar-energy-and-cleantech",
    "isActive": false,
    "category": "Solar Energy & Cleantech",
    "ctaText": "Shop Now",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Solar Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-019",
    "title": "Experience Investment & Wealth Management Excellence",
    "advertiser": "Investment Pro",
    "description": "Discover leading-edge solutions in Investment & Wealth Management. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/investment-and-wealth-management",
    "isActive": false,
    "category": "Investment & Wealth Management",
    "ctaText": "Claim 50% Off",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Investment Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-020",
    "title": "Experience Creator Tools & Video Editing Excellence",
    "advertiser": "Creator Studio",
    "description": "Discover leading-edge solutions in Creator Tools & Video Editing. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/creator-tools-and-video-editing",
    "isActive": false,
    "category": "Creator Tools & Video Editing",
    "ctaText": "Start Free Trial",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Creator Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-021",
    "title": "Experience B2B Lead Generation Excellence",
    "advertiser": "B2B Studio",
    "description": "Discover leading-edge solutions in B2B Lead Generation. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/b2b-lead-generation",
    "isActive": false,
    "category": "B2B Lead Generation",
    "ctaText": "Book VIP Demo",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with B2B Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-022",
    "title": "Experience Personal Finance & Credit Excellence",
    "advertiser": "Personal Studio",
    "description": "Discover leading-edge solutions in Personal Finance & Credit. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/personal-finance-and-credit",
    "isActive": false,
    "category": "Personal Finance & Credit",
    "ctaText": "Get Started",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Personal Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-023",
    "title": "Experience Pet Supplies & Nutrition Excellence",
    "advertiser": "Pet Studio",
    "description": "Discover leading-edge solutions in Pet Supplies & Nutrition. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/pet-supplies-and-nutrition",
    "isActive": false,
    "category": "Pet Supplies & Nutrition",
    "ctaText": "Download App",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Pet Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-024",
    "title": "Experience Streaming Services & Music Excellence",
    "advertiser": "Streaming Studio",
    "description": "Discover leading-edge solutions in Streaming Services & Music. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/streaming-services-and-music",
    "isActive": false,
    "category": "Streaming Services & Music",
    "ctaText": "Explore Now",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Streaming Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-025",
    "title": "Experience Cosmetics & Skincare Excellence",
    "advertiser": "Cosmetics Pro",
    "description": "Discover leading-edge solutions in Cosmetics & Skincare. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/cosmetics-and-skincare",
    "isActive": false,
    "category": "Cosmetics & Skincare",
    "ctaText": "Learn More",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Cosmetics Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-026",
    "title": "Experience Coffee & Craft Beverages Excellence",
    "advertiser": "Coffee Pro",
    "description": "Discover leading-edge solutions in Coffee & Craft Beverages. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/coffee-and-craft-beverages",
    "isActive": false,
    "category": "Coffee & Craft Beverages",
    "ctaText": "Shop Now",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Coffee Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-027",
    "title": "Experience Logistics & Supply Chain Excellence",
    "advertiser": "Logistics Pro",
    "description": "Discover leading-edge solutions in Logistics & Supply Chain. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/logistics-and-supply-chain",
    "isActive": false,
    "category": "Logistics & Supply Chain",
    "ctaText": "Claim 50% Off",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Logistics Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-028",
    "title": "Experience Legal Tech & Consulting Excellence",
    "advertiser": "Legal Studio",
    "description": "Discover leading-edge solutions in Legal Tech & Consulting. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/legal-tech-and-consulting",
    "isActive": false,
    "category": "Legal Tech & Consulting",
    "ctaText": "Start Free Trial",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Legal Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-029",
    "title": "Experience Human Resources & Hiring Excellence",
    "advertiser": "Human Studio",
    "description": "Discover leading-edge solutions in Human Resources & Hiring. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/human-resources-and-hiring",
    "isActive": false,
    "category": "Human Resources & Hiring",
    "ctaText": "Book VIP Demo",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Human Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-030",
    "title": "Experience Project Management Tools Excellence",
    "advertiser": "Project Studio",
    "description": "Discover leading-edge solutions in Project Management Tools. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/project-management-tools",
    "isActive": false,
    "category": "Project Management Tools",
    "ctaText": "Get Started",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Project Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-031",
    "title": "Experience Podcast Hosting & Audio Excellence",
    "advertiser": "Podcast Studio",
    "description": "Discover leading-edge solutions in Podcast Hosting & Audio. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/podcast-hosting-and-audio",
    "isActive": false,
    "category": "Podcast Hosting & Audio",
    "ctaText": "Download App",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Podcast Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-032",
    "title": "Experience Smartphones & Mobile Gadgets Excellence",
    "advertiser": "Smartphones Pro",
    "description": "Discover leading-edge solutions in Smartphones & Mobile Gadgets. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/smartphones-and-mobile-gadgets",
    "isActive": false,
    "category": "Smartphones & Mobile Gadgets",
    "ctaText": "Explore Now",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Smartphones Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-033",
    "title": "Experience Smartwatches & Wearables Excellence",
    "advertiser": "Smartwatches Pro",
    "description": "Discover leading-edge solutions in Smartwatches & Wearables. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/smartwatches-and-wearables",
    "isActive": false,
    "category": "Smartwatches & Wearables",
    "ctaText": "Learn More",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Smartwatches Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-034",
    "title": "Experience Interior Design & Furniture Excellence",
    "advertiser": "Interior Studio",
    "description": "Discover leading-edge solutions in Interior Design & Furniture. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/interior-design-and-furniture",
    "isActive": false,
    "category": "Interior Design & Furniture",
    "ctaText": "Shop Now",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Interior Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-035",
    "title": "Experience Wine & Craft Spirits Excellence",
    "advertiser": "Wine Pro",
    "description": "Discover leading-edge solutions in Wine & Craft Spirits. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/wine-and-craft-spirits",
    "isActive": false,
    "category": "Wine & Craft Spirits",
    "ctaText": "Claim 50% Off",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Wine Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-036",
    "title": "Experience Mental Health & Teletherapy Excellence",
    "advertiser": "Mental Studio",
    "description": "Discover leading-edge solutions in Mental Health & Teletherapy. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/mental-health-and-teletherapy",
    "isActive": false,
    "category": "Mental Health & Teletherapy",
    "ctaText": "Start Free Trial",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Mental Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-037",
    "title": "Experience Car Insurance & Mobility Excellence",
    "advertiser": "Car Studio",
    "description": "Discover leading-edge solutions in Car Insurance & Mobility. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/car-insurance-and-mobility",
    "isActive": false,
    "category": "Car Insurance & Mobility",
    "ctaText": "Book VIP Demo",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Car Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-038",
    "title": "Experience Consumer Electronics & Drones Excellence",
    "advertiser": "Consumer Studio",
    "description": "Discover leading-edge solutions in Consumer Electronics & Drones. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/consumer-electronics-and-drones",
    "isActive": false,
    "category": "Consumer Electronics & Drones",
    "ctaText": "Get Started",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Consumer Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-039",
    "title": "Experience Photography & Camera Gear Excellence",
    "advertiser": "Photography Pro",
    "description": "Discover leading-edge solutions in Photography & Camera Gear. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/photography-and-camera-gear",
    "isActive": false,
    "category": "Photography & Camera Gear",
    "ctaText": "Download App",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Photography Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-040",
    "title": "Experience Outdoor Gear & Camping Excellence",
    "advertiser": "Outdoor Studio",
    "description": "Discover leading-edge solutions in Outdoor Gear & Camping. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/outdoor-gear-and-camping",
    "isActive": false,
    "category": "Outdoor Gear & Camping",
    "ctaText": "Explore Now",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Outdoor Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-041",
    "title": "Experience Eco-friendly Packaging Excellence",
    "advertiser": "Eco-friendly Studio",
    "description": "Discover leading-edge solutions in Eco-friendly Packaging. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/eco-friendly-packaging",
    "isActive": false,
    "category": "Eco-friendly Packaging",
    "ctaText": "Learn More",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Eco-friendly Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-042",
    "title": "Experience Coworking & Office Spaces Excellence",
    "advertiser": "Coworking Pro",
    "description": "Discover leading-edge solutions in Coworking & Office Spaces. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/coworking-and-office-spaces",
    "isActive": false,
    "category": "Coworking & Office Spaces",
    "ctaText": "Shop Now",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Coworking Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-043",
    "title": "Experience Organic Grocery & Meal Kits Excellence",
    "advertiser": "Organic Studio",
    "description": "Discover leading-edge solutions in Organic Grocery & Meal Kits. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/organic-grocery-and-meal-kits",
    "isActive": false,
    "category": "Organic Grocery & Meal Kits",
    "ctaText": "Claim 50% Off",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Organic Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-044",
    "title": "Experience Jewelry & Luxury Watches Excellence",
    "advertiser": "Jewelry Pro",
    "description": "Discover leading-edge solutions in Jewelry & Luxury Watches. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/jewelry-and-luxury-watches",
    "isActive": false,
    "category": "Jewelry & Luxury Watches",
    "ctaText": "Start Free Trial",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Jewelry Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-045",
    "title": "Experience Dentistry & Oral Care Excellence",
    "advertiser": "Dentistry Pro",
    "description": "Discover leading-edge solutions in Dentistry & Oral Care. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/dentistry-and-oral-care",
    "isActive": false,
    "category": "Dentistry & Oral Care",
    "ctaText": "Book VIP Demo",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Dentistry Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-046",
    "title": "Experience Online Masterclasses Excellence",
    "advertiser": "Online Studio",
    "description": "Discover leading-edge solutions in Online Masterclasses. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/online-masterclasses",
    "isActive": false,
    "category": "Online Masterclasses",
    "ctaText": "Get Started",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Online Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-047",
    "title": "Experience Event Management & Ticketing Excellence",
    "advertiser": "Event Studio",
    "description": "Discover leading-edge solutions in Event Management & Ticketing. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/event-management-and-ticketing",
    "isActive": false,
    "category": "Event Management & Ticketing",
    "ctaText": "Download App",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Event Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-048",
    "title": "Experience Bicycle & E-Mobility Excellence",
    "advertiser": "Bicycle Pro",
    "description": "Discover leading-edge solutions in Bicycle & E-Mobility. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/bicycle-and-e-mobility",
    "isActive": false,
    "category": "Bicycle & E-Mobility",
    "ctaText": "Explore Now",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Bicycle Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-049",
    "title": "Experience Baby & Parenting Products Excellence",
    "advertiser": "Baby Pro",
    "description": "Discover leading-edge solutions in Baby & Parenting Products. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/baby-and-parenting-products",
    "isActive": false,
    "category": "Baby & Parenting Products",
    "ctaText": "Learn More",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Baby Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-050",
    "title": "Experience Virtual Private Networks (VPN) Excellence",
    "advertiser": "Virtual Studio",
    "description": "Discover leading-edge solutions in Virtual Private Networks (VPN). Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/virtual-private-networks-(vpn)",
    "isActive": false,
    "category": "Virtual Private Networks (VPN)",
    "ctaText": "Shop Now",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Virtual Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-051",
    "title": "Experience Web Hosting & Domain Names Excellence",
    "advertiser": "Web Studio",
    "description": "Discover leading-edge solutions in Web Hosting & Domain Names. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/web-hosting-and-domain-names",
    "isActive": false,
    "category": "Web Hosting & Domain Names",
    "ctaText": "Claim 50% Off",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Web Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-052",
    "title": "Experience Accounting & Invoicing Excellence",
    "advertiser": "Accounting Pro",
    "description": "Discover leading-edge solutions in Accounting & Invoicing. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/accounting-and-invoicing",
    "isActive": false,
    "category": "Accounting & Invoicing",
    "ctaText": "Start Free Trial",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Accounting Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-053",
    "title": "Experience Customer Support CRM Excellence",
    "advertiser": "Customer Studio",
    "description": "Discover leading-edge solutions in Customer Support CRM. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/customer-support-crm",
    "isActive": false,
    "category": "Customer Support CRM",
    "ctaText": "Book VIP Demo",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Customer Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-054",
    "title": "Experience Influencer Marketing Platforms Excellence",
    "advertiser": "Influencer Studio",
    "description": "Discover leading-edge solutions in Influencer Marketing Platforms. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/influencer-marketing-platforms",
    "isActive": false,
    "category": "Influencer Marketing Platforms",
    "ctaText": "Get Started",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Influencer Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-055",
    "title": "Experience Affiliate Marketing Networks Excellence",
    "advertiser": "Affiliate Studio",
    "description": "Discover leading-edge solutions in Affiliate Marketing Networks. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/affiliate-marketing-networks",
    "isActive": false,
    "category": "Affiliate Marketing Networks",
    "ctaText": "Download App",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Affiliate Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-056",
    "title": "Experience Email Marketing & Automations Excellence",
    "advertiser": "Email Studio",
    "description": "Discover leading-edge solutions in Email Marketing & Automations. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/email-marketing-and-automations",
    "isActive": false,
    "category": "Email Marketing & Automations",
    "ctaText": "Explore Now",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Email Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-057",
    "title": "Experience Commercial Real Estate Excellence",
    "advertiser": "Skyline Premier Residences",
    "description": "Discover leading-edge solutions in Commercial Real Estate. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/commercial-real-estate",
    "isActive": false,
    "category": "Commercial Real Estate",
    "ctaText": "Learn More",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Skyline Premier Residences",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-058",
    "title": "Experience Yacht & Jet Charters Excellence",
    "advertiser": "Yacht Pro",
    "description": "Discover leading-edge solutions in Yacht & Jet Charters. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/yacht-and-jet-charters",
    "isActive": false,
    "category": "Yacht & Jet Charters",
    "ctaText": "Shop Now",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Yacht Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-059",
    "title": "Experience Sleep Tech & Mattresses Excellence",
    "advertiser": "Sleep Studio",
    "description": "Discover leading-edge solutions in Sleep Tech & Mattresses. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/sleep-tech-and-mattresses",
    "isActive": false,
    "category": "Sleep Tech & Mattresses",
    "ctaText": "Claim 50% Off",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Sleep Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-060",
    "title": "Experience Clean Beauty & Hair Care Excellence",
    "advertiser": "Clean Studio",
    "description": "Discover leading-edge solutions in Clean Beauty & Hair Care. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/clean-beauty-and-hair-care",
    "isActive": false,
    "category": "Clean Beauty & Hair Care",
    "ctaText": "Start Free Trial",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Clean Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-061",
    "title": "Experience Plant-based Foods & Supplements Excellence",
    "advertiser": "Plant-based Studio",
    "description": "Discover leading-edge solutions in Plant-based Foods & Supplements. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/plant-based-foods-and-supplements",
    "isActive": false,
    "category": "Plant-based Foods & Supplements",
    "ctaText": "Book VIP Demo",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Plant-based Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-062",
    "title": "Experience Veterinary Telehealth Excellence",
    "advertiser": "Veterinary Studio",
    "description": "Discover leading-edge solutions in Veterinary Telehealth. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/veterinary-telehealth",
    "isActive": false,
    "category": "Veterinary Telehealth",
    "ctaText": "Get Started",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Veterinary Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-063",
    "title": "Experience Solar Batteries & Off-Grid Excellence",
    "advertiser": "Solar Studio",
    "description": "Discover leading-edge solutions in Solar Batteries & Off-Grid. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/solar-batteries-and-off-grid",
    "isActive": false,
    "category": "Solar Batteries & Off-Grid",
    "ctaText": "Download App",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Solar Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-064",
    "title": "Experience Home Security & CCTV Excellence",
    "advertiser": "Home Studio",
    "description": "Discover leading-edge solutions in Home Security & CCTV. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/home-security-and-cctv",
    "isActive": false,
    "category": "Home Security & CCTV",
    "ctaText": "Explore Now",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Home Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-065",
    "title": "Experience Audio & Hi-Fi Headphones Excellence",
    "advertiser": "Audio Pro",
    "description": "Discover leading-edge solutions in Audio & Hi-Fi Headphones. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/audio-and-hi-fi-headphones",
    "isActive": false,
    "category": "Audio & Hi-Fi Headphones",
    "ctaText": "Learn More",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Audio Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-066",
    "title": "Experience Gaming Hardware & Monitors Excellence",
    "advertiser": "Gaming Studio",
    "description": "Discover leading-edge solutions in Gaming Hardware & Monitors. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/gaming-hardware-and-monitors",
    "isActive": false,
    "category": "Gaming Hardware & Monitors",
    "ctaText": "Shop Now",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Gaming Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-067",
    "title": "Experience Sports Betting & Analytics Excellence",
    "advertiser": "Sports Studio",
    "description": "Discover leading-edge solutions in Sports Betting & Analytics. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/sports-betting-and-analytics",
    "isActive": false,
    "category": "Sports Betting & Analytics",
    "ctaText": "Claim 50% Off",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Sports Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-068",
    "title": "Experience Golf Gear & Luxury Clubs Excellence",
    "advertiser": "Golf Studio",
    "description": "Discover leading-edge solutions in Golf Gear & Luxury Clubs. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/golf-gear-and-luxury-clubs",
    "isActive": false,
    "category": "Golf Gear & Luxury Clubs",
    "ctaText": "Start Free Trial",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Golf Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-069",
    "title": "Experience Tennis & Pickleball Gear Excellence",
    "advertiser": "Tennis Pro",
    "description": "Discover leading-edge solutions in Tennis & Pickleball Gear. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/tennis-and-pickleball-gear",
    "isActive": false,
    "category": "Tennis & Pickleball Gear",
    "ctaText": "Book VIP Demo",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Tennis Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-070",
    "title": "Experience Martial Arts & Combat Sports Excellence",
    "advertiser": "Martial Studio",
    "description": "Discover leading-edge solutions in Martial Arts & Combat Sports. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/martial-arts-and-combat-sports",
    "isActive": false,
    "category": "Martial Arts & Combat Sports",
    "ctaText": "Get Started",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Martial Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-071",
    "title": "Experience Spas & Wellness Retreats Excellence",
    "advertiser": "Spas Pro",
    "description": "Discover leading-edge solutions in Spas & Wellness Retreats. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/spas-and-wellness-retreats",
    "isActive": false,
    "category": "Spas & Wellness Retreats",
    "ctaText": "Download App",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Spas Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-072",
    "title": "Experience Airline & Private Flights Excellence",
    "advertiser": "Airline Pro",
    "description": "Discover leading-edge solutions in Airline & Private Flights. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/airline-and-private-flights",
    "isActive": false,
    "category": "Airline & Private Flights",
    "ctaText": "Explore Now",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Airline Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-073",
    "title": "Experience Language Learning Apps Excellence",
    "advertiser": "Language Studio",
    "description": "Discover leading-edge solutions in Language Learning Apps. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/language-learning-apps",
    "isActive": false,
    "category": "Language Learning Apps",
    "ctaText": "Learn More",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Language Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-074",
    "title": "Experience Kids Coding & STEM Kits Excellence",
    "advertiser": "Kids Studio",
    "description": "Discover leading-edge solutions in Kids Coding & STEM Kits. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/kids-coding-and-stem-kits",
    "isActive": false,
    "category": "Kids Coding & STEM Kits",
    "ctaText": "Shop Now",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Kids Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-075",
    "title": "Experience Crowdfunding & Startup Investing Excellence",
    "advertiser": "Crowdfunding Pro",
    "description": "Discover leading-edge solutions in Crowdfunding & Startup Investing. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/crowdfunding-and-startup-investing",
    "isActive": false,
    "category": "Crowdfunding & Startup Investing",
    "ctaText": "Claim 50% Off",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Crowdfunding Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-076",
    "title": "Experience Book Publishing & Audiobooks Excellence",
    "advertiser": "Book Studio",
    "description": "Discover leading-edge solutions in Book Publishing & Audiobooks. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/book-publishing-and-audiobooks",
    "isActive": false,
    "category": "Book Publishing & Audiobooks",
    "ctaText": "Start Free Trial",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Book Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-077",
    "title": "Experience Art & NFT Galleries Excellence",
    "advertiser": "Art Pro",
    "description": "Discover leading-edge solutions in Art & NFT Galleries. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/art-and-nft-galleries",
    "isActive": false,
    "category": "Art & NFT Galleries",
    "ctaText": "Book VIP Demo",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Art Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-078",
    "title": "Experience Antique & Luxury Auctions Excellence",
    "advertiser": "Antique Pro",
    "description": "Discover leading-edge solutions in Antique & Luxury Auctions. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/antique-and-luxury-auctions",
    "isActive": false,
    "category": "Antique & Luxury Auctions",
    "ctaText": "Get Started",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Antique Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-079",
    "title": "Experience Smart Kitchen Appliances Excellence",
    "advertiser": "Smart Studio",
    "description": "Discover leading-edge solutions in Smart Kitchen Appliances. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/smart-kitchen-appliances",
    "isActive": false,
    "category": "Smart Kitchen Appliances",
    "ctaText": "Download App",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Smart Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-080",
    "title": "Experience Sustainable Fashion & Shoes Excellence",
    "advertiser": "Sustainable Studio",
    "description": "Discover leading-edge solutions in Sustainable Fashion & Shoes. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/sustainable-fashion-and-shoes",
    "isActive": false,
    "category": "Sustainable Fashion & Shoes",
    "ctaText": "Explore Now",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Sustainable Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-081",
    "title": "Experience Hiking & Trekking Expeditions Excellence",
    "advertiser": "Hiking Pro",
    "description": "Discover leading-edge solutions in Hiking & Trekking Expeditions. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/hiking-and-trekking-expeditions",
    "isActive": false,
    "category": "Hiking & Trekking Expeditions",
    "ctaText": "Learn More",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Hiking Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-082",
    "title": "Experience Scuba Diving & Watersports Excellence",
    "advertiser": "Scuba Studio",
    "description": "Discover leading-edge solutions in Scuba Diving & Watersports. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/scuba-diving-and-watersports",
    "isActive": false,
    "category": "Scuba Diving & Watersports",
    "ctaText": "Shop Now",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Scuba Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-083",
    "title": "Experience Skiing & Winter Resorts Excellence",
    "advertiser": "Skiing Pro",
    "description": "Discover leading-edge solutions in Skiing & Winter Resorts. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/skiing-and-winter-resorts",
    "isActive": false,
    "category": "Skiing & Winter Resorts",
    "ctaText": "Claim 50% Off",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Skiing Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-084",
    "title": "Experience Music Instruments & Synths Excellence",
    "advertiser": "Music Studio",
    "description": "Discover leading-edge solutions in Music Instruments & Synths. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/music-instruments-and-synths",
    "isActive": false,
    "category": "Music Instruments & Synths",
    "ctaText": "Start Free Trial",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Music Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-085",
    "title": "Experience Home Barista & Espresso Machines Excellence",
    "advertiser": "Home Studio",
    "description": "Discover leading-edge solutions in Home Barista & Espresso Machines. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/home-barista-and-espresso-machines",
    "isActive": false,
    "category": "Home Barista & Espresso Machines",
    "ctaText": "Book VIP Demo",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Home Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-086",
    "title": "Experience Bespoke Tailoring & Suits Excellence",
    "advertiser": "Bespoke Studio",
    "description": "Discover leading-edge solutions in Bespoke Tailoring & Suits. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/bespoke-tailoring-and-suits",
    "isActive": false,
    "category": "Bespoke Tailoring & Suits",
    "ctaText": "Get Started",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Bespoke Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-087",
    "title": "Experience Zero-Proof Beverages & Mocktails Excellence",
    "advertiser": "Zero-Proof Studio",
    "description": "Discover leading-edge solutions in Zero-Proof Beverages & Mocktails. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/zero-proof-beverages-and-mocktails",
    "isActive": false,
    "category": "Zero-Proof Beverages & Mocktails",
    "ctaText": "Download App",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Zero-Proof Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-088",
    "title": "Experience Smart Garden & Hydroponics Excellence",
    "advertiser": "Smart Studio",
    "description": "Discover leading-edge solutions in Smart Garden & Hydroponics. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/smart-garden-and-hydroponics",
    "isActive": false,
    "category": "Smart Garden & Hydroponics",
    "ctaText": "Explore Now",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Smart Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-089",
    "title": "Experience Air Purifiers & Clean Air Excellence",
    "advertiser": "Air Studio",
    "description": "Discover leading-edge solutions in Air Purifiers & Clean Air. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/air-purifiers-and-clean-air",
    "isActive": false,
    "category": "Air Purifiers & Clean Air",
    "ctaText": "Learn More",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Air Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-090",
    "title": "Experience EV Charging Networks & Home Wallboxes Excellence",
    "advertiser": "EV Studio",
    "description": "Discover leading-edge solutions in EV Charging Networks & Home Wallboxes. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/ev-charging-networks-and-home-wallboxes",
    "isActive": false,
    "category": "EV Charging Networks & Home Wallboxes",
    "ctaText": "Shop Now",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with EV Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-091",
    "title": "Experience Luggage & Travel Bags Excellence",
    "advertiser": "Luggage Pro",
    "description": "Discover leading-edge solutions in Luggage & Travel Bags. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/luggage-and-travel-bags",
    "isActive": false,
    "category": "Luggage & Travel Bags",
    "ctaText": "Claim 50% Off",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Luggage Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-092",
    "title": "Experience Optometry & Designer Eyewear Excellence",
    "advertiser": "Optometry Pro",
    "description": "Discover leading-edge solutions in Optometry & Designer Eyewear. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/optometry-and-designer-eyewear",
    "isActive": false,
    "category": "Optometry & Designer Eyewear",
    "ctaText": "Start Free Trial",
    "badge": "LIMITED TIME",
    "discountCode": "VIDEX15",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Optometry Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-093",
    "title": "Experience Digital Notary & Legal Forms Excellence",
    "advertiser": "Digital Studio",
    "description": "Discover leading-edge solutions in Digital Notary & Legal Forms. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/digital-notary-and-legal-forms",
    "isActive": false,
    "category": "Digital Notary & Legal Forms",
    "ctaText": "Book VIP Demo",
    "badge": "50% OFF",
    "discountCode": "VIDEX20",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Digital Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-094",
    "title": "Experience Medical Devices & Diagnostics Excellence",
    "advertiser": "Medical Studio",
    "description": "Discover leading-edge solutions in Medical Devices & Diagnostics. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/medical-devices-and-diagnostics",
    "isActive": false,
    "category": "Medical Devices & Diagnostics",
    "ctaText": "Get Started",
    "badge": "TOP RATED",
    "discountCode": "VIDEX10",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Medical Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-095",
    "title": "Experience Robotics & Home Automation Excellence",
    "advertiser": "Robotics Pro",
    "description": "Discover leading-edge solutions in Robotics & Home Automation. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/robotics-and-home-automation",
    "isActive": false,
    "category": "Robotics & Home Automation",
    "ctaText": "Download App",
    "badge": "NEW ARRIVAL",
    "discountCode": "VIDEX15",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Robotics Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-096",
    "title": "Experience Virtual Reality & Headsets Excellence",
    "advertiser": "Virtual Studio",
    "description": "Discover leading-edge solutions in Virtual Reality & Headsets. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/virtual-reality-and-headsets",
    "isActive": false,
    "category": "Virtual Reality & Headsets",
    "ctaText": "Explore Now",
    "badge": "VERIFIED",
    "discountCode": "VIDEX20",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Virtual Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-097",
    "title": "Experience DevOps & Cloud Infrastructure Excellence",
    "advertiser": "DevOps Pro",
    "description": "Discover leading-edge solutions in DevOps & Cloud Infrastructure. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/devops-and-cloud-infrastructure",
    "isActive": false,
    "category": "DevOps & Cloud Infrastructure",
    "ctaText": "Learn More",
    "badge": "SPECIAL OFFER",
    "discountCode": "VIDEX10",
    "rating": 4.7,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with DevOps Pro",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-098",
    "title": "Experience Data Analytics & Business Intelligence Excellence",
    "advertiser": "Data Studio",
    "description": "Discover leading-edge solutions in Data Analytics & Business Intelligence. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    "type": "video",
    "duration": 15,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/data-analytics-and-business-intelligence",
    "isActive": false,
    "category": "Data Analytics & Business Intelligence",
    "ctaText": "Shop Now",
    "badge": "HOT DEAL",
    "discountCode": "VIDEX15",
    "rating": 4.8,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Data Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 15s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-099",
    "title": "Experience API Gateways & Microservices Excellence",
    "advertiser": "API Studio",
    "description": "Discover leading-edge solutions in API Gateways & Microservices. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "type": "video",
    "duration": 20,
    "aspectRatio": "16:9",
    "targetUrl": "https://videx.news/ads/api-gateways-and-microservices",
    "isActive": false,
    "category": "API Gateways & Microservices",
    "ctaText": "Claim 50% Off",
    "badge": "FEATURED",
    "discountCode": "VIDEX20",
    "rating": 4.9,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with API Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 20s Sponsor Spotlight",
    "colorTheme": "from-blue-600 via-indigo-700 to-zinc-950"
  },
  {
    "id": "videx-ad-mktg-100",
    "title": "Experience Social Media Analytics Excellence",
    "advertiser": "Social Studio",
    "description": "Discover leading-edge solutions in Social Media Analytics. Engineered for maximum performance, elegance, and reliable results.",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "type": "video",
    "duration": 10,
    "aspectRatio": "9:16",
    "targetUrl": "https://videx.news/ads/social-media-analytics",
    "isActive": false,
    "category": "Social Media Analytics",
    "ctaText": "Start Free Trial",
    "badge": "EXCLUSIVE",
    "discountCode": "VIDEX10",
    "rating": 5.0,
    "audioEnabled": true,
    "overlayText": "Transform Your Growth with Social Studio",
    "overlaySubtext": "Official Campaign \u00b7 Special 10s Sponsor Spotlight",
    "colorTheme": "from-amber-500 via-orange-600 to-zinc-950"
  }
];

export const GLOBAL_ADS_ENABLED_KEY = 'videx_global_ads_active';
export const FREE_USERS_ADS_ENABLED_KEY = 'videx_ads_free_users_enabled';
export const PAID_USERS_ADS_ENABLED_KEY = 'videx_ads_paid_users_enabled';
export const WEEKEND_FREE_ADS_ENABLED_KEY = 'videx_weekend_free_ads_auto_enabled';
export const WEEKEND_FREE_ADS_LAST_TRIGGER_KEY = 'videx_weekend_free_ads_last_trigger';

/**
 * Check whether auto-activation of Free Ads on Saturday & Sunday for 1 week is enabled (default: true).
 */
export const isWeekendFreeAdsAutoEnabled = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(WEEKEND_FREE_ADS_ENABLED_KEY);
    return val !== 'false';
  } catch {
    return true;
  }
};

/**
 * Toggle auto-activation of Free Ads on Saturday & Sunday for 1 week.
 */
export const setWeekendFreeAdsAutoEnabled = (enabled: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WEEKEND_FREE_ADS_ENABLED_KEY, enabled ? 'true' : 'false');
    if (enabled) {
      checkAndApplyWeekendFreeAdsPromotion();
    }
    window.dispatchEvent(new Event('videx_ads_updated'));
  } catch (e) {
    console.error('Failed to update weekend free ads setting', e);
  }
};

/**
 * Check whether today is Saturday (6) or Sunday (0).
 */
export const isTodayWeekend = (): boolean => {
  const day = new Date().getDay();
  return day === 0 || day === 6;
};

/**
 * Activate all Free Ads for exactly 1 week (7 days) starting now.
 */
export const triggerWeekendFreeAdsActivation = (durationDays = 7): {
  activatedCount: number;
  expiresAt: string;
  ads: VidexAd[];
} => {
  const current = getStoredVidexAds();
  const oneWeekLater = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();
  
  let activatedCount = 0;
  const updated = current.map(ad => {
    const isFree = ad.isFreeAd || ad.budget === 0 || (ad.badge && ad.badge.toLowerCase().includes('free'));
    if (isFree) {
      activatedCount++;
      return {
        ...ad,
        isFreeAd: true,
        isActive: true,
        activatedOnWeekend: true,
        freeActiveUntil: oneWeekLater,
      };
    }
    return ad;
  });

  saveStoredVidexAds(updated);
  if (typeof window !== 'undefined') {
    try {
      const todayDateStr = new Date().toISOString().slice(0, 10);
      localStorage.setItem(WEEKEND_FREE_ADS_LAST_TRIGGER_KEY, todayDateStr);
    } catch {}
  }
  return { activatedCount, expiresAt: oneWeekLater, ads: updated };
};

/**
 * Deactivates expired free ads whose 1-week window has passed,
 * and auto-activates all free ads for 1 week if today is Saturday or Sunday and auto-enabled.
 */
export const checkAndApplyWeekendFreeAdsPromotion = (): {
  activatedCount: number;
  expiredCount: number;
  isWeekend: boolean;
  totalFreeAds: number;
  activeFreeAds: number;
  ads: VidexAd[];
} => {
  if (typeof window === 'undefined') {
    return { activatedCount: 0, expiredCount: 0, isWeekend: false, totalFreeAds: 0, activeFreeAds: 0, ads: [] };
  }

  try {
    const rawStored = localStorage.getItem('videx_ads');
    if (!rawStored) return { activatedCount: 0, expiredCount: 0, isWeekend: isTodayWeekend(), totalFreeAds: 0, activeFreeAds: 0, ads: [] };
    
    let ads: VidexAd[] = JSON.parse(rawStored);
    if (!Array.isArray(ads)) return { activatedCount: 0, expiredCount: 0, isWeekend: isTodayWeekend(), totalFreeAds: 0, activeFreeAds: 0, ads: [] };

    const now = Date.now();
    let hasChanges = false;
    let expiredCount = 0;
    let activatedCount = 0;

    // 1. Check for expired 1-week free ads
    ads = ads.map(ad => {
      if (ad.freeActiveUntil) {
        const expiry = new Date(ad.freeActiveUntil).getTime();
        if (!isNaN(expiry) && expiry <= now) {
          expiredCount++;
          hasChanges = true;
          return {
            ...ad,
            isActive: false,
            freeActiveUntil: undefined,
            activatedOnWeekend: false,
          };
        }
      }
      return ad;
    });

    // 2. Check if today is Saturday or Sunday and auto-activation is enabled
    const isWeekend = isTodayWeekend();
    const autoEnabled = isWeekendFreeAdsAutoEnabled();

    if (isWeekend && autoEnabled) {
      const todayDateStr = new Date().toISOString().slice(0, 10);
      const lastTrigger = localStorage.getItem(WEEKEND_FREE_ADS_LAST_TRIGGER_KEY);

      // Check if we haven't triggered for today or if any free ad is inactive
      const hasInactiveFreeAds = ads.some(a => (a.isFreeAd || a.budget === 0) && !a.isActive);
      if (lastTrigger !== todayDateStr || hasInactiveFreeAds) {
        const oneWeekExpiry = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString();
        ads = ads.map(ad => {
          if (ad.isFreeAd || (ad.budget !== undefined && ad.budget === 0) || (ad.badge && ad.badge.toLowerCase().includes('free'))) {
            if (!ad.isActive || !ad.freeActiveUntil) {
              activatedCount++;
              hasChanges = true;
              return {
                ...ad,
                isFreeAd: true,
                isActive: true,
                activatedOnWeekend: true,
                freeActiveUntil: oneWeekExpiry,
              };
            }
          }
          return ad;
        });
        localStorage.setItem(WEEKEND_FREE_ADS_LAST_TRIGGER_KEY, todayDateStr);
      }
    }

    if (hasChanges) {
      localStorage.setItem('videx_ads', JSON.stringify(ads));
      window.dispatchEvent(new Event('videx_ads_updated'));
    }

    const freeAds = ads.filter(a => a.isFreeAd || a.budget === 0);
    const activeFreeAds = freeAds.filter(a => a.isActive).length;

    return {
      activatedCount,
      expiredCount,
      isWeekend,
      totalFreeAds: freeAds.length,
      activeFreeAds,
      ads,
    };
  } catch (err) {
    console.warn('Error applying weekend free ads promotion:', err);
    return { activatedCount: 0, expiredCount: 0, isWeekend: isTodayWeekend(), totalFreeAds: 0, activeFreeAds: 0, ads: [] };
  }
};

/**
 * Check whether video ads are enabled for Free users (default: true).
 */
export const isAdsEnabledForFreeUsers = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(FREE_USERS_ADS_ENABLED_KEY);
    return val !== 'false';
  } catch {
    return true;
  }
};

/**
 * Toggle video ads for Free users.
 */
export const setAdsEnabledForFreeUsers = (enabled: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FREE_USERS_ADS_ENABLED_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new Event('videx_global_ads_toggled'));
    window.dispatchEvent(new Event('videx_ads_updated'));
  } catch (e) {
    console.error('Failed to update free users ads setting', e);
  }
};

/**
 * Check whether video ads are enabled for Paid / Pro users (default: false - ad-free).
 */
export const isAdsEnabledForPaidUsers = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const val = localStorage.getItem(PAID_USERS_ADS_ENABLED_KEY);
    return val === 'true';
  } catch {
    return false;
  }
};

/**
 * Toggle video ads for Paid / Pro users.
 */
export const setAdsEnabledForPaidUsers = (enabled: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PAID_USERS_ADS_ENABLED_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new Event('videx_global_ads_toggled'));
    window.dispatchEvent(new Event('videx_ads_updated'));
  } catch (e) {
    console.error('Failed to update paid users ads setting', e);
  }
};

/**
 * Check whether video ads are enabled on the platform based on user tier or master toggle.
 */
export const isGlobalAdsEnabled = (isPaidUser = false): boolean => {
  if (typeof window === 'undefined') return !isPaidUser;
  try {
    const master = localStorage.getItem(GLOBAL_ADS_ENABLED_KEY);
    if (master === 'false') return false;

    if (isPaidUser) {
      return isAdsEnabledForPaidUsers();
    }
    return isAdsEnabledForFreeUsers();
  } catch {
    return !isPaidUser;
  }
};

/**
 * Toggle video ads globally on/off.
 */
export const setGlobalAdsEnabled = (enabled: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GLOBAL_ADS_ENABLED_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new Event('videx_global_ads_toggled'));
    window.dispatchEvent(new Event('videx_ads_updated'));
  } catch (e) {
    console.error('Failed to set global ads status', e);
  }
};

export const getDefaultVidexAds = (): VidexAd[] => {
  return AI_VIDEO_MOTION_ADS;
};

const DEACTIVATE_DEFAULT_MIGRATION_KEY = 'videx_ads_default_deactivated_v2';

export const getStoredVidexAds = (): VidexAd[] => {
  if (typeof window === 'undefined') return AI_VIDEO_MOTION_ADS;
  const motionStylesList: ('kinetic' | 'neon-pulse' | 'parallax-3d' | 'particles' | 'glass-shimmer' | 'cinematic-zoom')[] = [
    'kinetic', 'neon-pulse', 'parallax-3d', 'particles', 'glass-shimmer', 'cinematic-zoom'
  ];
  const accentsList = ['#3b82f6', '#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899', '#10b981'];

  const stored = localStorage.getItem('videx_ads');
  const migrationDone = localStorage.getItem(DEACTIVATE_DEFAULT_MIGRATION_KEY);

  if (stored) {
    try {
      let parsed: VidexAd[] = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length >= 10) {
        // One-time migration: Default all previously active sample/preloaded ads to deactivated (isActive: false)
        if (!migrationDone) {
          parsed = parsed.map(ad => ({ ...ad, isActive: false }));
          localStorage.setItem(DEACTIVATE_DEFAULT_MIGRATION_KEY, 'true');
          localStorage.setItem('videx_ads', JSON.stringify(parsed));
        }

        // Ensure Real Estate sample motion ads are present
        const existingIds = new Set(parsed.map(a => a.id));
        const missingRealEstate = SAMPLE_REAL_ESTATE_MOTION_ADS.filter(re => !existingIds.has(re.id));
        
        let merged = parsed;
        if (missingRealEstate.length > 0) {
          merged = [...missingRealEstate, ...parsed];
          localStorage.setItem('videx_ads', JSON.stringify(merged));
        } else {
          // Ensure existing sample real estate ads have isMotionAd = true and rich motion metadata
          const realEstateMap = new Map(SAMPLE_REAL_ESTATE_MOTION_ADS.map(s => [s.id, s]));
          let updatedAny = false;
          merged = parsed.map(a => {
            if (realEstateMap.has(a.id)) {
              const tmpl = realEstateMap.get(a.id)!;
              if (!a.isMotionAd || !a.motionStyle) {
                updatedAny = true;
                return { ...tmpl, ...a, isMotionAd: true, motionStyle: a.motionStyle || tmpl.motionStyle };
              }
            }
            return a;
          });
          if (updatedAny) {
            localStorage.setItem('videx_ads', JSON.stringify(merged));
          }
        }

        return merged.map((a, idx) => ({
          ...a,
          isFreeAd: false,
          freeActiveUntil: undefined,
          activatedOnWeekend: undefined,
          budget: a.budget && a.budget > 0 ? a.budget : 5000,
          badge: (a.badge && a.badge.toLowerCase().includes('free')) ? 'SPONSORED' : (a.badge || 'SPONSORED'),
          isMotionAd: a.isMotionAd !== undefined ? a.isMotionAd : true,
          motionStyle: a.motionStyle || motionStylesList[idx % motionStylesList.length],
          motionSpeed: a.motionSpeed || 'normal',
          motionAccentColor: a.motionAccentColor || accentsList[idx % accentsList.length],
          motionInteractive: a.motionInteractive !== undefined ? a.motionInteractive : true,
        })).filter(a => a.type === 'video');
      }
    } catch (e) {
      console.warn('Failed to parse stored ads, resetting to default library', e);
    }
  }
  // Initialize with the 100 marketing category video ads enriched with motion (all deactivated by default)
  const hydrated = AI_VIDEO_MOTION_ADS.map((a, idx) => ({
    ...a,
    isActive: false,
    isFreeAd: false,
    freeActiveUntil: undefined,
    activatedOnWeekend: undefined,
    budget: a.budget && a.budget > 0 ? a.budget : 5000,
    badge: (a.badge && a.badge.toLowerCase().includes('free')) ? 'SPONSORED' : (a.badge || 'SPONSORED'),
    isMotionAd: a.isMotionAd !== undefined ? a.isMotionAd : true,
    motionStyle: a.motionStyle || motionStylesList[idx % motionStylesList.length],
    motionSpeed: a.motionSpeed || 'normal',
    motionAccentColor: a.motionAccentColor || accentsList[idx % accentsList.length],
    motionInteractive: a.motionInteractive !== undefined ? a.motionInteractive : true,
  }));
  localStorage.setItem(DEACTIVATE_DEFAULT_MIGRATION_KEY, 'true');
  localStorage.setItem('videx_ads', JSON.stringify(hydrated));
  return hydrated;
};

export const addSampleRealEstateMotionAd = (presetIndex = 0): VidexAd => {
  const template = SAMPLE_REAL_ESTATE_MOTION_ADS[presetIndex % SAMPLE_REAL_ESTATE_MOTION_ADS.length];
  const newAd: VidexAd = {
    ...template,
    id: `videx-ad-re-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: `${template.title} (Featured)`,
    isActive: false,
  };
  const current = getStoredVidexAds();
  const updated = [newAd, ...current];
  saveStoredVidexAds(updated);
  return newAd;
};

export const getMotionAds = (): VidexAd[] => {
  return getStoredVidexAds().filter(ad => ad.isMotionAd && ad.isActive);
};

export const toggleAdMotion = (adId: string, enabled?: boolean): VidexAd[] => {
  const current = getStoredVidexAds();
  const updated = current.map(a => 
    a.id === adId 
      ? { ...a, isMotionAd: enabled !== undefined ? enabled : !a.isMotionAd } 
      : a
  );
  saveStoredVidexAds(updated);
  return updated;
};

export const saveStoredVidexAds = (ads: VidexAd[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('videx_ads', JSON.stringify(ads));
  window.dispatchEvent(new Event('videx_ads_updated'));
};

/**
 * Activate or deactivate all ads in a single batch operation.
 */
export const toggleAllAdsActive = (active: boolean): VidexAd[] => {
  const current = getStoredVidexAds();
  const updated = current.map(ad => ({ ...ad, isActive: active }));
  saveStoredVidexAds(updated);
  return updated;
};

/**
 * Toggle or set active status for a specific advertisement.
 */
export const toggleSingleAdActive = (adId: string, activeState?: boolean): VidexAd[] => {
  const current = getStoredVidexAds();
  const updated = current.map(ad => {
    if (ad.id === adId) {
      const nextActive = activeState !== undefined ? activeState : !ad.isActive;
      return { ...ad, isActive: nextActive };
    }
    return ad;
  });
  saveStoredVidexAds(updated);
  return updated;
};

export const resetToAiVideoAds = (): VidexAd[] => {
  const models = getDefaultVidexAds();
  saveStoredVidexAds(models);
  return models;
};

/**
 * Targeted Ad Selection Engine:
 * Respects global Ads on/off master toggle,
 * supports requested duration (10s, 15s, 20s),
 * matches category/context, and returns active video creative.
 */
export const getTargetedVidexAd = (options?: {
  videoCategory?: string;
  videoTitle?: string;
  channelName?: string;
  preferredDuration?: 10 | 15 | 20;
}): VidexAd | null => {
  // 1. If global ads toggle is disabled, return null immediately!
  if (!isGlobalAdsEnabled()) {
    return null;
  }

  try {
    const allAds = getStoredVidexAds();
    const activeAds = allAds.filter((ad) => ad.isActive && ad.type === 'video' && ad.mediaUrl && ad.mediaUrl.trim().length > 0);
    if (activeAds.length === 0) return null;

    // 2. Filter by preferred duration if specified
    const durationCandidates = options?.preferredDuration
      ? activeAds.filter(ad => ad.duration === options.preferredDuration)
      : activeAds;
    
    const pool = durationCandidates.length > 0 ? durationCandidates : activeAds;

    const videoCat = (options?.videoCategory || '').toLowerCase();
    const videoTitle = (options?.videoTitle || '').toLowerCase();
    const chName = (options?.channelName || '').toLowerCase();

    // 3. Score candidates based on matching category, title, and channel
    const scoredAds = pool.map((ad) => {
      let score = 1;
      const adCat = (ad.category || '').toLowerCase();
      const adTitle = (ad.title || '').toLowerCase();
      const adAdv = (ad.advertiser || '').toLowerCase();

      if (videoCat && adCat && (adCat.includes(videoCat) || videoCat.includes(adCat))) {
        score += 15;
      }
      if (videoTitle && (videoTitle.includes(adCat) || (ad.category && videoTitle.includes(ad.category.toLowerCase())))) {
        score += 8;
      }
      if (chName && (chName.includes(adCat) || (ad.category && chName.includes(ad.category.toLowerCase())))) {
        score += 6;
      }
      return { ad, score };
    });

    scoredAds.sort((a, b) => b.score - a.score);

    const highestScore = scoredAds[0]?.score || 1;
    if (highestScore > 1) {
      const topCandidates = scoredAds.filter((item) => item.score >= Math.max(5, highestScore - 4)).map((item) => item.ad);
      if (topCandidates.length > 0) {
        return topCandidates[Math.floor(Math.random() * topCandidates.length)];
      }
    }

    return pool[Math.floor(Math.random() * pool.length)];
  } catch (err) {
    console.error('Error in targeted ad serving:', err);
    return null;
  }
};

/**
 * Rigorous Real-Time Ad Recheck & Retrieval Engine:
 * Performs fresh verification right before an ad is rendered or displayed on a video:
 * 1. Re-evaluates global & user tier master toggle.
 * 2. Re-fetches fresh stored campaigns from persistent storage.
 * 3. Filters strictly for active video ads (isActive === true) with valid mediaUrl.
 * 4. Selects candidate and re-verifies that candidate ad ID is strictly active in real-time.
 * 5. Returns verified active VidexAd object or null if no valid active ads exist.
 */
export const recheckAndGetActiveAd = (options?: {
  videoCategory?: string;
  videoTitle?: string;
  channelName?: string;
  preferredDuration?: 10 | 15 | 20;
  isPaidUser?: boolean;
}): VidexAd | null => {
  // Step 1: Recheck Master Global & Tier Switch
  if (!isGlobalAdsEnabled(options?.isPaidUser)) {
    return null;
  }

  try {
    // Step 2: Fresh real-time load from storage
    const freshAds = getStoredVidexAds();
    if (!Array.isArray(freshAds) || freshAds.length === 0) {
      return null;
    }

    // Step 3: Strict active video filter
    const activeCandidates = freshAds.filter(
      (a) => a.isActive === true && a.type === 'video' && Boolean(a.mediaUrl && a.mediaUrl.trim().length > 0)
    );

    if (activeCandidates.length === 0) {
      return null;
    }

    // Step 4: Run targeted matching algorithm
    const candidate = getTargetedVidexAd({
      videoCategory: options?.videoCategory,
      videoTitle: options?.videoTitle,
      channelName: options?.channelName,
      preferredDuration: options?.preferredDuration,
    });

    // Step 5: Final double-check - ensure candidate is strictly active in fresh list
    if (candidate && candidate.isActive === true) {
      const doubleChecked = activeCandidates.find((a) => a.id === candidate.id);
      if (doubleChecked && doubleChecked.isActive === true) {
        return doubleChecked;
      }
    }

    // Fallback to first verified active ad candidate
    return activeCandidates[0] || null;
  } catch (err) {
    console.error('Error during real-time ad recheck:', err);
    return null;
  }
};

// --- AD PLAYBACK FREQUENCY ENGINE ---
const LAST_AD_TIMESTAMP_KEY = 'videx_last_ad_time';
const AD_COOLDOWN_MS_KEY = 'videx_ad_cooldown_duration_ms';

export const MIN_AD_COOLDOWN_MS = 10 * 60 * 1000;
export const MAX_AD_COOLDOWN_MS = 15 * 60 * 1000;

export const isAdEligibleToPlay = (forced = false): boolean => {
  if (!isGlobalAdsEnabled()) return false;
  if (forced) return true;
  if (typeof window === 'undefined') return true;

  try {
    const lastPlayedStr = localStorage.getItem(LAST_AD_TIMESTAMP_KEY);
    if (!lastPlayedStr) return true;

    const lastPlayedTime = parseInt(lastPlayedStr, 10);
    if (isNaN(lastPlayedTime)) return true;

    let cooldownMs = parseInt(localStorage.getItem(AD_COOLDOWN_MS_KEY) || '0', 10);
    if (isNaN(cooldownMs) || cooldownMs < MIN_AD_COOLDOWN_MS || cooldownMs > MAX_AD_COOLDOWN_MS) {
      cooldownMs = MIN_AD_COOLDOWN_MS + Math.floor(Math.random() * (MAX_AD_COOLDOWN_MS - MIN_AD_COOLDOWN_MS));
      localStorage.setItem(AD_COOLDOWN_MS_KEY, cooldownMs.toString());
    }

    const elapsed = Date.now() - lastPlayedTime;
    return elapsed >= cooldownMs;
  } catch {
    return true;
  }
};

export const recordAdPlaybackStarted = (): void => {
  if (typeof window === 'undefined') return;
  try {
    const now = Date.now();
    const nextCooldownMs = MIN_AD_COOLDOWN_MS + Math.floor(Math.random() * (MAX_AD_COOLDOWN_MS - MIN_AD_COOLDOWN_MS));
    localStorage.setItem(LAST_AD_TIMESTAMP_KEY, now.toString());
    localStorage.setItem(AD_COOLDOWN_MS_KEY, nextCooldownMs.toString());
    window.dispatchEvent(new Event('videx_ad_frequency_updated'));
  } catch (e) {
    console.error('Failed to record ad playback', e);
  }
};

export const getAdFrequencyStatus = () => {
  if (typeof window === 'undefined') {
    return { isEligible: isGlobalAdsEnabled(), remainingSeconds: 0, cooldownMinutes: 10, lastPlayedTime: null };
  }
  try {
    const globalOn = isGlobalAdsEnabled();
    if (!globalOn) {
      return { isEligible: false, remainingSeconds: 0, cooldownMinutes: 0, lastPlayedTime: null, isGlobalDisabled: true };
    }
    const lastPlayedStr = localStorage.getItem(LAST_AD_TIMESTAMP_KEY);
    if (!lastPlayedStr) {
      return { isEligible: true, remainingSeconds: 0, cooldownMinutes: 10, lastPlayedTime: null };
    }
    const lastPlayedTime = parseInt(lastPlayedStr, 10);
    const cooldownMs = parseInt(localStorage.getItem(AD_COOLDOWN_MS_KEY) || `${MIN_AD_COOLDOWN_MS}`, 10);
    const elapsed = Date.now() - lastPlayedTime;
    const remainingMs = Math.max(0, cooldownMs - elapsed);
    return {
      isEligible: remainingMs <= 0,
      remainingSeconds: Math.ceil(remainingMs / 1000),
      cooldownMinutes: Math.round((cooldownMs / (60 * 1000)) * 10) / 10,
      lastPlayedTime: new Date(lastPlayedTime),
    };
  } catch {
    return { isEligible: true, remainingSeconds: 0, cooldownMinutes: 10, lastPlayedTime: null };
  }
};

export const resetAdCooldown = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LAST_AD_TIMESTAMP_KEY);
  localStorage.removeItem(AD_COOLDOWN_MS_KEY);
  window.dispatchEvent(new Event('videx_ad_frequency_updated'));
};

// --- CHANNEL PAGE ALTERNATING ADS LOGIC ENGINE ---
// Alternates pre-roll and mid-roll ads across all videos of a channel,
// rotating through all created and active video ads round-robin.
export const CHANNEL_AD_SEQUENCE_INDEX_KEY = 'videx_channel_ad_sequence_index';
export const CHANNEL_AD_ROTATION_INDEX_KEY = 'videx_channel_ad_rotation_index';

export interface ChannelAlternatingAdPlan {
  slotType: 'preroll' | 'midroll';
  ad: VidexAd | null;
  sequenceIndex: number;
  rotationIndex: number;
}

/**
 * Calculates the alternating ad plan (pre-roll vs mid-roll) for videos on the channel page.
 * If a videoIndex is provided, even index = 'preroll', odd index = 'midroll'.
 * Otherwise, uses the persisted sequence counter so sequential views alternate smoothly.
 * Cycles sequentially through all created/active video ads.
 */
export const getChannelAlternatingAdPlan = (options?: {
  channelName?: string;
  videoCategory?: string;
  videoTitle?: string;
  videoId?: string;
  videoIndex?: number;
  forcedSlot?: 'preroll' | 'midroll';
  isPaidUser?: boolean;
}): ChannelAlternatingAdPlan => {
  // Respect master global switch
  if (!isGlobalAdsEnabled(options?.isPaidUser)) {
    return { slotType: 'preroll', ad: null, sequenceIndex: 0, rotationIndex: 0 };
  }

  try {
    const allStored = getStoredVidexAds();
    // Strictly retrieve active video ads with playable media
    const activeAds = allStored.filter(
      (a) => a.isActive === true && a.type === 'video' && Boolean(a.mediaUrl && a.mediaUrl.trim().length > 0)
    );

    if (activeAds.length === 0) {
      return { slotType: 'preroll', ad: null, sequenceIndex: 0, rotationIndex: 0 };
    }

    let seqIndex = 0;
    let rotIndex = 0;

    if (typeof window !== 'undefined') {
      const storedSeq = sessionStorage.getItem(CHANNEL_AD_SEQUENCE_INDEX_KEY) || localStorage.getItem(CHANNEL_AD_SEQUENCE_INDEX_KEY);
      if (storedSeq !== null) {
        seqIndex = parseInt(storedSeq, 10) || 0;
      }
      const storedRot = sessionStorage.getItem(CHANNEL_AD_ROTATION_INDEX_KEY) || localStorage.getItem(CHANNEL_AD_ROTATION_INDEX_KEY);
      if (storedRot !== null) {
        rotIndex = parseInt(storedRot, 10) || 0;
      }
    }

    // If videoIndex is explicitly provided (e.g. from the channel video list), use it
    if (typeof options?.videoIndex === 'number') {
      seqIndex = options.videoIndex;
    }

    // Determine slot: options.forcedSlot > even/odd sequence
    const slotType: 'preroll' | 'midroll' = options?.forcedSlot
      ? options.forcedSlot
      : (seqIndex % 2 === 0 ? 'preroll' : 'midroll');

    // Round-robin selection across all active created ads
    const adPickIndex = (rotIndex + seqIndex) % activeAds.length;
    const selectedAd = activeAds[adPickIndex] || activeAds[0];

    return {
      slotType,
      ad: selectedAd,
      sequenceIndex: seqIndex,
      rotationIndex: rotIndex,
    };
  } catch (err) {
    console.error('Error computing channel alternating ad plan:', err);
    return { slotType: 'preroll', ad: null, sequenceIndex: 0, rotationIndex: 0 };
  }
};

/**
 * Advances the channel ad sequence and rotation counters after an ad performs.
 */
export const advanceChannelAdSequence = (): void => {
  if (typeof window === 'undefined') return;
  try {
    const currentSeq = parseInt(localStorage.getItem(CHANNEL_AD_SEQUENCE_INDEX_KEY) || '0', 10);
    const currentRot = parseInt(localStorage.getItem(CHANNEL_AD_ROTATION_INDEX_KEY) || '0', 10);
    const nextSeq = currentSeq + 1;
    const nextRot = currentRot + 1;

    localStorage.setItem(CHANNEL_AD_SEQUENCE_INDEX_KEY, nextSeq.toString());
    sessionStorage.setItem(CHANNEL_AD_SEQUENCE_INDEX_KEY, nextSeq.toString());
    localStorage.setItem(CHANNEL_AD_ROTATION_INDEX_KEY, nextRot.toString());
    sessionStorage.setItem(CHANNEL_AD_ROTATION_INDEX_KEY, nextRot.toString());

    window.dispatchEvent(new CustomEvent('videx_channel_ad_sequence_advanced', {
      detail: { nextSeq, nextRot }
    }));
  } catch (err) {
    console.error('Failed to advance channel ad sequence:', err);
  }
};

/**
 * Resets channel ad sequence counter to start fresh.
 */
export const resetChannelAdSequence = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CHANNEL_AD_SEQUENCE_INDEX_KEY, '0');
    sessionStorage.setItem(CHANNEL_AD_SEQUENCE_INDEX_KEY, '0');
    window.dispatchEvent(new CustomEvent('videx_channel_ad_sequence_advanced', {
      detail: { nextSeq: 0, nextRot: 0 }
    }));
  } catch (err) {
    console.error('Failed to reset channel ad sequence:', err);
  }
};

