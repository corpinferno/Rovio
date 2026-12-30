import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import countriesAtlas from 'world-atlas/countries-110m.json';

const topology = countriesAtlas as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;

export const WORLD_COUNTRIES: FeatureCollection<Geometry> = feature(
  topology,
  topology.objects.countries
) as unknown as FeatureCollection<Geometry>;

export interface MapPalette {
  ocean: string;
  oceanDeep: string;
  graticule: string;
  land: string;
  landStroke: string;
  routeBase: string;
  routeActive: string;
  pinFill: string;
  pinVisited: string;
  pinText: string;
  labelBg: string;
  labelText: string;
  labelSub: string;
  majorCityDot: string;
  majorCityText: string;
  vehicleFill: string;
  vehicleStroke: string;
  scrim: string;
}

export const MAP_PALETTES: Record<'light' | 'dark', MapPalette> = {
  light: {
    ocean: '#DCE8F5',
    oceanDeep: '#C3D6EB',
    graticule: 'rgba(11, 29, 58, 0.09)',
    land: '#FFFFFF',
    landStroke: '#C5D3E4',
    routeBase: 'rgba(11, 29, 58, 0.24)',
    routeActive: '#F2542D',
    pinFill: '#FFFFFF',
    pinVisited: '#0B1D3A',
    pinText: '#0B1D3A',
    labelBg: 'rgba(255, 255, 255, 0.95)',
    labelText: '#0B1D3A',
    labelSub: '#4D607D',
    majorCityDot: 'rgba(11, 29, 58, 0.4)',
    majorCityText: 'rgba(11, 29, 58, 0.68)',
    vehicleFill: '#F2542D',
    vehicleStroke: '#FFFFFF',
    scrim: 'rgba(8, 22, 44, 0.86)',
  },
  dark: {
    ocean: '#09182E',
    oceanDeep: '#050E1C',
    graticule: 'rgba(148, 184, 232, 0.09)',
    land: '#152C4D',
    landStroke: '#294978',
    routeBase: 'rgba(255, 107, 61, 0.26)',
    routeActive: '#FF6B3D',
    pinFill: '#102442',
    pinVisited: '#FF6B3D',
    pinText: '#F0F5FC',
    labelBg: 'rgba(9, 22, 43, 0.94)',
    labelText: '#F2F6FC',
    labelSub: '#A3B8D6',
    majorCityDot: 'rgba(182, 206, 238, 0.48)',
    majorCityText: 'rgba(206, 223, 246, 0.72)',
    vehicleFill: '#FF6B3D',
    vehicleStroke: '#071324',
    scrim: 'rgba(5, 14, 28, 0.9)',
  },
};
