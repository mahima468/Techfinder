import React from "react";
import { Link } from "react-router-dom";

export default function EnhancedHeroSection() {
  return (
    <div className="relative bg-gradient-to-b from-gray-50 py-10 to-gray-100 overflow-hidden">

      {/* Content container */}
      <div className="relative z-10 px-6 py-16 lg:px-20 lg:py-24 mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row items-center lg:justify-between gap-12 lg:gap-16">
          {/* Left Section - Content */}
          <div className="w-full lg:w-[45%] flex flex-col space-y-8 text-center lg:text-left">
            <div className="space-y-2">
              <div className="inline-block px-4 py-1 mb-4 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-full">
                Local Services Marketplace
              </div>
              <h2 className="font-serif text-3xl font-bold leading-tight text-gray-900 lg:text-5xl">
                Connecting you with{" "}
                <span className="text-indigo-600">local pros</span>—fast
              </h2>
              <p className="mt-6 text-lg text-gray-600 lg:text-xl">
                Easily find and book trusted service providers nearby. No
                hassle, just help when you need it.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 lg:justify-start justify-center">
              <Link
                to={"/signup"}
                className="px-8 py-3 text-lg font-medium text-white bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 rounded-lg shadow-lg hover:from-indigo-500 hover:to-indigo-700 transition-all duration-300 w-full sm:w-auto text-center transform hover:-translate-y-1"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Right Section - Image */}
          <div className="w-full lg:w-[50%] flex justify-center items-center">
            <div className="relative p-4 scale-[1.2]">
              {/* Decorative elements */}
              <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-red-400 -translate-x-4 -translate-y-4"></div>
              <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-indigo-400 translate-x-4 translate-y-4"></div>

              {/* Main image with shadow and border */}
              <div className="relative rounded-xl overflow-hidden shadow-2xl border-8 border-white">
                <img
                  className="w-full h-auto max-w-lg object-cover scale-[1.5]"
                  src="/image/2.svg"
                  alt="Service illustration"
                />

                {/* Floating badge */}
                <div className="absolute -right-6 top-10 bg-white p-4 rounded-lg shadow-lg rotate-6">
                  <div className="flex items-center space-x-2">
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map((_, i) => (
                        <svg
                          key={i}
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="font-bold text-gray-800">4.9/5</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Based on 200+ reviews
                  </p>
                </div>

                {/* Floating card */}
                <div className="absolute -left-6 -bottom-6 bg-white p-4 rounded-lg shadow-lg max-w-[200px]">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-green-600"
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
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">Trusted Pros</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    All service providers are verified and rated by local users
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
