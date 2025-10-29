import axios from "axios";
import React, { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";

export default function FeedbackSection() {
  const [feedbackData, setFeedbackData] = useState([]);

  useEffect(() => {
    handleGetFeedback(); // when page initially load, the useeffect call the function handleGetFeedback
  }, []);

  // fetch the feedback data
  const handleGetFeedback = async () => {
    try {
      const response = await axios.get("http://localhost:8000/Feedbacks");
      if (response.status === 201) {
        setFeedbackData(response.data);
      }
    } catch (error) {
      console.error("enable to fatch initial services", error);
    }
  };

  return <div className="text-gray-900"></div>;
}
