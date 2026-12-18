export type AllergyKey = 'dairy'|'egg'|'wheat'|'soy'|'peanut'|'treeNut'|'fish'|'shellfish'|'sesame';
export type VenueType = 'restaurant'|'fuel_station'|'hotel'|'rest_stop'|'grocery'|'pharmacy';

export interface Place { label: string; lat: number; lon: number }

export interface Stop {
  id: string;
  name: string;
  type: VenueType;
  address: string;
  lat: number;
  lon: number;
  mile: number;        // miles into the trip
  offRouteMi: number;  // straight-line distance from the route
  detourMin: number;   // rough estimate, there and back
  etaMin: number;      // minutes after departure
  facilities: { changingTable?: boolean; highChair?: boolean; wheelchair?: boolean };
  dietOptions: AllergyKey[]; // allergens the place reports a free option for
  diet: { vegan?: boolean; vegetarian?: boolean; organic?: boolean };
  phone?: string;
  website?: string;
  openingHours?: string;
}

export interface StopsResponse {
  distanceMi: number;
  durationMin: number;
  stops: Stop[];
  partial: boolean;
}
