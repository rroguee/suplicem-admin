'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLoadScript } from '@react-google-maps/api';
import type { Libraries } from '@react-google-maps/api';

const libraries: Libraries = ['places'];
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

interface AddressSuggestion {
  placeId: string;
  description: string;
  rawPrediction?: google.maps.places.PlacePrediction;
}

interface AddressPickerProps {
  initialValue?: string;
  onPlaceSelected: (data: {
    placeId: string;
    description: string;
    latitude: number;
    longitude: number;
  }) => void;
}

export default function AddressPicker({ onPlaceSelected, initialValue = '' }: AddressPickerProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: API_KEY,
    libraries,
  });

  const [query, setQuery] = useState<string>(initialValue);
  const [results, setResults] = useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const fetchSuggestions = async (text: string) => {
    if (!isLoaded || !window.google?.maps?.places) {
      return;
    }

    setLoading(true);
    try {
      const placesLib = window.google.maps.places;

      if (placesLib.AutocompleteSuggestion?.fetchAutocompleteSuggestions) {
        const response = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: text,
          includedRegionCodes: ['do'],
        });

        const mappedSuggestions: AddressSuggestion[] = (response.suggestions || []).flatMap((suggestion) => {
          const prediction = suggestion.placePrediction;
          if (!prediction) return [];
          return [{
            placeId: prediction.placeId,
            description: prediction.text?.toString() || '',
            rawPrediction: prediction,
          }];
        });

        setResults(mappedSuggestions);
      } else {
        setResults([]);
      }
    } catch (err) {
      console.error('Error buscando sugerencias con Places (New):', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (text.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions(text);
    }, 300);
  };

  const handleSelect = async (item: AddressSuggestion) => {
    setResults([]);
    setQuery(item.description);

    try {
      let lat = 0;
      let lng = 0;
      let finalAddress = item.description;

      if (item.rawPrediction?.toPlace) {
        const place = item.rawPrediction.toPlace();
        await place.fetchFields({
          fields: ['formattedAddress', 'location'],
        });

        if (place.location) {
          const location = place.location as unknown as {
            lat: number | (() => number);
            lng: number | (() => number);
          };
          lat = typeof location.lat === 'function' ? location.lat() : Number(location.lat);
          lng = typeof location.lng === 'function' ? location.lng() : Number(location.lng);
        }
        if (place.formattedAddress) {
          finalAddress = place.formattedAddress;
        }
      }

      onPlaceSelected({
        placeId: item.placeId,
        description: finalAddress,
        latitude: lat,
        longitude: lng,
      });
    } catch (err) {
      console.error('Error obteniendo coordenadas de lugar con Places (New):', err);
      onPlaceSelected({
        placeId: item.placeId,
        description: item.description,
        latitude: 0,
        longitude: 0,
      });
    }
  };

  return (
    <div className="mb-4 relative">
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Buscar dirección en República Dominicana"
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
      />

      {loading && (
        <div className="flex justify-center mt-2">
          <div className="w-4 h-4 rounded-full animate-spin border-2 border-solid border-orange-500 border-t-transparent"></div>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="absolute left-0 right-0 mt-1 bg-white dark:bg-gray-700 rounded-md border border-gray-300 dark:border-gray-600 shadow-md max-h-48 overflow-y-auto z-50">
          {results.map((item) => (
            <button
              key={item.placeId}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left p-3 hover:bg-gray-100 dark:hover:bg-gray-600 border-b border-gray-200 dark:border-gray-600 last:border-b-0 focus:outline-none"
            >
              <p className="text-gray-900 dark:text-white text-sm">
                {item.description}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
