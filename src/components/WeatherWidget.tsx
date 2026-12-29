import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Sun, Cloud, CloudRain, CloudLightning, Wind, Snowflake, 
  Thermometer, Droplets, Compass, RefreshCw, ChevronRight, ChevronDown,
  MapPin, Sparkles, CloudSun, CloudFog, AlertCircle, Eye, X
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';

interface WeatherWidgetProps {
  activeCountryCode: string; // e.g., 'IN', 'US', 'GB', 'JP'
  onSelectCountry?: (countryCode: string) => void;
  className?: string;
}

interface CountryWeatherData {
  city: string;
  tempC: number;
  condition: 'Sunny' | 'Partly Cloudy' | 'Rainy' | 'Thunderstorm' | 'Windy' | 'Snowy' | 'Foggy';
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  airQuality: string;
  forecast: { day: string; tempC: number; condition: 'Sunny' | 'Partly Cloudy' | 'Rainy' | 'Thunderstorm' | 'Windy' | 'Snowy' | 'Foggy' }[];
}

// Comprehensive weather database mapped by country code
const COUNTRY_WEATHER_DATABASE: Record<string, CountryWeatherData> = {
  IN: {
    city: 'New Delhi / National Capital',
    tempC: 34,
    condition: 'Sunny',
    humidity: 52,
    windSpeed: 14,
    uvIndex: 8,
    airQuality: 'Moderate (AQI 142)',
    forecast: [
      { day: 'Mon', tempC: 35, condition: 'Sunny' },
      { day: 'Tue', tempC: 33, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 32, condition: 'Rainy' },
      { day: 'Thu', tempC: 34, condition: 'Sunny' },
      { day: 'Fri', tempC: 36, condition: 'Sunny' }
    ]
  },
  US: {
    city: 'Washington D.C. / New York',
    tempC: 22,
    condition: 'Partly Cloudy',
    humidity: 65,
    windSpeed: 18,
    uvIndex: 5,
    airQuality: 'Good (AQI 45)',
    forecast: [
      { day: 'Mon', tempC: 23, condition: 'Partly Cloudy' },
      { day: 'Tue', tempC: 20, condition: 'Rainy' },
      { day: 'Wed', tempC: 21, condition: 'Sunny' },
      { day: 'Thu', tempC: 24, condition: 'Sunny' },
      { day: 'Fri', tempC: 25, condition: 'Windy' }
    ]
  },
  GB: {
    city: 'London, United Kingdom',
    tempC: 16,
    condition: 'Rainy',
    humidity: 82,
    windSpeed: 24,
    uvIndex: 3,
    airQuality: 'Good (AQI 28)',
    forecast: [
      { day: 'Mon', tempC: 15, condition: 'Rainy' },
      { day: 'Tue', tempC: 17, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 16, condition: 'Foggy' },
      { day: 'Thu', tempC: 18, condition: 'Sunny' },
      { day: 'Fri', tempC: 16, condition: 'Rainy' }
    ]
  },
  JP: {
    city: 'Tokyo, Japan',
    tempC: 24,
    condition: 'Sunny',
    humidity: 58,
    windSpeed: 12,
    uvIndex: 6,
    airQuality: 'Good (AQI 32)',
    forecast: [
      { day: 'Mon', tempC: 25, condition: 'Sunny' },
      { day: 'Tue', tempC: 24, condition: 'Sunny' },
      { day: 'Wed', tempC: 22, condition: 'Rainy' },
      { day: 'Thu', tempC: 23, condition: 'Partly Cloudy' },
      { day: 'Fri', tempC: 26, condition: 'Sunny' }
    ]
  },
  AU: {
    city: 'Sydney, Australia',
    tempC: 26,
    condition: 'Sunny',
    humidity: 50,
    windSpeed: 20,
    uvIndex: 9,
    airQuality: 'Good (AQI 22)',
    forecast: [
      { day: 'Mon', tempC: 27, condition: 'Sunny' },
      { day: 'Tue', tempC: 26, condition: 'Sunny' },
      { day: 'Wed', tempC: 24, condition: 'Partly Cloudy' },
      { day: 'Thu', tempC: 25, condition: 'Windy' },
      { day: 'Fri', tempC: 28, condition: 'Sunny' }
    ]
  },
  DE: {
    city: 'Berlin, Germany',
    tempC: 18,
    condition: 'Partly Cloudy',
    humidity: 70,
    windSpeed: 16,
    uvIndex: 4,
    airQuality: 'Good (AQI 38)',
    forecast: [
      { day: 'Mon', tempC: 19, condition: 'Sunny' },
      { day: 'Tue', tempC: 17, condition: 'Rainy' },
      { day: 'Wed', tempC: 18, condition: 'Partly Cloudy' },
      { day: 'Thu', tempC: 20, condition: 'Sunny' },
      { day: 'Fri', tempC: 19, condition: 'Windy' }
    ]
  },
  FR: {
    city: 'Paris, France',
    tempC: 20,
    condition: 'Sunny',
    humidity: 62,
    windSpeed: 15,
    uvIndex: 6,
    airQuality: 'Good (AQI 42)',
    forecast: [
      { day: 'Mon', tempC: 21, condition: 'Sunny' },
      { day: 'Tue', tempC: 19, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 18, condition: 'Rainy' },
      { day: 'Thu', tempC: 22, condition: 'Sunny' },
      { day: 'Fri', tempC: 23, condition: 'Sunny' }
    ]
  },
  CA: {
    city: 'Ottawa / Toronto, Canada',
    tempC: 14,
    condition: 'Windy',
    humidity: 68,
    windSpeed: 22,
    uvIndex: 4,
    airQuality: 'Good (AQI 25)',
    forecast: [
      { day: 'Mon', tempC: 15, condition: 'Partly Cloudy' },
      { day: 'Tue', tempC: 13, condition: 'Rainy' },
      { day: 'Wed', tempC: 12, condition: 'Windy' },
      { day: 'Thu', tempC: 16, condition: 'Sunny' },
      { day: 'Fri', tempC: 17, condition: 'Sunny' }
    ]
  },
  BR: {
    city: 'Brasilia / Sao Paulo, Brazil',
    tempC: 29,
    condition: 'Thunderstorm',
    humidity: 78,
    windSpeed: 16,
    uvIndex: 10,
    airQuality: 'Moderate (AQI 55)',
    forecast: [
      { day: 'Mon', tempC: 28, condition: 'Thunderstorm' },
      { day: 'Tue', tempC: 30, condition: 'Sunny' },
      { day: 'Wed', tempC: 29, condition: 'Rainy' },
      { day: 'Thu', tempC: 31, condition: 'Sunny' },
      { day: 'Fri', tempC: 29, condition: 'Partly Cloudy' }
    ]
  }
};

export interface SevereWeatherAlert {
  isSevere: boolean;
  level: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  title: string;
  message: string;
}

export function checkSevereWeather(data: CountryWeatherData): SevereWeatherAlert | null {
  if (!data) return null;

  if (data.condition === 'Thunderstorm') {
    return {
      isSevere: true,
      level: 'CRITICAL',
      title: 'Thunderstorm Warning',
      message: `Severe thunderstorms with lightning & winds up to ${data.windSpeed} km/h reported in ${data.city}.`,
    };
  }

  if (data.tempC >= 38) {
    return {
      isSevere: true,
      level: 'CRITICAL',
      title: 'Extreme Heatwave Warning',
      message: `Temperatures reaching ${data.tempC}°C in ${data.city}. High heat exhaustion risk. Stay hydrated.`,
    };
  }

  if (data.tempC <= 0 || data.condition === 'Snowy') {
    return {
      isSevere: true,
      level: 'WARNING',
      title: 'Freezing Weather & Ice Alert',
      message: `Sub-zero temperatures or snowfall expected in ${data.city}. Road ice hazard in effect.`,
    };
  }

  if (data.windSpeed >= 20) {
    return {
      isSevere: true,
      level: 'WARNING',
      title: 'High Wind Warning',
      message: `Gale force wind gusts up to ${data.windSpeed} km/h detected across ${data.city}.`,
    };
  }


  if (
    data.airQuality.toLowerCase().includes('poor') ||
    data.airQuality.toLowerCase().includes('unhealthy') ||
    data.airQuality.toLowerCase().includes('hazardous')
  ) {
    return {
      isSevere: true,
      level: 'ADVISORY',
      title: 'Air Quality Hazard Warning',
      message: `Air Quality is ${data.airQuality} in ${data.city}. Limit outdoor physical activity.`,
    };
  }

  return null;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  activeCountryCode,
  onSelectCountry,
  className = ''
}) => {
  const [isFahrenheit, setIsFahrenheit] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [customCountry, setCustomCountry] = useState<string>(activeCountryCode);

  // Sync customCountry when prop changes
  React.useEffect(() => {
    setCustomCountry(activeCountryCode);
  }, [activeCountryCode]);

  const countryObj = COUNTRIES.find(c => c.code === customCountry) || { code: customCountry, name: 'Global Region' };
  
  // Get weather data or fallback generator
  const weatherData: CountryWeatherData = useMemo(() => {
    if (COUNTRY_WEATHER_DATABASE[customCountry]) {
      return COUNTRY_WEATHER_DATABASE[customCountry];
    }
    // Fallback dynamic generator for any country
    const hash = customCountry.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const tempC = 18 + (hash % 16); // 18°C to 33°C
    const conditions: ('Sunny' | 'Partly Cloudy' | 'Rainy' | 'Thunderstorm' | 'Windy' | 'Foggy')[] = ['Sunny', 'Partly Cloudy', 'Rainy', 'Windy', 'Foggy'];
    const condition = conditions[hash % conditions.length];
    return {
      city: `${countryObj.name} Capital Center`,
      tempC,
      condition,
      humidity: 50 + (hash % 35),
      windSpeed: 10 + (hash % 18),
      uvIndex: 4 + (hash % 6),
      airQuality: 'Good (AQI 35)',
      forecast: [
        { day: 'Mon', tempC: tempC, condition },
        { day: 'Tue', tempC: tempC + 1, condition: 'Sunny' },
        { day: 'Wed', tempC: tempC - 2, condition: 'Rainy' },
        { day: 'Thu', tempC: tempC + 2, condition: 'Partly Cloudy' },
        { day: 'Fri', tempC: tempC + 1, condition: 'Sunny' }
      ]
    };
  }, [customCountry, countryObj]);

  const severeAlert = useMemo(() => checkSevereWeather(weatherData), [weatherData]);

  const convertTemp = (c: number) => {
    if (isFahrenheit) {
      return Math.round((c * 9/5) + 32);
    }
    return c;
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const getWeatherIcon = (cond: string, className = "w-6 h-6") => {
    switch (cond) {
      case 'Sunny':
        return <Sun className={`${className} text-amber-500 animate-spin-slow`} />;
      case 'Partly Cloudy':
        return <CloudSun className={`${className} text-sky-400`} />;
      case 'Rainy':
        return <CloudRain className={`${className} text-blue-500`} />;
      case 'Thunderstorm':
        return <CloudLightning className={`${className} text-purple-500`} />;
      case 'Windy':
        return <Wind className={`${className} text-teal-500`} />;
      case 'Snowy':
        return <Snowflake className={`${className} text-cyan-300`} />;
      case 'Foggy':
        return <CloudFog className={`${className} text-zinc-400`} />;
      default:
        return <Cloud className={`${className} text-zinc-400`} />;
    }
  };

  const getConditionBg = (cond: string) => {
    switch (cond) {
      case 'Sunny':
        return 'from-amber-500/15 via-orange-500/10 to-transparent border-amber-500/30';
      case 'Rainy':
      case 'Thunderstorm':
        return 'from-blue-600/15 via-indigo-600/10 to-transparent border-blue-500/30';
      case 'Windy':
        return 'from-teal-500/15 via-cyan-600/10 to-transparent border-teal-500/30';
      default:
        return 'from-sky-500/15 via-indigo-500/10 to-transparent border-sky-500/30';
    }
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all duration-300 ${className}`}>
      {/* Decorative Header Gradient Banner */}
      <div className={`absolute top-0 inset-x-0 h-24 bg-gradient-to-r ${getConditionBg(weatherData.condition)} pointer-events-none`} />

      <div className="relative p-5 space-y-4">
        {/* Top Bar: Location & Country Switcher */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                  {countryObj.name} Weather
                </h4>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                  Live
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {weatherData.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Country Selector Dropdown */}
            <select
              value={customCountry}
              onChange={(e) => {
                setCustomCountry(e.target.value);
                if (onSelectCountry) onSelectCountry(e.target.value);
              }}
              className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 outline-none cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-750 transition"
              title="Select active country for weather"
            >
              {COUNTRIES.map((c) => (
                <option key={`weather-country-${c.code}`} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={`p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-750 transition ${isRefreshing ? 'animate-spin' : ''}`}
              title="Refresh weather conditions"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Severe Weather Alert Banner */}
        {severeAlert && (
          <div className={`p-3 rounded-xl flex items-start gap-2.5 text-xs border shadow-xs animate-in fade-in duration-200 ${
            severeAlert.level === 'CRITICAL'
              ? 'bg-red-500/15 border-red-500/40 text-red-700 dark:text-red-300'
              : severeAlert.level === 'WARNING'
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-300'
              : 'bg-orange-500/15 border-orange-500/40 text-orange-800 dark:text-orange-300'
          }`}>
            <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 animate-pulse ${
              severeAlert.level === 'CRITICAL'
                ? 'text-red-600 dark:text-red-400'
                : 'text-amber-600 dark:text-amber-400'
            }`} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-extrabold uppercase tracking-wide text-[10.5px]">
                  🚨 {severeAlert.title}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase ${
                  severeAlert.level === 'CRITICAL'
                    ? 'bg-red-600 text-white'
                    : 'bg-amber-600 text-white'
                }`}>
                  {severeAlert.level}
                </span>
              </div>
              <p className="text-[11px] font-medium leading-snug mt-0.5 opacity-90">
                {severeAlert.message}
              </p>
            </div>
          </div>
        )}

        {/* Main Weather Display */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 shadow-xs">
              {getWeatherIcon(weatherData.condition, "w-10 h-10")}
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-zinc-950 dark:text-white tracking-tight">
                  {convertTemp(weatherData.tempC)}°
                </span>
                <button
                  onClick={() => setIsFahrenheit(!isFahrenheit)}
                  className="text-xs font-bold text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition"
                >
                  {isFahrenheit ? 'F' : 'C'}
                </button>
              </div>
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-0.5">
                {weatherData.condition} • Feels like {convertTemp(weatherData.tempC + 1)}°
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-right text-[11px] text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center justify-end gap-1">
              <Droplets className="w-3 h-3 text-blue-500" />
              <span>Humidity: <strong className="text-zinc-800 dark:text-zinc-200">{weatherData.humidity}%</strong></span>
            </div>
            <div className="flex items-center justify-end gap-1">
              <Wind className="w-3 h-3 text-teal-500" />
              <span>Wind: <strong className="text-zinc-800 dark:text-zinc-200">{weatherData.windSpeed} km/h</strong></span>
            </div>
            <div className="flex items-center justify-end gap-1">
              <Sparkles className="w-3 h-3 text-emerald-500" />
              <span>{weatherData.airQuality}</span>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast Strip */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 mb-2">
            5-Day Broadcast Weather Outlook
          </div>
          <div className="grid grid-cols-5 gap-2">
            {weatherData.forecast.map((item, idx) => (
              <div 
                key={`forecast-${idx}`}
                className="flex flex-col items-center justify-center p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 text-center"
              >
                <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">{item.day}</span>
                <div className="my-1">
                  {getWeatherIcon(item.condition, "w-4 h-4")}
                </div>
                <span className="text-xs font-bold text-zinc-950 dark:text-white">
                  {convertTemp(item.tempC)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export interface NavbarWeatherReportProps {
  activeCountryCode?: string;
  onSelectCountry?: (countryCode: string) => void;
  onOpenLocationPopup?: (location?: string) => void;
  className?: string;
  popupDirection?: 'top' | 'bottom';
}

/**
 * Compact Weather Report designed specifically for the navigation bar with interactive popover
 */
export const NavbarWeatherReport: React.FC<NavbarWeatherReportProps> = ({
  activeCountryCode = 'IN',
  onSelectCountry,
  onOpenLocationPopup,
  className = '',
  popupDirection = 'bottom'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFahrenheit, setIsFahrenheit] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [customCountry, setCustomCountry] = useState<string>(activeCountryCode);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCustomCountry(activeCountryCode);
  }, [activeCountryCode]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const countryObj = COUNTRIES.find(c => c.code === customCountry) || { code: customCountry, name: 'India' };

  const weatherData: CountryWeatherData = useMemo(() => {
    if (COUNTRY_WEATHER_DATABASE[customCountry]) {
      return COUNTRY_WEATHER_DATABASE[customCountry];
    }
    const hash = customCountry.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const tempC = 18 + (hash % 16);
    const conditions: ('Sunny' | 'Partly Cloudy' | 'Rainy' | 'Thunderstorm' | 'Windy' | 'Foggy')[] = [
      'Sunny', 'Partly Cloudy', 'Rainy', 'Windy', 'Foggy'
    ];
    const condition = conditions[hash % conditions.length];
    return {
      city: `${countryObj.name} Capital Center`,
      tempC,
      condition,
      humidity: 50 + (hash % 35),
      windSpeed: 10 + (hash % 18),
      uvIndex: 4 + (hash % 6),
      airQuality: 'Good (AQI 35)',
      forecast: [
        { day: 'Mon', tempC: tempC, condition },
        { day: 'Tue', tempC: tempC + 1, condition: 'Sunny' },
        { day: 'Wed', tempC: tempC - 2, condition: 'Rainy' },
        { day: 'Thu', tempC: tempC + 2, condition: 'Partly Cloudy' },
        { day: 'Fri', tempC: tempC + 1, condition: 'Sunny' }
      ]
    };
  }, [customCountry, countryObj]);

  const severeAlert = useMemo(() => checkSevereWeather(weatherData), [weatherData]);

  const convertTemp = (c: number) => {
    if (isFahrenheit) {
      return Math.round((c * 9/5) + 32);
    }
    return c;
  };

  const handleRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const getWeatherIcon = (cond: string, iconClassName = "w-4.5 h-4.5") => {
    switch (cond) {
      case 'Sunny':
        return <Sun className={`${iconClassName} text-amber-500`} />;
      case 'Partly Cloudy':
        return <CloudSun className={`${iconClassName} text-sky-400`} />;
      case 'Rainy':
        return <CloudRain className={`${iconClassName} text-blue-500`} />;
      case 'Thunderstorm':
        return <CloudLightning className={`${iconClassName} text-purple-500`} />;
      case 'Windy':
        return <Wind className={`${iconClassName} text-teal-500`} />;
      case 'Snowy':
        return <Snowflake className={`${iconClassName} text-cyan-300`} />;
      case 'Foggy':
        return <CloudFog className={`${iconClassName} text-zinc-400`} />;
      default:
        return <Cloud className={`${iconClassName} text-zinc-400`} />;
    }
  };

  return (
    <div className={`relative ${className}`} ref={popoverRef}>
      {/* Navigation Bar Weather Trigger Button */}
      <button
        id="btn-header-weather-report"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-200 select-none cursor-pointer active:scale-95 shadow-xs ${
          isOpen
            ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 ring-2 ring-sky-500/20'
            : severeAlert
            ? 'border-red-400/80 dark:border-red-600/80 bg-red-50/90 dark:bg-red-950/60 text-red-800 dark:text-red-200 shadow-sm'
            : 'border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-600'
        }`}
        title={`Weather: ${weatherData.city} • ${convertTemp(weatherData.tempC)}°${isFahrenheit ? 'F' : 'C'} ${weatherData.condition}${severeAlert ? ` • 🚨 ${severeAlert.title}` : ''} (Click for full weather report)`}
        aria-expanded={isOpen}
      >
        {/* Animated / Static Condition Icon */}
        <span className="shrink-0">
          {getWeatherIcon(weatherData.condition, "w-[20.2px] h-[20.2px]")}
        </span>

        {/* Temperature */}
        <span className="font-extrabold text-zinc-950 dark:text-white tracking-tight">
          {convertTemp(weatherData.tempC)}°{isFahrenheit ? 'F' : 'C'}
        </span>

        {/* Condition label or severe alert badge */}
        {severeAlert ? (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600 text-white font-black text-[9.5px] uppercase tracking-wider animate-pulse shrink-0">
            <AlertCircle className="w-3 h-3 text-white shrink-0" />
            <span className="hidden sm:inline">{severeAlert.title}</span>
            <span className="sm:hidden">Alert</span>
          </span>
        ) : (
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <span className="opacity-50">•</span>
            <span className="truncate max-w-[80px]">{weatherData.condition}</span>
          </span>
        )}

        {/* Dropdown Chevron */}
        <ChevronDown className={`w-[20.2px] h-[20.2px] text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-sky-500' : ''}`} />
      </button>

      {/* Weather Report Popover Panel */}
      {isOpen && (
        <div 
          className={`absolute right-0 ${popupDirection === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'} w-80 sm:w-96 rounded-2xl bg-white/98 dark:bg-zinc-900/98 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-2xl z-50 overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800/80 animate-in fade-in zoom-in-95 duration-150 text-zinc-900 dark:text-white`}
          id="navbar-weather-report-dropdown"
        >
          {/* Header Bar */}
          <div className="p-4 bg-zinc-50/80 dark:bg-zinc-950/60 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    {countryObj.name}
                  </h4>
                  <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    Live
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {weatherData.city}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Country Selector */}
              <select
                value={customCountry}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomCountry(val);
                  if (onSelectCountry) onSelectCountry(val);
                }}
                className="text-[11px] font-medium px-2 py-1 rounded-lg bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 outline-none cursor-pointer hover:border-sky-500 transition"
                title="Select country for weather report"
              >
                {COUNTRIES.map((c) => (
                  <option key={`nav-weather-country-${c.code}`} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>

              {/* Refresh button */}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`p-1.5 rounded-lg bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:text-sky-500 transition ${isRefreshing ? 'animate-spin' : ''}`}
                title="Refresh live weather conditions"
              >
                <RefreshCw className="w-3 h-3" />
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition"
                title="Close weather report"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Current Weather Snapshot Hero */}
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 shadow-xs shrink-0">
                {getWeatherIcon(weatherData.condition, "w-8 h-8")}
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black text-zinc-950 dark:text-white tracking-tight">
                    {convertTemp(weatherData.tempC)}°
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsFahrenheit(!isFahrenheit)}
                    className="text-xs font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition"
                    title="Toggle °C / °F"
                  >
                    {isFahrenheit ? '°F' : '°C'}
                  </button>
                </div>
                <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mt-0.5">
                  {weatherData.condition} • Feels like {convertTemp(weatherData.tempC + 1)}°
                </p>
              </div>
            </div>

            {/* Quick Metrics Badge List */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-right text-[10px] text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center justify-end gap-1">
                <Droplets className="w-3 h-3 text-blue-500" />
                <span>Humidity: <strong className="text-zinc-800 dark:text-zinc-200">{weatherData.humidity}%</strong></span>
              </div>
              <div className="flex items-center justify-end gap-1">
                <Wind className="w-3 h-3 text-teal-500" />
                <span>Wind: <strong className="text-zinc-800 dark:text-zinc-200">{weatherData.windSpeed} km/h</strong></span>
              </div>
              <div className="flex items-center justify-end gap-1">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                <span className="truncate max-w-[85px]">{weatherData.airQuality}</span>
              </div>
            </div>
          </div>

          {/* 5-Day Outlook */}
          <div className="p-4 bg-zinc-50/50 dark:bg-zinc-950/30">
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 mb-2">
              <span>5-Day Weather Outlook</span>
              {onOpenLocationPopup && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenLocationPopup('weather');
                  }}
                  className="text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-0.5 normal-case font-bold"
                >
                  <span>Radar Maps</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {weatherData.forecast.map((item, idx) => (
                <div 
                  key={`nav-forecast-${idx}`}
                  className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-white dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 text-center"
                >
                  <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-300">{item.day}</span>
                  <div className="my-1">
                    {getWeatherIcon(item.condition, "w-4 h-4")}
                  </div>
                  <span className="text-[11px] font-bold text-zinc-950 dark:text-white">
                    {convertTemp(item.tempC)}°
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
