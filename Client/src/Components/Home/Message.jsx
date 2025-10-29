import React, { useEffect, useState } from "react";
import { HiMiniXMark } from "react-icons/hi2";
import { HiCheckCircle, HiExclamationCircle } from "react-icons/hi2";
import { useMessage } from "../Context/MessageContext";

export default function Message() {
  const { messageData, showMgs, setShowMgs } = useMessage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (showMgs) {
      setIsVisible(true);
      const hideTimeout = setTimeout(() => {
        setIsVisible(false);
        // Add a small delay before completely removing the component for smooth exit animation
        setTimeout(() => {
          setShowMgs(false);
        }, 300);
      }, 3000);

      return () => {
        clearTimeout(hideTimeout);
      };
    }
  }, [showMgs, setShowMgs]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      setShowMgs(false);
    }, 300);
  };

  if (!showMgs) return null;

  const isSuccess = messageData.type === "success";

  return (
    <div className="fixed top-6 right-6 left-6 md:left-auto md:w-96 z-50 flex justify-center md:justify-end">
      <div
        className={`${
          isVisible ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
        } transform transition-all duration-300 ease-in-out w-full md:w-auto`}
      >
        <div
          className={`
          flex items-center shadow-lg rounded-lg overflow-hidden
          ${isSuccess ? "bg-white border-l-4 border-indigo-500" : "bg-white border-l-4 border-red-500"}
        `}
        >
          {/* Icon */}
          <div className="px-4 py-4">
            {isSuccess ? (
              <HiCheckCircle className="w-6 h-6 text-indigo-500" />
            ) : (
              <HiExclamationCircle className="w-6 h-6 text-red-500" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 pl-1 pr-2 py-4">
            <div className="font-medium text-gray-900">
              {messageData.type.charAt(0).toUpperCase() +
                messageData.type.slice(1)}
            </div>
            <div className="text-sm text-gray-600">{messageData.message}</div>
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="p-2 mr-1 text-gray-400 rounded-full hover:text-gray-600 hover:bg-gray-100 focus:outline-none"
          >
            <HiMiniXMark className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
