import React, { useEffect, useState, useRef } from "react";
import {
  FaMap,
  FaSpinner,
  FaCrosshairs,
  FaSearch,
  FaTimes,
  FaMapMarkerAlt,
} from "react-icons/fa";

const LocationSelector = ({ onLocationSelect, initialLocation = null }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const geocoderRef = useRef(null);
  const autocompleteServiceRef = useRef(null);
  const placesServiceRef = useRef(null);
  const searchInputRef = useRef(null);

  // Initialize map when opened
  useEffect(() => {
    if (!showMap) return;

    const loadGoogleMapsScript = () => {
      if (window.google && window.google.maps) {
        initMap();
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBG1dy6fawJE6oTlPH_Lsb7fm8I4DwdhhU&libraries=places&callback=initMap`;
      script.async = true;
      script.defer = true;

      window.initMap = initMap;

      script.onerror = () => {
        setLoading(false);
        setError("Failed to load Google Maps");
      };

      document.head.appendChild(script);
    };

    const initMap = () => {
      try {
        setLoading(true);

        // Default to a central location if no location is selected
        const defaultLocation = { lat: 27.7172, lng: 85.324 }; // Default to Kathmandu, Nepal
        const center = selectedLocation
          ? { lat: selectedLocation[0], lng: selectedLocation[1] }
          : defaultLocation;

        // Create map instance
        const mapInstance = new window.google.maps.Map(mapRef.current, {
          center,
          zoom: 15,
          mapTypeControl: true,
          fullscreenControl: true,
          streetViewControl: false,
          zoomControl: true,
        });

        mapInstanceRef.current = mapInstance;
        geocoderRef.current = new window.google.maps.Geocoder();
        autocompleteServiceRef.current =
          new window.google.maps.places.AutocompleteService();
        placesServiceRef.current = new window.google.maps.places.PlacesService(
          mapInstance,
        );

        // Create a draggable marker
        const marker = new window.google.maps.Marker({
          position: center,
          map: mapInstance,
          draggable: true,
          animation: window.google.maps.Animation.DROP,
          title: "Drag to set your exact location",
        });

        markerRef.current = marker;

        // Update coordinates when marker is dragged
        marker.addListener("dragend", () => {
          const position = marker.getPosition();
          const newLocation = [position.lat(), position.lng()];
          setSelectedLocation(newLocation);
          onLocationSelect(newLocation);

          // Get address for the selected location
          geocoderRef.current.geocode(
            { location: { lat: position.lat(), lng: position.lng() } },
            (results, status) => {
              if (status === "OK" && results[0]) {
                setSearchQuery(results[0].formatted_address);
              }
            },
          );
        });

        // Allow clicking on map to move marker
        mapInstance.addListener("click", (event) => {
          marker.setPosition(event.latLng);
          const newLocation = [event.latLng.lat(), event.latLng.lng()];
          setSelectedLocation(newLocation);
          onLocationSelect(newLocation);

          // Get address for the selected location
          geocoderRef.current.geocode(
            { location: { lat: event.latLng.lat(), lng: event.latLng.lng() } },
            (results, status) => {
              if (status === "OK" && results[0]) {
                setSearchQuery(results[0].formatted_address);
              }
            },
          );
        });

        // If we have an initial location, reverse geocode to get the address
        if (selectedLocation) {
          geocoderRef.current.geocode(
            {
              location: { lat: selectedLocation[0], lng: selectedLocation[1] },
            },
            (results, status) => {
              if (status === "OK" && results[0]) {
                setSearchQuery(results[0].formatted_address);
              }
            },
          );
        }

        setLoading(false);
      } catch (err) {
        setLoading(false);
        setError(`Error initializing map: ${err.message}`);
      }
    };

    loadGoogleMapsScript();

    // Cleanup function
    return () => {
      if (window.initMap) {
        window.initMap = undefined;
      }
    };
  }, [showMap, initialLocation, onLocationSelect]);

  // Function to handle search input changes and show autocomplete results
  const handleSearchInputChange = (e) => {
    const value = e.target.value;
    if (!geocoderRef.current) {
      setShowMap(true);
    }
    setSearchQuery(value);

    // Only search if we have at least 3 characters
    if (value.length < 3) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    if (autocompleteServiceRef.current) {
      setSearching(true);
      autocompleteServiceRef.current.getPlacePredictions(
        {
          input: value,
          types: ["geocode", "establishment"],
        },
        (predictions, status) => {
          setSearching(false);

          if (
            status === window.google.maps.places.PlacesServiceStatus.OK &&
            predictions
          ) {
            setSearchResults(predictions);
            setShowSearchResults(true);
          } else {
            setSearchResults([]);
          }
        },
      );
    }
  };

  // Function to handle search form submission
  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    if (!geocoderRef.current) {
      setShowMap(true);
    }

    setSearching(true);
    setShowSearchResults(false);

    geocoderRef.current.geocode({ address: searchQuery }, (results, status) => {
      setSearching(false);

      if (status === "OK" && results.length > 0) {
        // Use the first result to set the location
        const location = results[0].geometry.location;
        const newLocation = [location.lat(), location.lng()];

        setSelectedLocation(newLocation);
        onLocationSelect(newLocation);

        if (markerRef.current && mapInstanceRef.current) {
          markerRef.current.setPosition(location);
          mapInstanceRef.current.panTo(location);
          mapInstanceRef.current.setZoom(16);

          // Ensure the map is visible
          if (!showMap) {
            setShowMap(true);
          }
        }
      } else {
        setError("No locations found for your search");
        setTimeout(() => setError(null), 3000);
      }
    });
  };

  // Function to select a search result
  const selectSearchResult = (placeId, description) => {
    if (!placesServiceRef.current) return;

    setSearching(true);
    setShowSearchResults(false);
    setSearchQuery(description);

    placesServiceRef.current.getDetails(
      {
        placeId: placeId,
        fields: ["geometry", "formatted_address"],
      },
      (place, status) => {
        setSearching(false);

        if (
          status === window.google.maps.places.PlacesServiceStatus.OK &&
          place
        ) {
          const location = place.geometry.location;
          const newLocation = [location.lat(), location.lng()];

          setSelectedLocation(newLocation);
          onLocationSelect(newLocation);

          if (markerRef.current && mapInstanceRef.current) {
            markerRef.current.setPosition(location);
            mapInstanceRef.current.panTo(location);
            mapInstanceRef.current.setZoom(16);

            // Ensure the map is visible
            if (!showMap) {
              setShowMap(true);
            }
          }
        } else {
          setError("Could not find details for selected location");
          setTimeout(() => setError(null), 3000);
        }
      },
    );
  };

  // Function to get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = [latitude, longitude];

          setSelectedLocation(newLocation);
          onLocationSelect(newLocation);

          if (markerRef.current && mapInstanceRef.current) {
            const latLng = new window.google.maps.LatLng(latitude, longitude);
            markerRef.current.setPosition(latLng);
            mapInstanceRef.current.panTo(latLng);
            mapInstanceRef.current.setZoom(16);

            // Ensure the map is visible
            if (!showMap) {
              setShowMap(true);
            }
          }

          // Get address for the current location
          if (geocoderRef.current) {
            geocoderRef.current.geocode(
              { location: { lat: latitude, lng: longitude } },
              (results, status) => {
                if (status === "OK" && results[0]) {
                  setSearchQuery(results[0].formatted_address);
                }
                setLoading(false);
              },
            );
          } else {
            setLoading(false);
          }
        },
        (error) => {
          setLoading(false);
          setError(`Error getting location: ${error.message}`);
          setTimeout(() => setError(null), 3000);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    } else {
      setError("Geolocation is not supported by your browser");
      setTimeout(() => setError(null), 3000);
    }
  };

  // Function to toggle map display
  const toggleMap = () => {
    setShowMap((prev) => !prev);
  };

  // Close search results when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target) &&
        showSearchResults
      ) {
        setShowSearchResults(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSearchResults]);

  // Clear search
  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setShowSearchResults(false);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative" ref={searchInputRef}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchInputChange}
              placeholder="Search for a location or address"
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <FaTimes className="text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleSearch}
            className="p-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center min-w-[80px]"
            disabled={searching}
          >
            {searching ? (
              <FaSpinner className="animate-spin h-5 w-5" />
            ) : (
              "Search"
            )}
          </button>
        </div>

        {/* Search results dropdown */}
        {showSearchResults && searchResults.length > 0 && (
          <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((result) => (
              <button
                key={result.place_id}
                type="button"
                onClick={() =>
                  selectSearchResult(result.place_id, result.description)
                }
                className="flex items-start w-full p-3 text-left hover:bg-gray-50 focus:bg-gray-50 transition border-b border-gray-100 last:border-b-0"
              >
                <FaMapMarkerAlt className="text-indigo-500 mt-1 mr-2 flex-shrink-0" />
                <span className="text-gray-800">{result.description}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={getCurrentLocation}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors"
        >
          <FaCrosshairs size={16} />
          Use Current Location
        </button>
        <button
          type="button"
          onClick={toggleMap}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors"
        >
          <FaMap size={16} />
          {showMap ? "Hide Map" : "Show Map"}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Selected location display */}
      {selectedLocation && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-2">
          <FaMapMarkerAlt className="flex-shrink-0" />
          <div>
            <p className="font-medium">Selected Location</p>
            <p className="text-sm text-green-600">
              {searchQuery ||
                `${selectedLocation[0].toFixed(6)}, ${selectedLocation[1].toFixed(6)}`}
            </p>
          </div>
        </div>
      )}

      {/* Map container */}
      {showMap && (
        <div className="relative border border-gray-300 rounded-lg overflow-hidden h-64 md:h-80">
          {/* Loading state */}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-80 z-10">
              <div className="flex flex-col items-center text-indigo-600">
                <FaSpinner className="animate-spin h-8 w-8 mb-2" />
                <p className="font-medium">Loading map...</p>
              </div>
            </div>
          )}

          {/* Map element */}
          <div ref={mapRef} className="w-full h-full" />

          {/* Helper message */}
          <div className="absolute bottom-2 left-2 right-2 bg-white bg-opacity-90 rounded p-2 text-sm text-gray-700">
            Click on the map or drag the marker to set your exact location
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationSelector;
