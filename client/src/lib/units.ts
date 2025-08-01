// Unit conversion utilities based on user location
export type UnitSystem = 'metric' | 'imperial';

// Countries that primarily use imperial system
const IMPERIAL_COUNTRIES = [
  'US', 'USA', 'United States',
  'LR', 'Liberia', 
  'MM', 'Myanmar', 'Burma'
];

// Detect unit system based on user's location
export function getUnitSystemFromLocation(location?: string): UnitSystem {
  if (!location) return 'metric'; // Default to metric
  
  const locationUpper = location.toUpperCase();
  
  // Check if location contains imperial country names
  const isImperial = IMPERIAL_COUNTRIES.some(country => 
    locationUpper.includes(country.toUpperCase())
  );
  
  return isImperial ? 'imperial' : 'metric';
}

// Detect unit system from browser locale
export function getUnitSystemFromLocale(): UnitSystem {
  if (typeof navigator === 'undefined') return 'metric';
  
  const locale = navigator.language || 'en-US';
  const country = locale.split('-')[1];
  
  if (country === 'US') return 'imperial';
  return 'metric';
}

// Temperature conversions
export function convertTemperature(celsius: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round((celsius * 9/5) + 32);
  }
  return Math.round(celsius);
}

export function getTemperatureUnit(system: UnitSystem): string {
  return system === 'imperial' ? '°F' : '°C';
}

// Distance conversions
export function convertDistance(kilometers: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round(kilometers * 0.621371 * 10) / 10; // Convert to miles
  }
  return kilometers;
}

export function getDistanceUnit(system: UnitSystem): string {
  return system === 'imperial' ? 'mi' : 'km';
}

// Precipitation conversions
export function convertPrecipitation(millimeters: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round(millimeters * 0.0393701 * 100) / 100; // Convert to inches
  }
  return millimeters;
}

export function getPrecipitationUnit(system: UnitSystem): string {
  return system === 'imperial' ? 'in' : 'mm';
}

// Wind speed conversions
export function convertWindSpeed(kmh: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round(kmh * 0.621371 * 10) / 10; // Convert to mph
  }
  return kmh;
}

export function getWindSpeedUnit(system: UnitSystem): string {
  return system === 'imperial' ? 'mph' : 'km/h';
}

// Area conversions (for farming)
export function convertArea(hectares: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round(hectares * 2.47105 * 100) / 100; // Convert to acres
  }
  return hectares;
}

export function getAreaUnit(system: UnitSystem): string {
  return system === 'imperial' ? 'acres' : 'hectares';
}

// Weight conversions
export function convertWeight(kilograms: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round(kilograms * 2.20462 * 10) / 10; // Convert to pounds
  }
  return kilograms;
}

export function getWeightUnit(system: UnitSystem): string {
  return system === 'imperial' ? 'lbs' : 'kg';
}

// Volume conversions (for irrigation, chemicals)
export function convertVolume(liters: number, targetSystem: UnitSystem): number {
  if (targetSystem === 'imperial') {
    return Math.round(liters * 0.264172 * 100) / 100; // Convert to gallons
  }
  return liters;
}

export function getVolumeUnit(system: UnitSystem): string {
  return system === 'imperial' ? 'gal' : 'L';
}

// Format number with appropriate units
export function formatWithUnits(
  value: number, 
  type: 'temperature' | 'distance' | 'precipitation' | 'windSpeed' | 'area' | 'weight' | 'volume',
  system: UnitSystem
): string {
  let convertedValue: number;
  let unit: string;
  
  switch (type) {
    case 'temperature':
      convertedValue = convertTemperature(value, system);
      unit = getTemperatureUnit(system);
      break;
    case 'distance':
      convertedValue = convertDistance(value, system);
      unit = getDistanceUnit(system);
      break;
    case 'precipitation':
      convertedValue = convertPrecipitation(value, system);
      unit = getPrecipitationUnit(system);
      break;
    case 'windSpeed':
      convertedValue = convertWindSpeed(value, system);
      unit = getWindSpeedUnit(system);
      break;
    case 'area':
      convertedValue = convertArea(value, system);
      unit = getAreaUnit(system);
      break;
    case 'weight':
      convertedValue = convertWeight(value, system);
      unit = getWeightUnit(system);
      break;
    case 'volume':
      convertedValue = convertVolume(value, system);
      unit = getVolumeUnit(system);
      break;
    default:
      return `${value}`;
  }
  
  return `${convertedValue}${unit}`;
}