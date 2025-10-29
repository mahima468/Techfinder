import axios from "axios";
import React, { useState } from "react";
import {
  MdCancel,
  MdLocationOn,
  MdOutlineDescription,
  MdTitle,
} from "react-icons/md";
import { BiTime, BiCalendar, BiImageAdd } from "react-icons/bi";
import { useMessage } from "../Components/Context/MessageContext";
import LocationSelector from "./Map/LocationSelector";

export default function ServiceForm({ serviceProviderId, onCancel }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: null,
    file: null,
    ProviderID: serviceProviderId,
  });

  const [error, setError] = useState("");
  const [btnText, setbtnText] = useState("Submit");
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  const { showMessage } = useMessage();

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      if (files.length > 0) {
        const file = files[0];

        if (!file.type.startsWith("image/")) {
          setError("Only image files are allowed!");
          return;
        }

        setFormData({ ...formData, file: file });
        setError("");
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Function to handle location selection from the LocationSelector component
  const handleLocationSelect = (locationArray) => {
    setFormData({
      ...formData,
      location: { latitude: locationArray[0], longitude: locationArray[1] },
    });
    setUseCurrentLocation(false);
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setbtnText("Submitting...");

    if (
      !formData.title ||
      !formData.description ||
      !formData.date ||
      !formData.time ||
      !formData.location ||
      !formData.file
    ) {
      setError("All fields are required.");
      setbtnText("Submit");
      return;
    }
    setError("");
    console.log("Form Submitted Data:", formData);

    console.log("Fetching service providers...");
    const token = localStorage.getItem("token");

    try {
      const response = await axios.post(
        "http://localhost:8000/services/NewService",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 201) {
        console.log(response.data);
        showMessage("success", "Request sent successfully");
        onCancel();
      }
    } catch (error) {
      console.error("Unable to fetch data", error);
      showMessage(
        "error",
        error.response?.data?.message || "Something went wrong",
      );
    } finally {
      setbtnText("Submit");
    }
  };

  return (
    <div className="oveflow-hidden fixed inset-0 flex items-center justify-center h-full px-4 py-12 bg-gray-900 bg-opacity-70 z-50">
      <div className="oveflow-hidden relative bg-white rounded-xl shadow-xl w-[90%] md:w-[550px] my-8">
        <div className="bg-gradient-to-r from-indigo-700 to-indigo-500 rounded-t-xl p-6 text-center relative">
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 p-1.5 bg-white bg-opacity-20 text-white rounded-full hover:bg-opacity-30 transition-all duration-300"
          >
            <MdCancel className="text-xl" />
          </button>
          <h1 className="text-2xl font-bold text-white">Registration Form</h1>
          <p className="mt-1 text-indigo-100 text-sm">
            Register your service here
          </p>
        </div>

        <div className="p-6 max-h-[83vh] overflow-y-auto">
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-center">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Service Title */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-medium">
                <MdTitle className="text-indigo-600 mr-2" />
                Service Title
              </label>
              <input
                type="text"
                name="title"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                placeholder="Enter service title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Service Description */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-medium">
                <MdOutlineDescription className="text-indigo-600 mr-2" />
                Service Description
              </label>
              <textarea
                name="description"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                placeholder="Provide a brief description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center text-gray-700 font-medium">
                  <BiCalendar className="text-indigo-600 mr-2" />
                  Select Date
                </label>
                <input
                  type="date"
                  name="date"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center text-gray-700 font-medium">
                  <BiTime className="text-indigo-600 mr-2" />
                  Select Time
                </label>
                <input
                  type="time"
                  name="time"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-medium">
                <MdLocationOn className="text-indigo-600 mr-2" />
                Service Location
              </label>

              <div className="flex flex-col space-y-4">
                <div className="mt-2">
                  <div className="text-sm text-gray-600 mb-2">
                    Or select location on map:
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <LocationSelector
                      onLocationSelect={handleLocationSelect}
                      initialLocation={formData.location}
                    />

                    {formData.location && (
                      <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm">
                        <div className="flex items-center">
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
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          {useCurrentLocation
                            ? "Using current location"
                            : "Location successfully set"}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-medium">
                <BiImageAdd className="text-indigo-600 mr-2" />
                Add Images
              </label>
              <div className="relative">
                <input
                  accept="image/*"
                  type="file"
                  name="file"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
                  onChange={handleChange}
                  required
                />
              </div>
              {formData.file && (
                <div className="mt-2 flex items-center">
                  <img
                    src={URL.createObjectURL(formData.file)}
                    alt="Preview"
                    className="h-16 w-16 object-cover rounded-md border border-gray-200"
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    {formData.file.name}
                  </span>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={btnText !== "Submit"}
                className="w-full py-3 text-white bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-lg hover:from-indigo-700 hover:to-indigo-600 transition-all duration-300 font-medium disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {btnText}
                {btnText === "Submitting..." && (
                  <svg
                    className="animate-spin ml-2 h-5 w-5 text-white inline-block"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
