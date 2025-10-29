import axios from "axios";
import React, { useEffect, useState } from "react";
import { FaMapMarkerAlt, FaCheck, FaTimes } from "react-icons/fa";
import MapWithDriverPath from "../Map/Map";
import { RiResetLeftFill } from "react-icons/ri";
import { useLocation } from "../Context/LocationContext";
import Loading2 from "../Home/Loading";

export default function AdminDashboard() {
  const myLocation = useLocation();
  const [inputValue, setInputValue] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [taskLocation, setTaskLocation] = useState(null);

  const [serviceProviders, setServiceProviders] = useState([]);
  const [filterProviders, setFilterProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState({});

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
    sortBy: "Newest",
    verificationStatus: "all",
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
  }, []);

  // fetch all service provider list including unverified ones
  const handleFetchAllServiceProviders = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await axios.get(
        "http://localhost:8000/serviceProvider/getAllProvider",
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        // Get all providers - we don't filter by verified status here
        const allProviders = response.data.alluser;
        setServiceProviders(allProviders);
        setFilterProviders(sortProviders(allProviders, filters.sortBy));
      }
    } catch (error) {
      console.error("Unable to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle verification status
  const handleToggleVerification = async (providerId, currentStatus) => {
    const token = localStorage.getItem("token");
    setUpdateLoading((prev) => ({ ...prev, [providerId]: true }));

    try {
      const response = await axios.put(
        "http://localhost:8000/serviceProvider/verifyProvider",
        {
          providerId: providerId,
          verificationStatus: !currentStatus,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        // Update the local state
        const updatedProviders = serviceProviders.map((provider) =>
          provider._id === providerId
            ? { ...provider, verified: !currentStatus }
            : provider,
        );
        setServiceProviders(updatedProviders);
        setFilterProviders(
          sortProviders(
            updatedProviders.filter((provider) => {
              if (filters.verificationStatus === "verified")
                return provider.verified;
              if (filters.verificationStatus === "unverified")
                return !provider.verified;
              return true; // "all" case
            }),
            filters.sortBy,
          ),
        );
      }
    } catch (error) {
      console.error("Error updating verification status", error);
    } finally {
      setUpdateLoading((prev) => ({ ...prev, [providerId]: false }));
    }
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

  const sortProviders = (providers, criteria) => {
    return [...providers].sort((a, b) => {
      // For location-based sorting
      if (criteria === "Nearest" || criteria === "Farthest") {
        const [lat1, lng2] = a.location?.split(",") || ["0", "0"];
        const [lat3, lng4] = b.location?.split(",") || ["0", "0"];

        const A_lat = parseFloat(lat1);
        const A_long = parseFloat(lng2);
        const B_lat = parseFloat(lat3);
        const B_long = parseFloat(lng4);

        if (criteria === "Nearest") {
          return (
            haversineDistance(myLocation.lat, myLocation.long, A_lat, A_long) -
            haversineDistance(myLocation.lat, myLocation.long, B_lat, B_long)
          );
        } else if (criteria === "Farthest") {
          return (
            haversineDistance(myLocation.lat, myLocation.long, B_lat, B_long) -
            haversineDistance(myLocation.lat, myLocation.long, A_lat, A_long)
          );
        }
      }
      // For price-based sorting
      else if (criteria === "Price Low") {
        return a.salary - b.salary;
      } else if (criteria === "Price High") {
        return b.salary - a.salary;
      }
      // For date-based sorting (newest/oldest)
      else if (criteria === "Newest") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      } else if (criteria === "Oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      return 0;
    });
  };

  const handleSortChange = (e) => {
    const newSortBy = e.target.value;
    setFilters((prev) => ({ ...prev, sortBy: newSortBy }));
    setFilterProviders(sortProviders(filterProviders, newSortBy));
  };

  const handleVerificationFilterChange = (e) => {
    const status = e.target.value;
    setFilters((prev) => ({ ...prev, verificationStatus: status }));

    let filtered = [...serviceProviders];

    // Apply category filter if present
    if (filters.services) {
      filtered = filtered.filter(
        (provider) => provider.jobCategory === filters.services,
      );
    }

    // Apply verification status filter
    if (status === "verified") {
      filtered = filtered.filter((provider) => provider.verified);
    } else if (status === "unverified") {
      filtered = filtered.filter((provider) => !provider.verified);
    }

    setFilterProviders(sortProviders(filtered, filters.sortBy));
  };

  const handleFilter = (updatedFilters) => {
    let filtered = [...serviceProviders];

    // Apply service category filter
    if (updatedFilters.services) {
      filtered = filtered.filter(
        (provider) => provider.jobCategory === updatedFilters.services,
      );
    }

    // Apply verification status filter
    if (updatedFilters.verificationStatus === "verified") {
      filtered = filtered.filter((provider) => provider.verified);
    } else if (updatedFilters.verificationStatus === "unverified") {
      filtered = filtered.filter((provider) => !provider.verified);
    }

    setFilterProviders(sortProviders(filtered, updatedFilters.sortBy));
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

  //format the name
  function capitalizeWords(name) {
    if (!name) return "";
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  const handleResetFilter = () => {
    setFilterProviders(serviceProviders);
    setFilters({ services: "", sortBy: "Newest", verificationStatus: "all" });
    setInputValue("");
  };

  if (loading) {
    return (
      <div>
        <Loading2 />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen relative">
      {/* Admin Dashboard Header */}
      <div className="relative bg-gray-800 text-white py-8 mb-8">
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
              Admin Dashboard
            </h1>
            <p className="text-lg text-gray-300 mb-8">
              Manage and verify service providers
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <div className="flex items-center bg-white rounded-lg shadow-lg overflow-hidden">
                <input
                  type="text"
                  placeholder="Search by service category"
                  className="flex-grow py-4 px-6 text-gray-600 focus:outline-none border-0 z-100"
                  value={inputValue}
                  onChange={handleInputChange}
                />
                <button className="bg-gray-700 hover:bg-gray-800 text-white px-6 py-4 transition-colors">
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
                  className="appearance-none block w-full pl-4 pr-10 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
                  name="services"
                  id="services"
                >
                  <option value="">All Categories</option>
                  <option value="babysitter">Babysitter</option>
                  <option value="plumber">Plumber</option>
                  <option value="carpenter">Carpenter</option>
                  <option value="painter">Painter</option>
                  <option value="house cleaner">House Cleaner</option>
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
                  className="appearance-none block w-full pl-4 pr-10 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
                  name="sortBy"
                  id="sortBy"
                >
                  <option value="Newest">Newest</option>
                  <option value="Oldest">Oldest</option>
                  <option value="Nearest">Nearest</option>
                  <option value="Price Low">Price: Low to High</option>
                  <option value="Price High">Price: High to Low</option>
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

            {/* Verification Status Filter */}
            <div className="w-full sm:w-auto">
              <label
                className="block text-sm font-medium text-gray-700 mb-2"
                htmlFor="verificationStatus"
              >
                Verification Status
              </label>
              <div className="relative">
                <select
                  value={filters.verificationStatus}
                  onChange={handleVerificationFilterChange}
                  className="appearance-none block w-full pl-4 pr-10 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
                  name="verificationStatus"
                  id="verificationStatus"
                >
                  <option value="all">All Providers</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Unverified Only</option>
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
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Showing {filterProviders.length} service providers
          </h2>
          <div className="text-sm text-gray-600">
            Admin Management Dashboard
          </div>
        </div>

        {/* Service Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filterProviders.map((serviceProvider) => {
            const [lat, lng] = serviceProvider.location?.split(",") || [
              "0",
              "0",
            ];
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
                className={`bg-white rounded-xl overflow-hidden border shadow-md hover:shadow-xl transition-all duration-300 ${
                  serviceProvider.verified
                    ? "border-green-200"
                    : "border-red-200"
                }`}
              >
                {/* Provider Header */}
                <div
                  className={`relative p-4 text-white ${
                    serviceProvider.verified
                      ? "bg-gradient-to-r from-green-600 to-green-800"
                      : "bg-gradient-to-r from-orange-500 to-red-700"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full border-2 border-white overflow-hidden">
                      <img
                        className="w-full h-full object-cover"
                        src={
                          serviceProvider.image ||
                          "https://via.placeholder.com/150"
                        }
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
                    <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-white text-sm">
                      <span
                        className={
                          serviceProvider.verified
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {serviceProvider.verified ? "Verified" : "Unverified"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Provider Content */}
                <div className="p-4">
                  <div className="mb-3 flex justify-between items-center">
                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      {serviceProvider.jobCategory?.charAt(0).toUpperCase() +
                        serviceProvider.jobCategory?.slice(1) ||
                        "Not specified"}
                    </span>
                    <div
                      className="flex text-yellow-400"
                      aria-label={`Rating: ${serviceProvider.Rate || 0} out of 5 stars`}
                    >
                      {"⭐".repeat(serviceProvider.Rate || 0)}
                    </div>
                  </div>

                  <p className="mb-4 text-gray-600 line-clamp-3">
                    {serviceProvider.aboutYou || "No description provided."}
                  </p>

                  <div className="mb-4">
                    <span className="block text-sm text-gray-500">Contact</span>
                    <span className="text-md text-gray-700">
                      {serviceProvider.mobile}
                    </span>
                  </div>
                  <div className="mb-4">
                    <span className="block text-sm text-gray-500">Email</span>
                    <span className="text-md text-gray-700">
                      {serviceProvider.email}
                    </span>
                  </div>

                  <div>
                    <span className="block text-sm text-gray-500">
                      Service Charge
                    </span>
                    <span className="text-lg font-semibold text-gray-800">
                      ₹{serviceProvider.salary || "Not specified"}
                      {serviceProvider.paymentType ? " /" : ""}
                    </span>
                    <span className="text-sm font-semibold text-gray-800">
                      {serviceProvider.paymentType || ""}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-4 border-t border-gray-100">
                    <div className="flex space-x-2">
                      {serviceProvider.location && (
                        <button
                          onClick={() =>
                            handleViewMapClick(serviceProvider.location)
                          }
                          className="px-3 py-2 bg-green-600 rounded-lg bg-white border-2 border-gray-600 flex items-center"
                        >
                          <FaMapMarkerAlt className="mr-1 text-gray-600" />
                          <span>View Map</span>
                        </button>
                      )}

                      <button
                        onClick={() =>
                          handleToggleVerification(
                            serviceProvider._id,
                            serviceProvider.verified,
                          )
                        }
                        disabled={updateLoading[serviceProvider._id]}
                        className={`px-4 py-2 text-white rounded-lg transition-colors flex items-center ${
                          serviceProvider.verified
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-green-600 hover:bg-green-700"
                        } ${updateLoading[serviceProvider._id] ? "opacity-70 cursor-not-allowed" : ""}`}
                      >
                        {updateLoading[serviceProvider._id] ? (
                          <span>Processing...</span>
                        ) : (
                          <>
                            {serviceProvider.verified ? (
                              <>
                                <FaTimes className="mr-1" />
                                <span>Unverify</span>
                              </>
                            ) : (
                              <>
                                <FaCheck className="mr-1" />
                                <span>Verify</span>
                              </>
                            )}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filterProviders.length === 0 && (
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">
              No service providers found matching your filters.
            </p>
          </div>
        )}
      </div>

      {showMap && taskLocation && (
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
