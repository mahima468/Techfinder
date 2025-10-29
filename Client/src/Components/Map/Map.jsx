import React, { useEffect, useState, useRef } from "react";
import {
  FaTimes,
  FaMapMarkedAlt,
  FaMap,
  FaSpinner,
  FaExternalLinkAlt,
} from "react-icons/fa";

const MapWithDriverPath = ({ myLocation, taskLocation, handleCloseMap }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Check if locations are valid
  const isValidLocation = (location) => {
    if (!location) return false;

    // For myLocation format
    if (location.hasOwnProperty("lat") && location.hasOwnProperty("long")) {
      return !isNaN(location.lat) && !isNaN(location.long);
    }

    // For taskLocation format
    if (
      location.hasOwnProperty("latitude") &&
      location.hasOwnProperty("longitude")
    ) {
      return (
        !isNaN(Number(location.latitude)) && !isNaN(Number(location.longitude))
      );
    }

    return false;
  };

  // Function to open route in Google Maps
  const openInGoogleMaps = () => {
    if (isValidLocation(myLocation) && isValidLocation(taskLocation)) {
      const origin = `${myLocation.lat},${myLocation.long}`;
      const destination = `${taskLocation.latitude},${taskLocation.longitude}`;
      const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
      window.open(url, "_blank");
    }
  };

  useEffect(() => {
    // Verify locations are valid
    if (!isValidLocation(myLocation) || !isValidLocation(taskLocation)) {
      setLoading(false);
      setError("Invalid location data provided");
      return;
    }

    // Prepare API key properly
    const apiKey = "AIzaSyBG1dy6fawJE6oTlPH_Lsb7fm8I4DwdhhU";

    const loadGoogleMapsScript = () => {
      if (window.google && window.google.maps) {
        initMap();
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`;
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
        // Convert location formats to consistent format
        const origin = {
          lat: parseFloat(myLocation.lat),
          lng: parseFloat(myLocation.long),
        };

        const destination = {
          lat: parseFloat(taskLocation.latitude),
          lng: parseFloat(taskLocation.longitude),
        };

        // Create map instance
        const mapInstance = new window.google.maps.Map(mapRef.current, {
          center: origin,
          zoom: 12,
          mapTypeControl: true,
          fullscreenControl: true,
          streetViewControl: false,
          zoomControl: true,
          mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        });

        mapInstanceRef.current = mapInstance;

        // Create markers
        new window.google.maps.Marker({
          position: origin,
          map: mapInstance,
          title: "Your Location",
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#4285F4",
            fillOpacity: 1,
            strokeColor: "#FFFFFF",
            strokeWeight: 2,
          },
        });

        new window.google.maps.Marker({
          position: destination,
          map: mapInstance,
          title: "Destination",
          animation: window.google.maps.Animation.DROP,
        });

        // Get directions
        const directionsService = new window.google.maps.DirectionsService();
        const directionsRenderer = new window.google.maps.DirectionsRenderer({
          map: mapInstance,
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: "#4285F4",
            strokeWeight: 5,
            strokeOpacity: 0.8,
          },
        });

        directionsService.route(
          {
            origin: origin,
            destination: destination,
            travelMode: window.google.maps.TravelMode.DRIVING,
            provideRouteAlternatives: false,
          },
          (result, status) => {
            setLoading(false);

            if (status === window.google.maps.DirectionsStatus.OK) {
              directionsRenderer.setDirections(result);

              // Extract and set route information
              const route = result.routes[0];
              if (route && route.legs && route.legs[0]) {
                setRouteInfo({
                  distance: route.legs[0].distance.text,
                  duration: route.legs[0].duration.text,
                });
              }

              // Fit the map to show the entire route
              const bounds = new window.google.maps.LatLngBounds();
              bounds.extend(origin);
              bounds.extend(destination);
              mapInstance.fitBounds(bounds);
            } else {
              setError(`Directions request failed: ${status}`);
            }
          },
        );
      } catch (err) {
        setLoading(false);
        setError(`Error initializing map: ${err.message}`);
      }
    };

    loadGoogleMapsScript();

    // Cleanup function
    return () => {
      // Remove the global initMap function
      if (window.initMap) {
        window.initMap = undefined;
      }
    };
  }, [myLocation, taskLocation]);

  // Function to recenter the map
  const handleRecenterMap = () => {
    if (
      mapInstanceRef.current &&
      isValidLocation(myLocation) &&
      isValidLocation(taskLocation)
    ) {
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend({
        lat: parseFloat(myLocation.lat),
        lng: parseFloat(myLocation.long),
      });
      bounds.extend({
        lat: parseFloat(taskLocation.latitude),
        lng: parseFloat(taskLocation.longitude),
      });
      mapInstanceRef.current.fitBounds(bounds);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-indigo-600 text-white">
          <h2 className="text-lg font-medium flex items-center">
            <FaMap className="mr-2" size={20} />
            Route Map
          </h2>
          <button
            onClick={handleCloseMap}
            className="p-1 rounded-full hover:bg-indigo-700 transition-colors"
            aria-label="Close map"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Map container */}
        <div className="relative">
          {/* Loading state */}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-80 z-10">
              <div className="flex flex-col items-center text-blue-600">
                <FaSpinner className="animate-spin h-8 w-8 mb-2" />
                <p className="font-medium">Loading map...</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
              <div className="bg-white p-4 rounded-lg shadow text-center max-w-xs">
                <p className="text-red-500 font-medium mb-2">Error</p>
                <p className="text-gray-700">{error}</p>
                <button
                  onClick={handleCloseMap}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Map element */}
          <div ref={mapRef} className="w-full h-64 md:h-80" />

          {/* Route info footer */}
          {routeInfo && (
            <div className="bg-gray-50 p-4 border-t">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <div className="flex items-center text-gray-700 mb-1">
                    <span className="font-medium mr-2">Distance:</span>
                    {routeInfo.distance}
                  </div>
                  <div className="flex items-center text-gray-700">
                    <span className="font-medium mr-2">Duration:</span>
                    {routeInfo.duration}
                  </div>
                </div>
                <button
                  onClick={handleRecenterMap}
                  className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors"
                  aria-label="Recenter map"
                  title="Recenter map"
                >
                  <FaMapMarkedAlt size={16} />
                </button>
              </div>

              {/* New Google Maps button */}
              <button
                onClick={openInGoogleMaps}
                className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded flex items-center justify-center transition-colors"
              >
                <FaExternalLinkAlt className="mr-2" size={14} />
                Open in Google Maps
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapWithDriverPath;
