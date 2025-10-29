import axios from "axios";
import React, { useState } from "react";
import { FaRegEye } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useMessage } from "../Context/MessageContext";
import { FaEyeSlash } from "react-icons/fa";

export default function Login() {
  const [error, setError] = useState(""); // store state of error
  const [userDetails, setUserDetails] = useState({
    // store user details
    email: "",
    password: "",
    role: "",
  });

  const [showPassword, setshowPassword] = useState(false); //state to store password hide & show
  const navigate = useNavigate();
  const { showMessage } = useMessage(); // for notify

  // input field change function
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  // login function
  const handleLogIn = async (e) => {
    e.preventDefault();
    const { role } = userDetails;
    if (!role) {
      setError("All fields are required");
      return;
    }

    if (role == "user") {
      // for user login
      try {
        const response = await axios.post(
          "http://localhost:8000/user/loginUser",
          userDetails,

          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        console.log("res is", response.status);
        if (response.status == 201) {
          console.log("Login Successful:", response.data);
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("role", response.data.role);
          localStorage.setItem("Userid", response.data.useID);

          showMessage("success", "Login Successful"); //notify
          if (response.data.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/services");
          }
        }
      } catch (err) {
        console.error("Invalid credentials or something went wrong!", err);
        if (err.response && err.response.status == 401) {
          console.log("Invalid Email or Password:", err.response.data);
          showMessage("error", "Invalid email or password"); //message box
        } else {
          console.error("Something went wrong!", err);
          showMessage("error", err.messsage || "Something went wrong");
        }
      }
    }

    if (role == "serviceProvider") {
      // for servoce provider login
      try {
        const response = await axios.post(
          "http://localhost:8000/serviceProvider/logInServiceProvider",
          userDetails,

          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        if (response.status == 201) {
          console.log("Login Successful:", response.data);
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("role", response.data.role);
          showMessage("success", "Login Successful");
          navigate("/UserProfile");
        }
      } catch (err) {
        if (err.response && err.response.status == 401) {
          console.log("Invalid Email or Password:", err.response.data);
          showMessage("error", "Invalid email or password"); //message box
        } else {
          console.error("Something went wrong!", err);
          showMessage("error", "Something went wrong");
        }
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[90vh] bg-gray-50">
      <div className="rounded-2xl flex flex-col md:flex-row max-w-4xl w-full shadow-lg overflow-hidden">
        <div className="md:w-1/2 bg-white p-8 md:p-10">
          <h2 className="font-bold text-3xl text-indigo-600">Welcome back</h2>
          <p className="text-sm mt-3 text-gray-600">
            Sign in to your account to continue
          </p>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-500 text-sm rounded-lg">
              {error}
            </div>
          )}

          <form className="flex flex-col gap-5 mt-6">
            {/* Radio Button Selection */}
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all">
                <input
                  type="radio"
                  name="role"
                  value="user"
                  onChange={handleInputChange}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                  required
                />
                <div className="ml-3">
                  <span className="block text-gray-700 font-medium">User</span>
                  <span className="block text-xs text-gray-500">
                    Find services
                  </span>
                </div>
              </label>
              <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all">
                <input
                  type="radio"
                  name="role"
                  value="serviceProvider"
                  onChange={handleInputChange}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="ml-3">
                  <div className="flex items-center">
                    <span className="block text-gray-700 font-medium">
                      Provider
                    </span>
                  </div>
                  <span className="block text-xs text-gray-500">
                    Offer services
                  </span>
                </div>
              </label>
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <label
                className="text-sm font-medium text-gray-700"
                htmlFor="email"
              >
                Email
              </label>
              <div className="relative">
                <input
                  id="email"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label
                className="text-sm font-medium text-gray-700"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  onChange={handleInputChange}
                />
                <button
                  type="button"
                  onClick={() => setshowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-indigo-600"
                >
                  {showPassword ? (
                    <FaEyeSlash className="h-5 w-5" />
                  ) : (
                    <FaRegEye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <a
                href="#"
                className="text-sm text-indigo-600 hover:text-indigo-800"
              >
                Forgot password?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="button"
              onClick={handleLogIn}
              className="bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-all font-medium shadow-md hover:shadow-lg"
            >
              Sign in
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-indigo-600 font-medium hover:text-indigo-800"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>

        {/* Right side decorative section */}
        <div className="hidden md:block md:w-1/2 bg-gradient-to-br from-indigo-600 to-indigo-800 p-12 text-white flex flex-col justify-center">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold">Join our community</h3>
            <p className="text-indigo-100">
              Access all features and connect with service providers from all
              around the world.
            </p>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-indigo-500 rounded-full p-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <span className="text-sm">Browse a wide range of services</span>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-indigo-500 rounded-full p-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <span className="text-sm">Find providers near you</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
