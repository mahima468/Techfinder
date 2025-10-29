import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogIn, setIsLogIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  // Check if we're on login or register page
  const isAuthPage =
    !token &&
    (location.pathname === "/" ||
      location.pathname === "/login" ||
      location.pathname === "/signup" ||
      location.pathname === "/register");

  const showServices = role === "user";
  const isAdmin = role === "admin";
  useEffect(() => {
    if (token) {
      setIsLogIn(true);
    } else {
      setIsLogIn(false);
    }
  }, [token]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogOut = () => {
    setIsMenuOpen(false);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userid");
    navigate("/login");
  };

  return (
    <div className="relative">
      {/* Classic navbar with refined styling */}
      <nav className="bg-gradient-to-r from-gray-50 to-gray-100 shadow-md border-b border-gray-200 dark:bg-gradient-to-r dark:from-gray-800 dark:to-gray-900 dark:border-gray-700">
        <div className="max-w-screen-xl mx-auto px-6 py-2">
          <div className="flex items-center justify-between">
            {/* Logo section with classic styling */}
            <Link to={"/"} className="flex items-center space-x-1">
              <div className="pt-2 shadow-sm">
                <img
                  src="/image/2.png"
                  className="h-10 w-auto"
                  alt="Tech Finder"
                />
              </div>
              <span className="pt-2 text-md md:text-2xl font-bold text-gray-800 dark:text-white">
                Tech Finder
              </span>
            </Link>

            {/* Desktop Navigation */}
            {isAdmin ? (
              <>
                <button
                  onClick={handleLogOut}
                  className="font-medium text-gray-700 hover:text-blue-800 transition-colors duration-200 dark:text-gray-200 dark:hover:text-blue-400"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-8">
                <ul className="flex space-x-1 md:space-x-8 items-center pt-2">
                  {!isAuthPage && (
                    <>
                      {showServices && (
                        <li>
                          <Link
                            to={"/services"}
                            className="font-medium text-gray-700 hover:text-blue-800 transition-colors duration-200 dark:text-gray-200 dark:hover:text-blue-400"
                          >
                            Services
                          </Link>
                        </li>
                      )}
                      {!isLogIn ? (
                        <li>
                          <Link
                            to={"/login"}
                            className="font-medium text-gray-700 hover:text-blue-800 transition-colors duration-200 dark:text-gray-200 dark:hover:text-blue-400"
                          >
                            Log In
                          </Link>
                        </li>
                      ) : (
                        <li>
                          <button
                            onClick={handleLogOut}
                            className="font-medium text-gray-700 hover:text-blue-800 transition-colors duration-200 dark:text-gray-200 dark:hover:text-blue-400"
                          >
                            Logout
                          </button>
                        </li>
                      )}
                      {isLogIn && (
                        <li>
                          <Link
                            to={"/UserProfile"}
                            title="Only service providers can access this route"
                            className="block"
                          >
                            <div className="w-10 h-10 rounded-full border-2 border-blue-600 p-0.5 overflow-hidden shadow-sm hover:shadow transition-shadow duration-200">
                              <img
                                src="/image/logo.png"
                                className="w-full h-full rounded-full object-cover"
                                alt="Profile"
                              />
                            </div>
                          </Link>
                        </li>
                      )}
                    </>
                  )}

                  {isAuthPage && (
                    <>
                      <li>
                        <Link
                          to={"/login"}
                          className={`font-medium transition-colors duration-200 ${
                            location.pathname === "/login"
                              ? "text-blue-700 border-b-2 border-blue-700 pb-1 dark:text-blue-400 dark:border-blue-400"
                              : "text-gray-700 hover:text-blue-800 dark:text-gray-200 dark:hover:text-blue-400"
                          }`}
                        >
                          Log In
                        </Link>
                      </li>
                      <li>
                        <Link
                          to={"/signup"}
                          className={`font-medium transition-colors duration-200 ${
                            location.pathname === "/register"
                              ? "text-blue-700 border-b-2 border-blue-700 pb-1 dark:text-blue-400 dark:border-blue-400"
                              : "text-gray-700 hover:text-blue-800 dark:text-gray-200 dark:hover:text-blue-400"
                          }`}
                        >
                          Sign Up
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
