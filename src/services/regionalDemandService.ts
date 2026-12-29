import { db } from '../lib/firebase';
import { collection, doc, setDoc, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { SearchCategory, SearchQueryItem, getStoredSearchQueries } from './searchAnalyticsService';

export interface RegionalSearchDemand {
  id: string;
  regionName: string;
  districtCode: string;
  state: 'Andhra Pradesh' | 'Telangana' | 'National Desk';
  intensityScore: number; // 0 - 100
  totalSearches: number;
  growthRate: number; // e.g. +48.2%
  demandSurgeMultiplier: number; // e.g. 4.8x
  topQueries: string[];
  primaryCategory: SearchCategory;
  creatorCoverageScore: number; // 0 - 100 (low = high opportunity / deficit)
  unmetDemandQueriesCount: number;
  suggestedStoryAngles: string[];
  coordinates: { x: number; y: number }; // Relative percent for SVG map placement
  activeReportersCount: number;
  videoCount: number;
  demandLevel: 'critical' | 'high' | 'moderate' | 'emerging';
  populationCovered: string;
}

export interface ContentOpportunityStory {
  id: string;
  title: string;
  region: string;
  category: SearchCategory;
  searchVolume: number;
  growthRate: number;
  videosAvailable: number;
  demandMultiplier: number;
  priority: 'P0 Critical' | 'P1 High' | 'P2 Moderate';
  recommendedAngle: string;
  targetAudience: string;
  suggestedDuration: string;
  suggestedFormat: 'Field Dispatch' | 'Explainer Video' | 'Live Telemetry' | 'Ground Interview';
  tags: string[];
}

export interface InterestTrendPoint {
  timeLabel: string;
  searches: number;
  uniqueCitizens: number;
  unmetDemandGaps: number;
  demandIndex: number;
}

export interface CategoryInterestShare {
  category: SearchCategory;
  count: number;
  percentage: number;
  color: string;
  growthRate: number;
}

export interface DispatchedStoryAssignment {
  id: string;
  query: string;
  region: string;
  category: string;
  assignedChannelId?: string;
  assignedChannelName?: string;
  assigneeNotes?: string;
  priority: string;
  dispatchedAt: string;
  status: 'assigned' | 'in_production' | 'published';
}

const REGIONAL_STORAGE_KEY = 'videx_regional_search_demands_v1';
const DISPATCH_STORAGE_KEY = 'videx_dispatched_story_assignments_v1';
const FIRESTORE_REGIONAL_COLLECTION = 'regional_search_analytics';

export const INITIAL_REGIONAL_DEMANDS: RegionalSearchDemand[] = [
  {
    id: 'reg-wg',
    regionName: 'West Godavari (Bhimavaram & Eluru)',
    districtCode: 'WG',
    state: 'Andhra Pradesh',
    intensityScore: 96,
    totalSearches: 68400,
    growthRate: 48.2,
    demandSurgeMultiplier: 4.8,
    topQueries: [
      'Aqua power tariffs and subsidies',
      'Bhimavaram canal desiltation schedule',
      'Godavari flood inflow alert Dowleswaram',
      'Paddy MSP procurement centers Eluru',
    ],
    primaryCategory: 'Agriculture',
    creatorCoverageScore: 26, // severe deficit
    unmetDemandQueriesCount: 6,
    suggestedStoryAngles: [
      'Field interview with shrimp and fish farm owners regarding power tariff billing waivers.',
      'Ground check of irrigation canal water flow and desiltation readiness ahead of monsoon harvest.',
      'Citizen grievance report on municipal flyover congestion at Bhimavaram town junction.',
    ],
    coordinates: { x: 58, y: 46 },
    activeReportersCount: 4,
    videoCount: 14,
    demandLevel: 'critical',
    populationCovered: '3.9 Million Citizens',
  },
  {
    id: 'reg-amr',
    regionName: 'Amaravati & Vijayawada Capital Region',
    districtCode: 'AMR',
    state: 'Andhra Pradesh',
    intensityScore: 94,
    totalSearches: 74200,
    growthRate: 64.5,
    demandSurgeMultiplier: 4.2,
    topQueries: [
      'Amaravati drone summit 2026 live',
      'Capital Phase-2 core infrastructure tenders',
      'Prakasam barrage water release updates',
      'CRDA government housing allotment list',
    ],
    primaryCategory: 'Technology',
    creatorCoverageScore: 42,
    unmetDemandQueriesCount: 4,
    suggestedStoryAngles: [
      'Drone testing corridor demonstration and investor pitch summaries from the Amaravati summit.',
      'Progress walk-through of the Vijayawada outer ring road and capital seed road network.',
      'Prakasam barrage flood control telemetry and downstream delta irrigation advisory.',
    ],
    coordinates: { x: 50, y: 52 },
    activeReportersCount: 8,
    videoCount: 38,
    demandLevel: 'critical',
    populationCovered: '4.5 Million Citizens',
  },
  {
    id: 'reg-viz',
    regionName: 'Visakhapatnam Metropolitan Corridor',
    districtCode: 'VIZ',
    state: 'Andhra Pradesh',
    intensityScore: 88,
    totalSearches: 56300,
    growthRate: 34.0,
    demandSurgeMultiplier: 3.5,
    topQueries: [
      'Vizag steel plant modernization status',
      'Adani data center tech park recruitment',
      'Beach road coastal warning high tide',
      'Anakapalli pharma city chemical safety audit',
    ],
    primaryCategory: 'District News',
    creatorCoverageScore: 54,
    unmetDemandQueriesCount: 3,
    suggestedStoryAngles: [
      'On-site dispatch from Visakhapatnam Port logistics terminal and shipping container traffic.',
      'Tech campus infrastructure report from Madhurawada IT Hill and job outlook for freshers.',
      'Maritime safety protocol review along RK Beach and Bheemili scenic highway.',
    ],
    coordinates: { x: 74, y: 32 },
    activeReportersCount: 7,
    videoCount: 42,
    demandLevel: 'high',
    populationCovered: '4.2 Million Citizens',
  },
  {
    id: 'reg-eg',
    regionName: 'East Godavari & Konaseema Hub',
    districtCode: 'EG',
    state: 'Andhra Pradesh',
    intensityScore: 86,
    totalSearches: 49800,
    growthRate: 52.8,
    demandSurgeMultiplier: 3.4,
    topQueries: [
      'Godavari flood water levels today Rajahmundry',
      'Kakinada deep water port container expansion',
      'Coconut farmer minimum support price subsidy',
      'Pawan Kalyan Pithapuram development inspection',
    ],
    primaryCategory: 'Weather & Alerts',
    creatorCoverageScore: 36,
    unmetDemandQueriesCount: 5,
    suggestedStoryAngles: [
      'Live river telemetry stream from Rajahmundry Havelock bridge and pushkar ghat discharge gauges.',
      'Ground report from Konaseema coconut groves on price stabilization schemes.',
      'Kakinada port export logistics growth and coastal community employment impact.',
    ],
    coordinates: { x: 66, y: 40 },
    activeReportersCount: 5,
    videoCount: 22,
    demandLevel: 'high',
    populationCovered: '3.8 Million Citizens',
  },
  {
    id: 'reg-hyd',
    regionName: 'Hyderabad & Cyberabad Tech Belt',
    districtCode: 'HYD',
    state: 'Telangana',
    intensityScore: 82,
    totalSearches: 61500,
    growthRate: 28.4,
    demandSurgeMultiplier: 2.8,
    topQueries: [
      'Hyderabad metro Phase 2 airport route DPR',
      'ORR radial road expansion junction works',
      'Musi riverfront development relocation package',
      'Global tech capability center hiring trends',
    ],
    primaryCategory: 'Infrastructure',
    creatorCoverageScore: 68,
    unmetDemandQueriesCount: 2,
    suggestedStoryAngles: [
      'Detailed video blueprint breakdown of the 31km Airport Express metro corridor stations.',
      'Ground check of Musi river rejuvenation civil works and rehabilitation colony handovers.',
      'Startup ecosystem report from T-Hub 2.0 and GCC expansion announcements.',
    ],
    coordinates: { x: 38, y: 38 },
    activeReportersCount: 9,
    videoCount: 56,
    demandLevel: 'high',
    populationCovered: '10.5 Million Citizens',
  },
  {
    id: 'reg-ray',
    regionName: 'Rayalaseema Basin (Tirupati, Kurnool & Kadapa)',
    districtCode: 'RAY',
    state: 'Andhra Pradesh',
    intensityScore: 76,
    totalSearches: 42100,
    growthRate: 38.6,
    demandSurgeMultiplier: 2.6,
    topQueries: [
      'Tirupati pilgrim inflow and darshan wait time',
      'Kurnool ultra mega solar park employment notice',
      'Kadapa steel plant blast furnace groundwork',
      'Tungabhadra dam gate telemetry and discharge',
    ],
    primaryCategory: 'Jobs & Education',
    creatorCoverageScore: 32,
    unmetDemandQueriesCount: 4,
    suggestedStoryAngles: [
      'Pilgrim crowd telemetry and digital token booking advisory for Tirumala visitors.',
      'Field inspection of green hydrogen and solar energy job generation in Kurnool district.',
      'Ground progress on Kadapa steel plant rail-link infrastructure.',
    ],
    coordinates: { x: 44, y: 70 },
    activeReportersCount: 3,
    videoCount: 18,
    demandLevel: 'moderate',
    populationCovered: '7.8 Million Citizens',
  },
  {
    id: 'reg-gnt',
    regionName: 'Guntur & Palnadu Agritech Zone',
    districtCode: 'GNT',
    state: 'Andhra Pradesh',
    intensityScore: 74,
    totalSearches: 38900,
    growthRate: 22.4,
    demandSurgeMultiplier: 2.3,
    topQueries: [
      'Guntur mirchi yard chilli market rates today',
      'Palnadu drinking water pipeline Phase-1',
      'Guntur government medical college trauma ICU',
      'Cotton mandi auction minimum bid rates',
    ],
    primaryCategory: 'Agriculture',
    creatorCoverageScore: 48,
    unmetDemandQueriesCount: 3,
    suggestedStoryAngles: [
      'Daily morning auction price tracker from Asia\'s largest chilli market yard in Guntur.',
      'Inspection of underground drinking water pipeline connectivity in drought-prone Palnadu mandals.',
      'Healthcare diagnostics equipment review at regional medical college.',
    ],
    coordinates: { x: 52, y: 58 },
    activeReportersCount: 4,
    videoCount: 26,
    demandLevel: 'moderate',
    populationCovered: '4.9 Million Citizens',
  },
  {
    id: 'reg-nc',
    regionName: 'North Coastal (Srikakulam & Vizianagaram)',
    districtCode: 'NC',
    state: 'Andhra Pradesh',
    intensityScore: 72,
    totalSearches: 33400,
    growthRate: 44.1,
    demandSurgeMultiplier: 2.4,
    topQueries: [
      'Srikakulam Uddanam kidney hospital doctor roster',
      'Bhogapuram international airport runway progress',
      'Nagavali river bridge repair vehicular movement',
      'Tribal minor forest produce MSP procurement',
    ],
    primaryCategory: 'District News',
    creatorCoverageScore: 24, // High Deficit
    unmetDemandQueriesCount: 5,
    suggestedStoryAngles: [
      'Special feature on clinical outcomes at Uddanam nephrology research center.',
      'Aerial/ground inspection of Bhogapuram airport passenger terminal and runway earthworks.',
      'Ground review of cashew and tribal honey market linkage programs in Agency areas.',
    ],
    coordinates: { x: 80, y: 22 },
    activeReportersCount: 2,
    videoCount: 11,
    demandLevel: 'moderate',
    populationCovered: '4.4 Million Citizens',
  },
  {
    id: 'reg-nat',
    regionName: 'National & Global Bureau (Delhi & Overseas)',
    districtCode: 'NAT',
    state: 'National Desk',
    intensityScore: 64,
    totalSearches: 29800,
    growthRate: 19.2,
    demandSurgeMultiplier: 1.8,
    topQueries: [
      'Union cabinet infrastructure grants southern states',
      'ISRO next PSLV satellite launch schedule Sriharikota',
      'US Telugu diaspora education and cultural summit',
      'National highway widening corridor tenders',
    ],
    primaryCategory: 'Politics',
    creatorCoverageScore: 74,
    unmetDemandQueriesCount: 1,
    suggestedStoryAngles: [
      'Parliamentary question hour updates regarding federal tax devolution to Andhra and Telangana.',
      'Pre-launch mission explainer from Satish Dhawan Space Centre Sriharikota.',
      'Global Telugu diaspora tech founder interviews and venture capital spotlights.',
    ],
    coordinates: { x: 26, y: 20 },
    activeReportersCount: 6,
    videoCount: 62,
    demandLevel: 'emerging',
    populationCovered: 'Pan-India & Global',
  },
];

export const INITIAL_CREATOR_OPPORTUNITIES: ContentOpportunityStory[] = [
  {
    id: 'opp-1',
    title: 'West Godavari: Aqua Power Subsidy Delay & Canal Siltation in Bhimavaram',
    region: 'West Godavari (Bhimavaram & Eluru)',
    category: 'Agriculture',
    searchVolume: 18400,
    growthRate: 142.5,
    videosAvailable: 2,
    demandMultiplier: 4.8,
    priority: 'P0 Critical',
    recommendedAngle: 'Ground interview with aquaculture farmers on delayed electricity bill adjustments and local canal desilting pace.',
    targetAudience: 'Aquaculture owners, rural farmers, local administration',
    suggestedDuration: '4 to 6 mins',
    suggestedFormat: 'Ground Interview',
    tags: ['Aqua Power', 'West Godavari', 'Bhimavaram', 'Farming', 'Irrigation'],
  },
  {
    id: 'opp-2',
    title: 'Godavari Flood Telemetry: Dowleswaram Barrage 1st Warning Discharge Levels',
    region: 'East Godavari & Konaseema Hub',
    category: 'Weather & Alerts',
    searchVolume: 42100,
    growthRate: 114.5,
    videosAvailable: 4,
    demandMultiplier: 3.4,
    priority: 'P0 Critical',
    recommendedAngle: 'Live stream and visual telemetry card showing upstream inflow vs downstream delta release cubic feet per second.',
    targetAudience: 'Delta residents, boat operators, district disaster teams',
    suggestedDuration: '3 to 5 mins',
    suggestedFormat: 'Live Telemetry',
    tags: ['Godavari Flood', 'Dowleswaram', 'Rajahmundry', 'Telemetry', 'Emergency'],
  },
  {
    id: 'opp-3',
    title: 'Amaravati Drone Summit: High-Altitude Delivery Trials & Seed Road Corridors',
    region: 'Amaravati & Vijayawada Capital Region',
    category: 'Technology',
    searchVolume: 48250,
    growthRate: 68.4,
    videosAvailable: 6,
    demandMultiplier: 4.2,
    priority: 'P1 High',
    recommendedAngle: 'Live demonstration footage of indigenous cargo drones and executive interview on drone traffic management corridors.',
    targetAudience: 'Tech enthusiasts, startup founders, urban planners',
    suggestedDuration: '6 to 8 mins',
    suggestedFormat: 'Field Dispatch',
    tags: ['Amaravati', 'Drones', 'Technology', 'Innovation', 'Smart City'],
  },
  {
    id: 'opp-4',
    title: 'Srikakulam Uddanam Kidney Center: Specialist Doctor Roster & Dialysis Slots',
    region: 'North Coastal (Srikakulam & Vizianagaram)',
    category: 'District News',
    searchVolume: 12900,
    growthRate: 43.1,
    videosAvailable: 0,
    demandMultiplier: 2.4,
    priority: 'P1 High',
    recommendedAngle: 'Clear public utility video explaining OPD registration timings, blood test schedules, and patient welfare schemes.',
    targetAudience: 'Rural patients, healthcare workers, local families',
    suggestedDuration: '5 mins',
    suggestedFormat: 'Explainer Video',
    tags: ['Uddanam', 'Healthcare', 'Srikakulam', 'Hospital', 'Civic'],
  },
  {
    id: 'opp-5',
    title: 'Hyderabad Metro Phase-2: Airport Route Station Blueprint & Land Acquisition',
    region: 'Hyderabad & Cyberabad Tech Belt',
    category: 'Infrastructure',
    searchVolume: 31200,
    growthRate: 38.0,
    videosAvailable: 5,
    demandMultiplier: 2.8,
    priority: 'P2 Moderate',
    recommendedAngle: 'Route walk-through from Gachibowli junction to Shamshabad RGIA showing proposed elevated vs underground sections.',
    targetAudience: 'Daily commuters, IT corridor workers, real estate investors',
    suggestedDuration: '7 to 9 mins',
    suggestedFormat: 'Explainer Video',
    tags: ['Metro', 'Hyderabad', 'Airport Line', 'Transport', 'Infrastructure'],
  },
  {
    id: 'opp-6',
    title: 'Kurnool Solar Park 2026: Technical Apprenticeship & Job Application Process',
    region: 'Rayalaseema Basin (Tirupati, Kurnool & Kadapa)',
    category: 'Jobs & Education',
    searchVolume: 14200,
    growthRate: 64.0,
    videosAvailable: 0,
    demandMultiplier: 2.6,
    priority: 'P1 High',
    recommendedAngle: 'Step-by-step portal application guide, eligibility criteria for diploma holders, and stipend structure breakdown.',
    targetAudience: 'Job seekers, engineering graduates, ITI diploma holders',
    suggestedDuration: '4 to 6 mins',
    suggestedFormat: 'Explainer Video',
    tags: ['Kurnool', 'Solar Jobs', 'Recruitment', 'Renewable Energy', 'Jobs'],
  },
];

export const HOURLY_INTEREST_CURVE: InterestTrendPoint[] = [
  { timeLabel: '06:00', searches: 9800, uniqueCitizens: 7400, unmetDemandGaps: 280, demandIndex: 38 },
  { timeLabel: '08:00', searches: 19400, uniqueCitizens: 15200, unmetDemandGaps: 510, demandIndex: 62 },
  { timeLabel: '10:00', searches: 28600, uniqueCitizens: 22100, unmetDemandGaps: 790, demandIndex: 82 },
  { timeLabel: '12:00', searches: 33400, uniqueCitizens: 25800, unmetDemandGaps: 920, demandIndex: 89 },
  { timeLabel: '14:00', searches: 26800, uniqueCitizens: 20400, unmetDemandGaps: 680, demandIndex: 74 },
  { timeLabel: '16:00', searches: 38200, uniqueCitizens: 29500, unmetDemandGaps: 1120, demandIndex: 94 },
  { timeLabel: '18:00', searches: 49500, uniqueCitizens: 38100, unmetDemandGaps: 1480, demandIndex: 100 },
  { timeLabel: '20:00', searches: 54100, uniqueCitizens: 42200, unmetDemandGaps: 1690, demandIndex: 98 },
  { timeLabel: '22:00', searches: 38600, uniqueCitizens: 30400, unmetDemandGaps: 1180, demandIndex: 78 },
  { timeLabel: '00:00', searches: 14200, uniqueCitizens: 11200, unmetDemandGaps: 410, demandIndex: 44 },
];

export const DAILY_INTEREST_TRENDS: InterestTrendPoint[] = [
  { timeLabel: '02 Nov', searches: 41200, uniqueCitizens: 31800, unmetDemandGaps: 1180, demandIndex: 72 },
  { timeLabel: '03 Nov', searches: 44800, uniqueCitizens: 34200, unmetDemandGaps: 1290, demandIndex: 76 },
  { timeLabel: '04 Nov', searches: 49200, uniqueCitizens: 37900, unmetDemandGaps: 1420, demandIndex: 84 },
  { timeLabel: '05 Nov', searches: 53100, uniqueCitizens: 40800, unmetDemandGaps: 1560, demandIndex: 89 },
  { timeLabel: '06 Nov', searches: 58900, uniqueCitizens: 45200, unmetDemandGaps: 1740, demandIndex: 94 },
  { timeLabel: '07 Nov', searches: 64200, uniqueCitizens: 49800, unmetDemandGaps: 1920, demandIndex: 98 },
  { timeLabel: '08 Nov (Today)', searches: 71400, uniqueCitizens: 54800, unmetDemandGaps: 2180, demandIndex: 100 },
];

/**
 * Retrieve current regional search demands from localStorage or seed
 */
export function getStoredRegionalDemands(): RegionalSearchDemand[] {
  if (typeof window === 'undefined') return INITIAL_REGIONAL_DEMANDS;
  try {
    const raw = localStorage.getItem(REGIONAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Failed reading regional demands from storage:', err);
  }
  try {
    localStorage.setItem(REGIONAL_STORAGE_KEY, JSON.stringify(INITIAL_REGIONAL_DEMANDS));
  } catch {}
  return INITIAL_REGIONAL_DEMANDS;
}

/**
 * Save regional search demands and broadcast update event
 */
export function saveStoredRegionalDemands(demands: RegionalSearchDemand[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REGIONAL_STORAGE_KEY, JSON.stringify(demands));
    window.dispatchEvent(new CustomEvent('videx_regional_demands_updated', { detail: demands }));
  } catch (err) {
    console.error('Failed saving regional demands to storage:', err);
  }
}

/**
 * Sync regional demands to Firestore for persistence
 */
export async function syncRegionalDemandsToFirestore(demands: RegionalSearchDemand[]): Promise<boolean> {
  if (!db) return false;
  try {
    const batchPromises = demands.slice(0, 10).map((item) => {
      const docRef = doc(collection(db, FIRESTORE_REGIONAL_COLLECTION), item.id);
      return setDoc(docRef, {
        ...item,
        updatedAt: new Date().toISOString(),
      });
    });
    await Promise.all(batchPromises);
    return true;
  } catch (err) {
    console.warn('Could not sync regional demands to Firestore:', err);
    return false;
  }
}

/**
 * Retrieve story dispatch assignments from localStorage
 */
export function getStoredStoryAssignments(): DispatchedStoryAssignment[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DISPATCH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

/**
 * Dispatch a story assignment to a channel or creator queue
 */
export function dispatchStoryToCreator(assignment: Omit<DispatchedStoryAssignment, 'id' | 'dispatchedAt' | 'status'>): DispatchedStoryAssignment {
  const fullAssignment: DispatchedStoryAssignment = {
    ...assignment,
    id: `assign-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    dispatchedAt: new Date().toLocaleString(),
    status: 'assigned',
  };

  const current = getStoredStoryAssignments();
  const updated = [fullAssignment, ...current];
  try {
    localStorage.setItem(DISPATCH_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('videx_story_dispatched', { detail: fullAssignment }));
  } catch {}

  return fullAssignment;
}

/**
 * Generate formatted newsroom editorial brief for copy/download
 */
export function generateNewsroomEditorialBrief(
  demands: RegionalSearchDemand[],
  topQueries: SearchQueryItem[],
  opportunities: ContentOpportunityStory[]
): string {
  const dateStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `# VIDEX NEWSROOM EDITORIAL INTELLIGENCE BRIEF
Generated: ${dateStr}
Telemetry Source: Videx Real-Time Citizen Search Telemetry & Regional Intensity Matrix

## 1. CRITICAL REGIONAL NEWS DEMANDS
${demands.slice(0, 5).map((d, i) => `${i + 1}. **${d.regionName}**
   - Search Intensity: ${d.intensityScore}/100 (${d.demandLevel.toUpperCase()} DEMAND)
   - Demand Surge: ${d.demandSurgeMultiplier}x over historical average
   - Content Deficit: Creator Coverage is only ${d.creatorCoverageScore}%
   - Top Citizen Searches: ${d.topQueries.slice(0, 3).join(', ')}
   - Recommended Angle: ${d.suggestedStoryAngles[0]}
`).join('\n')}

## 2. TOP 5 CITIZEN SEARCH QUERIES STATEWIDE
${topQueries.slice(0, 5).map((q, i) => `${i + 1}. "${q.query}" (${q.category})
   - Volume: ${q.count.toLocaleString('en-IN')} searches | Trend: +${q.trendChange}% | CTR: ${q.ctr}%
   - Primary Origin: ${q.topOriginDistrict}
   - Content Coverage: ${q.resultsCount === 0 ? '⚠️ ZERO VIDEOS FOUND (IMMEDIATE OPPORTUNITY)' : `${q.resultsCount} videos available`}
`).join('\n')}

## 3. PRIORITY CREATOR STORY DISPATCH OPPORTUNITIES
${opportunities.slice(0, 4).map((opp, i) => `### Opportunity #${i + 1} [${opp.priority}]: ${opp.title}
- Region: ${opp.region} | Category: ${opp.category}
- Audience Demand: ${opp.searchVolume.toLocaleString('en-IN')} searches (+${opp.growthRate}%)
- Existing Video Supply: ${opp.videosAvailable} videos (Demand Multiplier: ${opp.demandMultiplier}x)
- Recommended Angle: ${opp.recommendedAngle}
- Suggested Format: ${opp.suggestedFormat} (~${opp.suggestedDuration})
`).join('\n')}

---
*Confidential — Distributed to Station Bureau Chiefs, Field Reporters, and Certified Videx Creators.*
`;
}

/**
 * Export regional demand summary as a clean CSV
 */
export function exportRegionalDemandsCSV(demands: RegionalSearchDemand[]): void {
  const headers = [
    'Rank',
    'Region Name',
    'District Code',
    'State / Bureau',
    'Search Intensity (0-100)',
    'Demand Level',
    'Total Searches',
    'Growth Rate (%)',
    'Demand Surge Multiplier',
    'Primary News Category',
    'Creator Coverage Score (%)',
    'Unmet Demand Topics',
    'Active Ground Reporters',
    'Existing Videos',
    'Population Covered',
    'Top Search Query 1',
    'Top Search Query 2',
    'Top Search Query 3',
  ];

  const rows = demands.map((d, idx) => [
    idx + 1,
    `"${d.regionName.replace(/"/g, '""')}"`,
    d.districtCode,
    d.state,
    d.intensityScore,
    d.demandLevel.toUpperCase(),
    d.totalSearches,
    `+${d.growthRate}%`,
    `${d.demandSurgeMultiplier}x`,
    d.primaryCategory,
    `${d.creatorCoverageScore}%`,
    d.unmetDemandQueriesCount,
    d.activeReportersCount,
    d.videoCount,
    `"${d.populationCovered}"`,
    `"${(d.topQueries[0] || '').replace(/"/g, '""')}"`,
    `"${(d.topQueries[1] || '').replace(/"/g, '""')}"`,
    `"${(d.topQueries[2] || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `videx_regional_demands_summary_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
