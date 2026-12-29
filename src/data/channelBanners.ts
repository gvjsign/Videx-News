// Collection of 100 High-Definition Channel Banners with Categories & Themes
export interface ChannelBannerItem {
  id: number;
  title: string;
  category: 'Tech & Cyber' | 'Space & Cosmos' | 'Nature & Earth' | 'Urban & Architecture' | 'Abstract & Gradient' | 'Gaming & Neon' | 'Newsroom & Studio' | 'Minimalist & Dark' | 'Sponsored Ads (50)' | 'Channel Ads (Max 100)';
  url: string;
  isActive?: boolean;
}

export const CHANNEL_100_BANNERS: ChannelBannerItem[] = [
  // 1-15: Tech & Cyber
  {
    id: 1,
    title: 'Neon Cyber Data Grid',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 2,
    title: 'Digital Neural Network Matrix',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 3,
    title: 'Futuristic Quantum Motherboard',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 4,
    title: 'High-Tech Server Architecture',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 5,
    title: 'Cyberpunk Purple Neon Highway',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 6,
    title: 'Optical Fiber Velocity Glow',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 7,
    title: 'AI Hologram Particle Wave',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 8,
    title: 'Retro Wave Synth Corridor',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 9,
    title: 'Quantum Light Core',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 10,
    title: 'Silicon Microchip Topology',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 11,
    title: 'Dark Terminal Code Stream',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 12,
    title: 'Neon Circuitry Prism',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 13,
    title: 'Cybernetic Glass Facet',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 14,
    title: 'High-Density Datacenter Grid',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 15,
    title: 'Laser Geometry Projection',
    category: 'Tech & Cyber',
    url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=1600&auto=format&fit=crop&q=80',
  },

  // 16-28: Space & Cosmos
  {
    id: 16,
    title: 'Deep Space Nebula Cluster',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 17,
    title: 'Milky Way Galaxy Panorama',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 18,
    title: 'Starlight Solar Eclipse',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 19,
    title: 'Orbit View of Earth Horizon',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 20,
    title: 'Andromeda Cosmic Dust Cloud',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 21,
    title: 'Vibrant Aurora Borealis Glow',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 22,
    title: 'Interstellar Supernova Remnant',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 23,
    title: 'Cosmic Stellar Nursery',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 24,
    title: 'Mars Red Planet Orbit',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 25,
    title: 'Atmospheric Earth Sunrise',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 26,
    title: 'Celestial Deep Starfield',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 27,
    title: 'Lunar Surface Silhouette',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1532693322450-2cb5c511067d?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 28,
    title: 'Galaxy Core Radiant Burst',
    category: 'Space & Cosmos',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600&auto=format&fit=crop&q=80',
  },

  // 29-42: Nature & Earth
  {
    id: 29,
    title: 'Majestic Alpine Mountain Range',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 30,
    title: 'Ethereal Forest Fog Canopy',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 31,
    title: 'Dramatic Ocean Wave Crest',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 32,
    title: 'Sahara Sand Dunes at Sunset',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 33,
    title: 'Glacial Ice Cave Crystal',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 34,
    title: 'Tropical Emerald Coastline',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 35,
    title: 'Volcanic Basalt Horizon',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 36,
    title: 'Autumn Mountain Valley Gold',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 37,
    title: 'Nordic Fjord Reflections',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 38,
    title: 'Thunderstorm Lightning Clouds',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 39,
    title: 'Serene Bamboo Forest Green',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 40,
    title: 'Lofoten Islands Northern Coast',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 41,
    title: 'Sunrise Over Mountain Peak',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 42,
    title: 'Turquoise Lake Wilderness',
    category: 'Nature & Earth',
    url: 'https://images.unsplash.com/photo-1439853941329-a99ce0457e8a?w=1600&auto=format&fit=crop&q=80',
  },

  // 43-55: Urban & Architecture
  {
    id: 43,
    title: 'Tokyo Shinjuku Nightscape',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 44,
    title: 'Manhattan Skyline Blue Hour',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1496868834840-5f4c98840aaa?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 45,
    title: 'Futuristic Curved Facade Glass',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 46,
    title: 'Dubai Marina Night Lights',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 47,
    title: 'Hong Kong Cyber Density',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 48,
    title: 'London Tower Bridge Twilight',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 49,
    title: 'Shanghai Bund Financial Towers',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1538428494232-9c0d8a3ab403?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 50,
    title: 'Minimalist White Spiral Staircase',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 51,
    title: 'Golden Gate Bridge Fog Panorama',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 52,
    title: 'Mumbai Sea Link Coastal Dusk',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 53,
    title: 'Singapore Supertree Grove Neon',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 54,
    title: 'Geometric Concrete Symmetry',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 55,
    title: 'Modern Highrise Glass Reflection',
    category: 'Urban & Architecture',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&auto=format&fit=crop&q=80',
  },

  // 56-68: Abstract & Gradient
  {
    id: 56,
    title: 'Vibrant Mesh Flow Gradient',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 57,
    title: 'Liquid Acrylic Violet Swirl',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 58,
    title: 'Prismatic Chromatic Wave',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 59,
    title: 'Dark Iridescent Oil Gloss',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 60,
    title: 'Sunset Neon Fluid Ripple',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 61,
    title: 'Deep Azure Silk Ribbon Wave',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 62,
    title: 'Magma Crimson Fractal Blend',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 63,
    title: 'Pastel Dreamscape Dispersion',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1579546929662-711aa81148cf?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 64,
    title: 'Holographic Foil Shimmer',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1550684847-75bdda21cc95?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 65,
    title: 'Velvet Indigo Particle Spray',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 66,
    title: 'Emerald Topaz Crystal Refraction',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 67,
    title: 'Smoky Cosmic Color Burst',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 68,
    title: 'Solar Flare Amber Prism',
    category: 'Abstract & Gradient',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1600&auto=format&fit=crop&q=80',
  },

  // 69-80: Gaming & Neon
  {
    id: 69,
    title: 'RGB Esports Battlestation',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 70,
    title: 'Neon Arcade Alley Horizon',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 71,
    title: 'Mechanical Gaming Keyboard Glow',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 72,
    title: 'Futuristic Sci-Fi Cockpit',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 73,
    title: 'Cyberpunk Katana Neon Warrior',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 74,
    title: 'Retro 80s Grid Horizon Vector',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 75,
    title: 'VR Metaverse Spatial Headset',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 76,
    title: 'Pro Game Controller Macro Shot',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 77,
    title: 'Dark Neon Tunnel Speed',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 78,
    title: 'Synthwave Sunset Overdrive',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 79,
    title: 'Neon Sign Japanese Kanjo',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 80,
    title: 'Laser Holographic Portal',
    category: 'Gaming & Neon',
    url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=1600&auto=format&fit=crop&q=80',
  },

  // 81-90: Newsroom & Studio
  {
    id: 81,
    title: 'Prime Time Broadcast Studio Desk',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 82,
    title: 'Cinema Camera Rig Set',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 83,
    title: 'Audio Mixing Console Master',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 84,
    title: 'Podcast Studio Condenser Mic',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 85,
    title: 'Live Newsroom Multi-Monitor Wall',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 86,
    title: 'Stage Lighting Flood Beam',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 87,
    title: 'Film Production Slate Board',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 88,
    title: 'High-End Video Editing Suite',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 89,
    title: 'Global Satellite Telemetry Array',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 90,
    title: 'Creative Creator Desktop Workspace',
    category: 'Newsroom & Studio',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1600&auto=format&fit=crop&q=80',
  },

  // 91-100: Minimalist & Dark
  {
    id: 91,
    title: 'Obsidian Matte Geometry',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 92,
    title: 'Minimalist Monochrome Dune',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 93,
    title: 'Carbon Fiber Weave Texture',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 94,
    title: 'Clean Minimalist Gradient Shadow',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 95,
    title: 'Dark Titanium Brush Metal',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 96,
    title: 'Midnight Fog Mountain Silhouette',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 97,
    title: 'Black & Gold Marble Veins',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 98,
    title: 'Cosmic Obsidian Stardust',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 99,
    title: 'Zen Dark Water Drops',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80',
  },
  {
    id: 100,
    title: 'Videx Flagship Spectrum 2026',
    category: 'Minimalist & Dark',
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80',
  },
];
