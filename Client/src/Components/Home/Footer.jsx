import React from "react";
import { FaEnvelope, FaPhoneAlt } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-t-gray-600 bg-gradient-to-b from-gray-900 to-gray-950 text-gray-100">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-blue-500 blur-3xl"></div>
        <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-indigo-500 blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Main footer content */}
        <div className="max-w-6xl mx-auto px-12 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* About Section */}
            <div className="space-y-6">
              <div className="flex items-center space-x-1">
                <img
                  src="/image/2.png"
                  className="h-12 w-auto"
                  alt="Tech Finder"
                />

                <h2 className="text-2xl font-bold text-white">
                  Tech Finder
                </h2>
              </div>

              <p className="text-gray-300 max-w-md leading-relaxed">
                We connect our users with service providers for their everyday
                needs. This project was created to offer an efficient tech
                solution for a wide range of requirements.
              </p>
            </div>

            {/* Contact Section */}
            <div className="flex flex-col md:items-end">
              <div className="space-y-6 md:text-right">
                <div>
                  <h3 className="text-xl font-bold mb-4 text-white inline-block border-b-2 border-blue-500 pb-1">
                    Contact Us
                  </h3>
                  <ul className="space-y-4 text-gray-300">
                    <li className="flex items-center gap-3 md:flex-row-reverse">
                      <FaEnvelope className="text-blue-400 flex-shrink-0" />
                      <span>support@techfinder.com</span>
                    </li>
                    <li className="flex items-center gap-3 md:flex-row-reverse">
                      <FaPhoneAlt className="text-blue-400 flex-shrink-0" />
                      <span>+91 XXXXXXXXXX</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-12">
          <div className="border-t border-gray-800"></div>
        </div>
        {/* Copyright Section */}
        <div className="max-w-6xl mx-auto px-12 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>
              © {new Date().getFullYear()} Tech Finder. This Project is made as
              a part of GTU DE project
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
