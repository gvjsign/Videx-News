import { useState, useEffect } from 'react';
import { getLocationsForCountry } from '../data/locations';
import { StateLocation } from '../data/indiaLocations';
import { US_LOCATIONS } from '../data/usLocations';

export const useLocations = () => {
  const [countryCode, setCountryCode] = useState(() => localStorage.getItem('videxUserCountry') || 'US');
  const [locations, setLocations] = useState<StateLocation[]>(() => {
    const code = localStorage.getItem('videxUserCountry') || 'US';
    const locs = getLocationsForCountry(code);
    return locs.length > 0 ? locs : [{ state: 'No regions available', type: 'State', districts: [{ name: 'N/A', cities: ['N/A'] }] }];
  });

  useEffect(() => {
    const handleCountryChange = () => {
      const code = localStorage.getItem('videxUserCountry') || 'US';
      setCountryCode(code);
      const locs = getLocationsForCountry(code);
      setLocations(locs.length > 0 ? locs : [{ state: 'No regions available', type: 'State', districts: [{ name: 'N/A', cities: ['N/A'] }] }]);
    };
    window.addEventListener('countryChange', handleCountryChange);
    return () => window.removeEventListener('countryChange', handleCountryChange);
  }, []);

  return { countryCode, locations };
};
