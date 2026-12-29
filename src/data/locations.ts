import { INDIA_LOCATIONS, StateLocation } from './indiaLocations';
import { US_LOCATIONS } from './usLocations';
import { COUNTRIES } from './countries';
import { Channel } from '../types';

export type { StateLocation, DistrictLocation, CityLocation } from './indiaLocations';

export const LOCATIONS_BY_COUNTRY: Record<string, StateLocation[]> = {
  IN: INDIA_LOCATIONS,
  US: US_LOCATIONS,
};

export const getLocationsForCountry = (countryCode: string): StateLocation[] => {
  let rawLocations: StateLocation[] = [];
  if (LOCATIONS_BY_COUNTRY[countryCode]) {
    rawLocations = LOCATIONS_BY_COUNTRY[countryCode];
  } else {
    const country = COUNTRIES.find(c => c.code === countryCode);
    const countryName = country ? country.name : 'Region';
    
    rawLocations = [
      {
        state: `${countryName} Central Province`,
        type: 'State',
        districts: [
          { name: `${countryName} Capital`, cities: [`${countryName} City`, 'Central Metropolis'] },
          { name: 'Northern District', cities: ['North Town', 'Summit City'] },
        ]
      },
      {
        state: `${countryName} Coastal Region`,
        type: 'State',
        districts: [
          { name: 'Bay District', cities: ['Port City', 'Marina Bay'] },
          { name: 'Southern Coast', cities: ['Oceanview', 'South Port'] },
        ]
      },
      {
        state: `${countryName} Western Territory`,
        type: 'State',
        districts: [
          { name: 'Western Valley', cities: ['Weston', 'Valley Center'] },
          { name: 'Metropolitan District', cities: ['Metro Hub', 'West City'] },
        ]
      }
    ];
  }

  // Ensure States, Districts, and Cities are ALWAYS in strict Alphabetical order (A-Z)
  return [...rawLocations]
    .map((st) => {
      const isUP = st.state.toLowerCase().includes('uttar pradesh');
      const validDistricts = st.districts.filter((d) => {
        const dName = d.name.toLowerCase().trim();
        if (isUP && (dName === 'agra' || dName.includes('agra'))) return false;
        return true;
      });

      return {
        ...st,
        districts: [...validDistricts]
          .map((dist) => ({
            ...dist,
            cities: dist.cities ? [...dist.cities].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })) : []
          }))
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      };
    })
    .sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
};

const AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
];

const BANNERS = [
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1582967265882-7f28dc3dfb7b?w=1600&auto=format&fit=crop&q=80'
];

export const generateChannelsForCountry = (countryCode: string): Channel[] => {
  const locations = getLocationsForCountry(countryCode);
  const country = COUNTRIES.find(c => c.code === countryCode);
  
  const generated: Channel[] = [];
  let index = 0;

  locations.forEach((loc) => {
    loc.districts.forEach((dist) => {
      const cleanDist = dist.name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const cleanState = loc.state.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      if (
        cleanDist === 'agra' ||
        dist.name.trim().toLowerCase() === 'agra' ||
        (loc.state.toLowerCase().includes('uttar pradesh') && cleanDist === 'agra')
      ) {
        return;
      }

      const cities = dist.cities && dist.cities.length > 0 ? dist.cities : [dist.name];
      cities.forEach((cityName) => {
        index++;
        const avatar = AVATARS[index % AVATARS.length];
        const banner = BANNERS[index % BANNERS.length];
        const subsNum = 15000 + ((index * 3749) % 850000);
        const subsFormatted = subsNum >= 1000000 ? `${(subsNum / 1000000).toFixed(1)}M` : `${Math.round(subsNum / 1000)}K`;
        const videoCount = 20 + ((index * 13) % 450);
        const cleanCity = cityName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const channelId = `ch-${countryCode.toLowerCase()}-${cleanState}-${cleanDist}-${cleanCity}-${index}`;

        generated.push({
          id: channelId,
          name: cityName,
          handle: `@${cleanCity}_${countryCode.toLowerCase()}`,
          avatar,
          bannerUrl: banner,
          subscribers: subsFormatted,
          subscribersCount: subsNum,
          videosCount: videoCount,
          description: `Official 24/7 news broadcast channel for ${cityName}, ${dist.name} District, ${loc.state}.`,
          isVerified: index % 3 === 0,
          isSubscribed: false,
          joinedDate: 'Jan 2024',
          channelType: 'standard',
          locationInfo: {
            country: countryCode,
            state: loc.state,
            district: dist.name,
            city: cityName
          }
        });
      });
    });
  });

  return generated.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
};

