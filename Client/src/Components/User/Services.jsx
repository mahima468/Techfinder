import axios from "axios";
import React, { useEffect, useState } from "react";
import { FaMapMarkerAlt } from "react-icons/fa";
import MapWithDriverPath from "../Map/Map";
import ServiceForm from "../ServiceForm";

import { Link } from "react-router-dom";
import { RiResetLeftFill } from "react-icons/ri";
import { useLocation } from "../Context/LocationContext";
import Loading2 from "../Home/Loading";

export default function Services() {
  const myLocation = useLocation();
  const [inputValue, setInputValue] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [taskLocation, setTaskLocation] = useState(null);

  const [serviceProviders, setServiceProviders] = useState([]);
  const [fiterProvider, setFiterProvider] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [Loading, setLoading] = useState(false);

  const handleViewMapClick = (location) => {
    const [lat, lng] = location.split(",");
    const parsedLocation = {
      latitude: lat.trim(),
      longitude: lng.trim(),
    };
    setTaskLocation(parsedLocation);
    setShowMap(true);
  };

  // Close map modal
  const handleCloseMap = () => {
    setShowMap(false);
    setTaskLocation(null);
  };
  const [filters, setFilters] = useState({
    services: "",
    sortBy: "Nearest",
    distance: 1000,
  });

  const uniqueCategories = [
    "House Cleaner",
    "Babysitter",
    "Carpenter",
    "Electrician",
    "Gardener",
    "Mechanic",
    "Other",
    "Plumber",
    "Painter",
  ];

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    if (!value) {
      handleFilterChange({
        target: {
          name: "services",
          value: "",
        },
      });
      return;
    }

    let closestMatch = uniqueCategories.find((category) =>
      category.toLowerCase().startsWith(value.toLowerCase()),
    );
    if (!closestMatch) {
      closestMatch = uniqueCategories.find((category) =>
        category.toLowerCase().includes(value.toLowerCase()),
      );
    }

    if (closestMatch) {
      handleFilterChange({
        target: {
          name: "services",
          value: closestMatch.toLowerCase(),
        },
      });
    }
  };

  useEffect(() => {
    handleFetchAllServiceProviders();
    console.log("location from context", myLocation);
  }, []);

  // fetch all service provider list
  const handleFetchAllServiceProviders = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await axios.get(
        "http://localhost:8000/serviceProvider/getAllProvider",
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        const allProviders = response.data.alluser.filter(
          (provider) => provider.verified,
        );
        setServiceProviders(allProviders);

        setFiterProvider(sortTasks(allProviders, filters.sortBy));
      }
    } catch (error) {
      console.error("Unable to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  // handle book click
  const handleBookClick = (id) => {
    setSelectedServiceId(id);
    setShowForm(true);
  };

  // hide register form
  const handleCancelClick = () => {
    setShowForm(false);
    setSelectedServiceId(null);
  };

  /// find distance between user and provider
  const haversineDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371; // Radius of Earth in kilometers
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };

  //distance change
  const handleDistanceChange = (e) => {
    // console.log(+e.target.value);
    const newDistance = +e.target.value;
    setFilters((prev) => ({ ...prev, distance: newDistance }));

    // serviceProviders, setServiceProviders
    // setFiterProvider((prev) => [
    //   ...serviceProviders.filter((e) => e.jobCategory == filters.services),
    // ]);

    setFiterProvider(
      serviceProviders.filter((provider) => {
        const [lat1, lng2] = provider.location.split(",");
        const A_lat = parseFloat(lat1);
        const A_long = parseFloat(lng2);
        return (
          (!filters.services || provider.jobCategory === filters.services) &&
          haversineDistance(myLocation.lat, myLocation.long, A_lat, A_long) <=
            newDistance
        );
      }),
    );
  };

  const sortTasks = (tasks, criteria) => {
    // console.log(tasks, criteria);
    return [...tasks].sort((a, b) => {
      const [lat1, lng2] = a.location.split(",");
      const [lat3, lng4] = b.location.split(",");

      const A_lat = parseFloat(lat1);
      const A_long = parseFloat(lng2);
      const B_lat = parseFloat(lat3);
      const B_long = parseFloat(lng4);

      // if (!a.location || !b.location) return 0;

      if (criteria === "Nearest") {
        return (
          haversineDistance(myLocation.lat, myLocation.long, A_lat, A_long) -
          haversineDistance(myLocation.lat, myLocation.long, B_lat, B_long)
        );
      } else if (criteria === "Farthest") {
        return (
          haversineDistance(myLocation.lat, myLocation.long, B_lat, B_long) -
          haversineDistance(myLocation.lat, myLocation.long, A_lat, A_lon)
        );
      } else if (criteria === "Price Low") {
        return a.salary - b.salary;
      } else if (criteria === "Price High") {
        return b.salary - a.salary;
      }
      return 0;
    });
  };

  const handleSortChange = (e) => {
    const newSortBy = e.target.value;
    setFilters((prev) => ({ ...prev, sortBy: newSortBy }));
    setFiterProvider(sortTasks(fiterProvider, newSortBy));
  };

  const handleFilter = (updatedFilters) => {
    setFiterProvider(serviceProviders);

    if (updatedFilters.services) {
      setFiterProvider((prev) => [
        ...prev.filter((e) => e.jobCategory == updatedFilters.services),
      ]);
    }
  };

  const handleFilterChange = (e) => {
    setFilters((prevFilters) => {
      const updatedFilters = {
        ...prevFilters,
        [e.target.name]: e.target.value,
      };

      handleFilter(updatedFilters);
      return updatedFilters;
    });
  };

  //formet the name
  function capitalizeWords(name) {
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // Capitalize first letter
      .join(" ");
  }

  const handleResetFilter = () => {
    setFiterProvider(serviceProviders);
    setFilters({ service: "", sortBy: "Nearest", distance: 1000 });
  };

  if (Loading) {
    return (
      <div>
        <Loading2 />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen relative">
      {/* Hero Section */}
      <div className="relative bg-indigo-600 text-white py-8 mb-8">
        {/* Decorative wave pattern */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1440 120"
            fill="#fcfdfd"
          >
            <path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"></path>
          </svg>
        </div>
        <div className="container mx-auto px-4 sm:px-8 lg:px-16 z-100">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Find Trusted Local Services
            </h1>
            <p className="text-lg text-indigo-100 mb-8">
              Connect with skilled professionals in your area ready to help
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <div className="flex items-center bg-white rounded-lg shadow-lg overflow-hidden">
                <input
                  type="text"
                  placeholder="What service are you looking for?"
                  className="flex-grow py-4 px-6 text-gray-600 focus:outline-none border-0 z-100"
                  value={inputValue}
                  onChange={handleInputChange}
                />
                <button className="bg-indigo-700 hover:bg-indigo-800 text-white px-6 py-4 transition-colors">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-7 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-8 lg:px-16 pb-16">
        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-wrap gap-6 justify-between">
            {/* Services Filter */}
            <div className="w-full sm:w-auto">
              <label
                className="block text-sm font-medium text-gray-700 mb-2"
                htmlFor="services"
              >
                Service Category
              </label>
              <div className="relative">
                <select
                  value={filters.services}
                  onChange={handleFilterChange}
                  className="appearance-none block w-full pl-4 pr-10 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  name="services"
                  id="services"
                >
                  <option value="">All Categories</option>
                  <option value="house cleaner">House Cleaner</option>
                  <option value="babysitter">Babysitter</option>
                  <option value="plumber">Plumber</option>
                  <option value="carpenter">Carpenter</option>
                  <option value="painter">Painter</option>
                  <option value="gardener">Gardener</option>
                  <option value="electrician">Electrician</option>
                  <option value="mechanic">Mechanic</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Sort Filter */}
            <div className="w-full sm:w-auto">
              <label
                className="block text-sm font-medium text-gray-700 mb-2"
                htmlFor="sortBy"
              >
                Sort By
              </label>
              <div className="relative">
                <select
                  value={filters.sortBy}
                  onChange={handleSortChange}
                  className="appearance-none block w-full pl-4 pr-10 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  name="sortBy"
                  id="sortBy"
                >
                  <option value="Nearest">Nearest</option>
                  <option value="Farthest">Farthest</option>
                  <option value="Price Low">Price: Low to High</option>
                  <option value="Price High">Price: High to Low</option>
                  <option value="Rating">Highest Rating</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Distance Filter */}
            <div className="w-full sm:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Distance Range
              </label>
              <div className="flex items-center space-x-4">
                {[5, 15, 30].map((distance, i) => (
                  <label
                    key={i}
                    className="flex items-center px-3 py-1 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all"
                  >
                    <input
                      type="radio"
                      name="distance"
                      id={`${distance}KM`}
                      value={distance}
                      checked={filters.distance === distance}
                      onChange={handleDistanceChange}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                    />

                    <span className="px-3 py-1.5">{distance} km</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Reset Button */}
            <div className="w-full sm:w-auto flex items-end">
              <button
                onClick={handleResetFilter}
                className="flex items-center justify-center bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-3 rounded-lg transition-colors"
              >
                <RiResetLeftFill className="mr-2" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {fiterProvider.length >= 1 ? (
          <>
            {/* Results Count */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Showing {fiterProvider.length} service providers
              </h2>
              <div className="text-sm text-gray-600">
                Your location: {myLocation.city || "Current Location"}
              </div>
            </div>

            {/* Service Cards Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {fiterProvider.map((serviceProvider) => {
                const [lat, lng] = serviceProvider.location.split(",");
                const latitude = parseFloat(lat);
                const longitude = parseFloat(lng);
                const distance = haversineDistance(
                  myLocation.lat,
                  myLocation.long,
                  latitude,
                  longitude,
                ).toFixed(1);

                return (
                  <div
                    key={serviceProvider._id}
                    className="border-2 bg-white rounded-xl overflow-hidden border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
                  >
                    {/* Provider Header */}
                    <div className="relative p-4 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full border-2 border-white overflow-hidden">
                          <img
                            className="w-full h-full object-cover"
                            src={serviceProvider.image}
                            alt={serviceProvider.name}
                          />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold">
                            {capitalizeWords(serviceProvider.name)}
                          </h3>
                          <div className="flex items-center mt-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 mr-1"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <span className="text-sm">{distance} km away</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Provider Content */}
                    <div className="p-4 flex-grow">
                      <div className="flex flex-col h-full">
                        <div>
                          <div className="mb-3 flex justify-between items-center">
                            <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                              {serviceProvider.jobCategory
                                .charAt(0)
                                .toUpperCase() +
                                serviceProvider.jobCategory.slice(1)}
                            </span>
                            <div
                              className="flex text-yellow-400"
                              aria-label={`Rating: ${serviceProvider.Rate} out of 5 stars`}
                            >
                              {"⭐".repeat(serviceProvider.Rate)}
                            </div>
                          </div>

                          <p className="mb-4 text-gray-600 line-clamp-3">
                            {serviceProvider.aboutYou}
                          </p>

                          <div className="mb-4">
                            <span className="block text-sm text-gray-500">
                              Contact
                            </span>
                            <span className="text-md text-gray-700">
                              {serviceProvider.mobile}
                            </span>
                          </div>
                          <div className="mb-4">
                            <span className="block text-sm text-gray-500">
                              Email
                            </span>
                            <span className="text-md text-gray-700">
                              {serviceProvider.email}
                            </span>
                          </div>
                          <div>
                            <span className="block text-sm text-gray-500">
                              Service Charge
                            </span>
                            <span className="text-lg font-semibold text-gray-800">
                              ₹{serviceProvider.salary}
                              {" /"}
                            </span>
                            <span className="text-sm font-semibold text-gray-800">
                              {serviceProvider.paymentType}
                            </span>
                          </div>
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                          <div className="flex space-x-2">
                            <button
                              onClick={() =>
                                handleViewMapClick(serviceProvider.location)
                              }
                              className="px-3 py-2 bg-green-600 rounded-lg bg-white border-2 border-indigo-600 flex items-center"
                            >
                              <FaMapMarkerAlt className="mr-1 text-indigo-600" />
                              <span>View</span>
                            </button>
                            <button
                              onClick={() =>
                                handleBookClick(serviceProvider._id)
                              }
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center"
                            >
                              Book Now
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 ml-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 5l7 7-7 7"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 mb-6 bg-red-100 rounded-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-800 mb-2">
              No Services Available
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              We couldn't find any service providers matching your criteria in
              your location. Try adjusting your filters or increasing the
              distance range.
            </p>
            <button
              onClick={handleResetFilter}
              className="mt-6 inline-flex items-center px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              <RiResetLeftFill className="mr-2" />
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Service Booking Modal */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="p-5">
            <ServiceForm
              serviceProviderId={selectedServiceId}
              onCancel={handleCancelClick}
            />
          </div>
        </div>
      )}
      {/* Map Modal */}
      {showMap && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <MapWithDriverPath
            myLocation={myLocation}
            taskLocation={taskLocation}
            handleCloseMap={handleCloseMap}
          />
        </div>
      )}
    </div>
  );
}
