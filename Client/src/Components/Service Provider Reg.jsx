import axios from "axios";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMessage } from "../Components/Context/MessageContext";
import LocationSelector from "./Map/LocationSelector";

export default function ServiceProviderReg() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showMessage } = useMessage();
  const { email, password, name, role, mobile } = location.state || {};
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [btnText, setBtnText] = useState("Submit");
  const [formData, setFormData] = useState({
    name: name,
    email: email,
    password: password,
    mobile: mobile,
    role: role,
    image: null,
    DoB: "",
    aboutYou: "",
    jobCategory: "",
    salary: "",
    workDescription: "",
    gender: "",
    preferenceDistance: "",
    paymentType: "",
    location: null,
  });

  function handleChange(e) {
    const { name, value, type, files, id } = e.target;
    if (type === "file") {
      const file = files[0];
      if (file && file.type.startsWith("image/")) {
        setFormData((prev) => ({ ...prev, image: file }));
      } else {
        showMessage("Error", "Please select a valid image file.");
      }
    } else if (type === "radio") {
      setFormData((prev) => ({ ...prev, [name]: id }));
    } else if (name === "salary") {
      setFormData((prev) => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (name === "jobCategory" && value === "other") {
      setShowOtherInput(true);
    } else if (name === "jobCategory" && value !== "other") {
      setShowOtherInput(false);
    }
  }

  // Function to handle location selection from the LocationSelector component
  function handleLocationSelect(locationArray) {
    setFormData((prev) => ({ ...prev, location: locationArray }));
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    let {
      name,
      email,
      password,
      mobile,
      image,
      DoB,
      aboutYou,
      jobCategory,
      salary,
      workDescription,
      gender,
      preferenceDistance,
      paymentType,
      location,
      role,
    } = formData;
    if (
      !name ||
      !email ||
      !password ||
      !mobile ||
      !image ||
      !DoB ||
      !aboutYou ||
      !salary ||
      !workDescription ||
      !gender ||
      !preferenceDistance ||
      !paymentType ||
      !location ||
      !role
    ) {
      console.log(formData);
      showMessage("error", "Missing Required Fields");
      return;
    }
    if (!jobCategory) {
      jobCategory = "house cleaner";
    }
    setBtnText("Submitting...");
    const FrmData = new FormData();
    FrmData.append("name", name);
    FrmData.append("email", email);
    FrmData.append("password", password);
    FrmData.append("DoB", DoB);
    FrmData.append("aboutYou", aboutYou);
    FrmData.append("jobCategory", jobCategory);
    FrmData.append("image", image);
    FrmData.append("salary", salary);
    FrmData.append("workDescription", workDescription);
    FrmData.append("gender", gender);
    FrmData.append("preferenceDistance", preferenceDistance);
    FrmData.append("mobile", mobile);
    FrmData.append("paymentType", paymentType);
    FrmData.append("location", location);
    FrmData.append("role", role);
    let response;
    try {
      response = await axios.post(
        "http://localhost:8000/serviceProvider/createNewServiceProvider",
        FrmData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      console.log(response.data);
      if (response.status == 201) {
        // Automatically log in after successful signup
        try {
          const loginResponse = await axios.post(
            "http://localhost:8000/serviceProvider/logInServiceProvider",
            { email, password, role },
            {
              headers: {
                "Content-Type": "application/json",
              },
            },
          );

          if (loginResponse.status == 201) {
            console.log("Auto Login Successful:", loginResponse.data);
            localStorage.setItem("token", loginResponse.data.token);
            localStorage.setItem("role", loginResponse.data.role);
            showMessage(
              "success",
              "Account created and logged in successfully",
            );
            navigate("/UserProfile");
          }
        } catch (loginErr) {
          console.error("Auto login failed:", loginErr);
          showMessage(
            "warning",
            "Account created but login failed. Please log in manually.",
          );
          navigate("/login");
        }
      }
    } catch (err) {
      if (err.response && err.response.status == 409) {
        console.log("User already exists:", err);
        showMessage("error", "User already exists"); //message box
      } else {
        showMessage("error", err.message || "Something went wrong");
      }
    } finally {
      setBtnText("Submit");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-gray-50">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 py-6 px-8 text-white">
          <h2 className="text-2xl font-bold">Service Provider Registration</h2>
          <p className="text-indigo-100 mt-1">
            Join our platform and offer your services
          </p>
        </div>

        {/* Form */}
        <div className="p-8">
          <form className="space-y-6">
            {/* Profile Picture */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Profile Picture
              </label>
              <div className="flex items-center">
                <div className="w-16 h-16 mr-4 border-2 border-indigo-600 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                  {formData?.image ? (
                    <img
                      src={URL.createObjectURL(formData.image)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <label className="cursor-pointer inline-flex items-center px-4 py-2 bg-indigo-50 border border-indigo-300 rounded-md text-sm text-indigo-700 hover:bg-indigo-100 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    Choose Photo
                    <input
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={handleChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Personal Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date of Birth */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="DoB"
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Gender
                </label>
                <div className="grid grid-cols-2 gap-4">
                  {["male", "female"].map((gender) => (
                    <label
                      key={gender}
                      className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all"
                    >
                      <input
                        type="radio"
                        name="gender"
                        id={gender}
                        value={gender}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="ml-3 block text-gray-700">
                        {gender.charAt(0).toUpperCase() + gender.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* About You */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                About You
              </label>
              <textarea
                name="aboutYou"
                placeholder="Tell us about yourself, your experience and skills"
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition h-24"
              />
            </div>

            {/* Work Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Job Category */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Job Category
                </label>
                <select
                  name="jobCategory"
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-white"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 0.75rem center",
                    backgroundSize: "1.25rem",
                  }}
                >
                  <option value="" disabled>
                    Select job category
                  </option>
                  {[
                    "House Cleaner",
                    "Gardener",
                    "Electrician",
                    "Mechanic",
                    "Babysitter",
                    "Carpenter",
                    "Plumber",
                    "Painter",
                    "Other",
                  ].map((job) => (
                    <option key={job} value={job.toLowerCase()}>
                      {job}
                    </option>
                  ))}
                </select>
                {showOtherInput && (
                  <div className="mt-2">
                    <input
                      type="text"
                      name="specific"
                      placeholder="Please specify job category"
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                  </div>
                )}
              </div>

              {/* Service Charge */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Service Charge
                </label>
                <div className="relative rounded-lg">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <span className="text-gray-500">₹</span>
                  </div>
                  <input
                    type="number"
                    name="salary"
                    placeholder="Enter your service charge"
                    onChange={handleChange}
                    className="w-full p-3 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition no-spinner"
                  />
                </div>
              </div>
            </div>

            {/* Payment & Distance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Payment Type */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Payment Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Per Work", "Per Hour", "Per Month"].map((type) => (
                    <label
                      key={type}
                      className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all"
                    >
                      <input
                        type="radio"
                        name="paymentType"
                        id={type.toLowerCase().replace(" ", "_")}
                        value={type.toLowerCase().replace(" ", "_")}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="ml-2 block text-sm text-gray-700">
                        {type}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Preference Distance */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Preference Distance
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[5, 10, 15].map((distance) => (
                    <label
                      key={distance}
                      className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all"
                    >
                      <input
                        type="radio"
                        name="preferenceDistance"
                        id={distance.toString()}
                        value={distance}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="ml-2 block text-sm text-gray-700">
                        {distance} km
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Work Description */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Work Description
              </label>
              <textarea
                name="workDescription"
                placeholder="Describe the services you provide in detail"
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition h-24"
              />
            </div>

            {/* Location Selector - New Component */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Your Location
              </label>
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
                      Location successfully set
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={btnText !== "Submit"}
                className="w-full py-3 px-6 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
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
