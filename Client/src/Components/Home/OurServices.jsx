import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FaPlus } from "react-icons/fa6";

export default function OurServices() {
  const [serviceData, setServiceData] = useState([]); // state to store the serviceData
  const [bookbtn, setBookbtn] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role == "ServiceProvider") {
      setBookbtn(true);
    }
    handleGetServiceData();
  }, []);

  // function to fetch the service data
  const handleGetServiceData = async () => {
    try {
      const response = await axios.get("http://localhost:8000/initialService");
      if (response.status === 201) {
        setServiceData(response.data);
      }
    } catch (error) {
      console.error("enable to fatch initial services", error);
    }
  };
// TODO
  return <></>;
}
