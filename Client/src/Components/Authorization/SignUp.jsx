import axios from "axios";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useMessage } from "../Context/MessageContext";
import { FaEyeSlash, FaRegEye, FaUserPlus, FaUser } from "react-icons/fa";

export default function Signup() {
  const navigate = useNavigate();
  const { showMessage } = useMessage();

  const [UserSignUpData, setUserSignUpData] = useState({
    // store the user details
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setshowPassword] = useState(false); // state to store the password show & hide
  const [role, setRole] = useState("");

  // input field change function
  const handleInputChange = (e) => {
    const name = e.target.name;
    setUserSignUpData((prev) => ({
      ...prev,
      [name]: e.target.value,
    }));
  };

  // check if the email is valid or not
  const validateEmail = (email) => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
  };

  // vefiry the valid password
  const validatePassword = (password, confirmPassword) => {
    if (password.length < 8) {
      showMessage("Error", "Password must be at least 8 characters long");
      return false;
    }
    if (password !== confirmPassword) {
      // alert("Passwords do not match.");
      showMessage("Error", "Passwords do not match.");
      return false;
    }
    return true;
  };

  // store the role : user/serviceProvider
  const handleUserChange = (e) => {
    setRole(e.target.value);
  };

  // signup function
  const handleSignUP = async (e) => {
    e.preventDefault();
    const { name, email, mobile, password, confirmPassword } = UserSignUpData;
    if (!validateEmail(email)) {
      showMessage("Error", "Please enter a valid email address."); // if email not valid so notify
      return;
    }
    if (!validatePassword(password, confirmPassword)) {
      // password verify
      return;
    }
    if (role === "") {
      showMessage("Error", "Please select the user role.");
      return;
    }
    if (role == "serviceProvider") {
      navigate("/register", {
        state: { email, password, name, mobile, role },
      });
    }
    const userData = {
      name,
      email,
      mobile,
      password,
      role,
    };
    if (role == "user") {
      // signup for user
      let response;
      try {
        response = await axios.post(
          "http://localhost:8000/user/createNewUser",
          userData,
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        console.log("signup Successful:", response.data);
        if (response.status == 201) {
          // Instead of navigating to login, log the user in automatically
          try {
            const loginResponse = await axios.post(
              "http://localhost:8000/user/loginUser",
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
              localStorage.setItem("Userid", loginResponse.data.useID);
              showMessage(
                "success",
                "Account created and logged in successfully",
              ); //notify
              navigate("/services");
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
          console.error("Something went wrong!", err);
          showMessage(
            "error",
            err.response?.data?.msg || "Something went wrong",
          );
        }
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] bg-gradient-to-b from-gray-50 to-gray-100 p-4">
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden relative">
        {/* Content wrapper */}
        <div className="relative z-10 p-8">
          {/* Header */}
          <div className="text-center mb-6 justify-center flex items-center gap-2">
            <div className="-ml-2 inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full shadow-lg">
              <FaUserPlus className="text-white text-2xl" />
            </div>
            <h2 className="text-indigo-600 font-bold text-3xl text-gray-800">
              Create Account
            </h2>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSignUP}>
            {/* Name input */}
            <div className="relative">
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="text-gray-400" />
                </div>
                <input
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            {/* Email & Mobile Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Email input */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Email
                </label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Mobile input */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Mobile Number
                </label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  type="tel"
                  name="mobile"
                  placeholder="+91 XXXXXXXXXX"
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a secure password"
                  onChange={handleInputChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setshowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700 focus:outline-none"
                >
                  {showPassword ? <FaEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            {/* Confirm Password input */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  onChange={handleInputChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setshowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700 focus:outline-none"
                >
                  {showPassword ? <FaEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            {/* Role selection */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                I am a:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition-all">
                  <input
                    type="radio"
                    name="role"
                    value="user"
                    onClick={handleUserChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                    required
                  />
                  <div className="ml-3">
                    <span className="block text-gray-700 font-medium">
                      User
                    </span>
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
                    onClick={handleUserChange}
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
            </div>

            {/* Submit button */}
            <button
              className="w-full bg-gradient-to-r from-indigo-500 to-blue-600 text-white py-3 px-6 rounded-lg font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
              type="submit"
            >
              Create Account
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Already have an account?{" "}
              <Link
                to="./login"
                className="text-indigo-600 font-medium hover:text-indigo-800 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
