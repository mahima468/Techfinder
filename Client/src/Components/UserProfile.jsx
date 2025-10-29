import axios from "axios";
import React, { useState } from "react";
import { FaEnvelope, FaPhone, FaBriefcase } from "react-icons/fa";
import { useEffect } from "react";
import MapWithDriverPath from "./Map/Map";
import { useSocket } from "./Context/SocketContext";
import { useNavigate } from "react-router-dom";
import { useMessage } from "./Context/MessageContext";
import { useLocation } from "./Context/LocationContext";
import Loading2 from "./Home/Loading";
import { FaMapMarkerAlt, FaStar } from "react-icons/fa";
import { MdCancel, MdOutlineDoneOutline, MdLocationOn } from "react-icons/md";
import { BiTask, BiCheckCircle, BiTimeFive } from "react-icons/bi";

export default function UserProfile() {
  const myLocation = useLocation();
  const [userData, setUserData] = useState({}); // state to store userData
  const [allTasks, setAllTasks] = useState([]); //  store all taks
  const [allrequests, setAllRequests] = useState([]); // store requests
  const [allCompletedAndPendingTasks, setAllCompletedAndPendingTasks] =
    useState([]);
  const [pendingTasks, setPendingTasks] = useState([]); // pending tasks
  const [completedTasks, setCompletedTasks] = useState([]); // complete task
  const [gallery, setGallery] = useState([]); // TODO: store gallery images

  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false); // state to store map show or hide
  const [taskLocation, settaskLocation] = useState({}); // store user taks locations

  const [sorting, setSorting] = useState({
    // initial sorting
    ReqPending: "Nearest",
    alltasks: "Nearest",
    pendingTasks: "Nearest",
    completedTasks: "Nearest",
  });

  const socket = useSocket(); // initial socket
  const navigate = useNavigate();
  const { showMessage } = useMessage(); // notify

  useEffect(() => {
    const token = localStorage.getItem("token"); // if user in not login, redirect him to the login page
    if (!token) {
      navigate("/login");
    }
    handeGetUser(token);
    handleGetAllTasks(token);

    console.log("location from context", myLocation);
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on("newRequest", (data) => {
        // if new request occer
        const { ProviderID, task } = data;
        console.log("new request", ProviderID, task);
        showMessage("new", "request found"); // notify new request
        if (userData?._id && ProviderID === userData._id) {
          setAllRequests((prevReq) => {
            return [task, ...prevReq];
          });
        }
      });

      socket.on("reqAccept", (data) => {
        // request Acccept
        const { id, task } = data;

        showMessage("success", "Req Accepted"); // notify if the request accept

        setAllRequests(
          (
            prevRequests, // update the Allrequest state
          ) => prevRequests.filter((e) => e._id !== id),
        );

        setPendingTasks((prevPending) => [...prevPending, task]);

        setAllCompletedAndPendingTasks((prevTasks) => [
          ...prevTasks.filter((e) => e.status !== "ReqPending"),
          task,
        ]);
      });

      socket.on("reqReject", (data) => {
        // request rejected
        const { id } = data;
        console.log("reject id", id);
        // update the Allrequest state
        setAllRequests((prevRequests) =>
          prevRequests.filter((e) => e._id !== id),
        );
        showMessage("success", "Request Rejected");
      });
    }

    if (!socket) {
      console.log("socket not found");
    }

    return () => {
      if (socket) {
        socket.off("newRequest");
        socket.off("reqAccept");
        socket.off("reqReject");
      }
    };
  }, [socket, userData]);
  const handleMarkComplete = async (taskId) => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.patch(
        "http://localhost:8000/services/completeTask",
        { taskId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // If successful, update local state
      if (response.status === 200) {
        // Find the completed task
        const completedTask = pendingTasks.find((task) => task._id === taskId);

        // Remove from pending tasks
        setPendingTasks((prevTasks) =>
          prevTasks.filter((task) => task._id !== taskId),
        );

        // Add to completed tasks with updated status
        if (completedTask) {
          const updatedTask = {
            ...completedTask,
            status: "Completed",
            completedAt: new Date(),
          };
          setCompletedTasks((prevTasks) => [updatedTask, ...prevTasks]);
        }

        // Also update the allTasks array if you're maintaining it
        setAllTasks((prevTasks) =>
          prevTasks.map((task) =>
            task._id === taskId
              ? { ...task, status: "Completed", completedAt: new Date() }
              : task,
          ),
        );

        // Update allCompletedAndPendingTasks if you're using it
        if (setAllCompletedAndPendingTasks) {
          setAllCompletedAndPendingTasks((prevTasks) =>
            prevTasks.map((task) =>
              task._id === taskId
                ? { ...task, status: "Completed", completedAt: new Date() }
                : task,
            ),
          );
        }
      }
    } catch (error) {
      console.error("Error marking task as complete:", error);
    } finally {
      setLoading(false);
    }
  };

  // function for get all tasks which assigned to the service provider
  const handleGetAllTasks = async (token) => {
    try {
      const response = await axios.get(
        "http://localhost:8000/services/allTasks",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // console.log("task data", response.data);
      setAllTasks(response.data);

      // filter the tasks based on the status
      setAllRequests(
        response.data.filter((task) => task.status === "ReqPending"),
      );

      setAllCompletedAndPendingTasks(
        response.data.filter((task) =>
          ["Pending", "Completed"].includes(task.status),
        ),
      );
      setPendingTasks(
        response.data.filter((task) => task.status === "Pending"),
      );

      setCompletedTasks(
        response.data.filter((task) => task.status === "Completed"),
      );

      setLoading(false);
    } catch (err) {
      console.error("Invalid credentials or something went wrong!", err);
      setLoading(false);
    }
  };

  /// find distance between user and provider
  const haversineDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371; // Radius of Earth in kilometers
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };

  // function for get the userDetails
  const handeGetUser = async (token) => {
    try {
      const response = await axios.post(
        "http://localhost:8000/serviceProvider/verify",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      setUserData(response.data.user);
      console.log("my id is", response.data.user._id);

      setLoading(false);
    } catch (err) {
      console.error("Invalid credentials or something went wrong!", err);
      setLoading(false);
    }
  };

  // sort function
  const sortTasks = (tasks, criteria) => {
    console.log(tasks, criteria);
    return [...tasks].sort((a, b) => {
      if (!a.location || !b.location) return 0;

      console.log("a is:", a, "b is", b);
      if (criteria === "Nearest") {
        return (
          haversineDistance(
            myLocation.lat,
            myLocation.long,
            a.location.latitude,
            a.location.longitude,
          ) -
          haversineDistance(
            myLocation.lat,
            myLocation.long,
            b.location.latitude,
            b.location.longitude,
          )
        );
      } else if (criteria === "Farthest") {
        return (
          haversineDistance(
            myLocation.lat,
            myLocation.long,
            b.location.latitude,
            b.location.longitude,
          ) -
          haversineDistance(
            myLocation.lat,
            myLocation.long,
            a.location.latitude,
            a.location.longitude,
          )
        );
      } else if (criteria === "Newest") {
        return new Date(b.date) - new Date(a.date);
      } else if (criteria === "Oldest") {
        return new Date(a.date) - new Date(b.date);
      }
      return 0;
    });
  };

  // function for handle sorting change
  const handleSortingChange = (tab, value) => {
    console.log(`Sorting ${tab} by ${value}`);

    setSorting((prev) => ({
      ...prev,
      [tab]: value,
    }));

    const updateSortedTasks = (stateSetter, tasks) => {
      const sorted = sortTasks(tasks, value);
      console.log("bbbbbbb");
      console.log(sorted);
      stateSetter(sorted);
    };

    switch (tab) {
      case "allTasks":
        updateSortedTasks(setAllTasks, allTasks);
        break;
      case "ReqPending":
        updateSortedTasks(setAllRequests, allrequests);
        break;
      case "pendingTasks":
        updateSortedTasks(setPendingTasks, pendingTasks);
        break;
      case "completedTasks":
        updateSortedTasks(setCompletedTasks, completedTasks);
        break;
    }
  };

  // show map
  const handleShowMap = (taskLocation) => {
    settaskLocation(taskLocation);
    setShowMap(true);
  };

  /// hide map
  const handleCloseMap = () => {
    console.log("map closed");
    setShowMap(false);
    settaskLocation({});
  };

  // function for handle request rejection
  const handleRejectRequest = async (TaskId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.delete(
        `http://localhost:8000/services/rejectReq/${TaskId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        console.log(response.data);
      }
      console.log(response.mgs);
    } catch (error) {
      console.error("Unable to fetch data", error);
    }
  };

  // function for request accept
  const handleAcceptReq = async (TaskId) => {
    console.log("id", TaskId);
    const token = localStorage.getItem("token");
    try {
      const response = await axios.patch(
        "http://localhost:8000/services/acceptReq",
        { TaskId },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 201) {
        console.log(response.data);
      }
    } catch (error) {
      console.error("Unable to fetch data", error);
    }
  };

  // formet the date in DD/MM/YY
  const formatDate = (isoDate) => {
    const date = new Date(isoDate);
    const day = String(date.getDate()).padStart(2, "0"); // Ensures 2 digits
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear()).slice(-2); // Gets last 2 digits of year
    return `${day}/${month}/${year}`;
  };

  if (loading) {
    // if loading state, show the loading bar
    return <Loading2 />;
  }

  return (
    <div className="min-h-screen font-sans bg-gray-50 pb-4">
      {/* Header Section */}
      <div className="relative bg-gradient-to-r from-indigo-700 to-indigo-500 pt-10 pb-10 px-4 rounded-b-3xl shadow-lg">
        <div className="flex flex-col items-center">
          <div className="mb-4">
            <img
              className="border-4 border-white rounded-full shadow-lg h-32 w-32 object-cover"
              src={userData.image}
              alt="Profile"
            />
          </div>

          <div className="flex items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">{userData.name}</h2>
              <div className="bg-white bg-opacity-20 px-3 py-1 rounded-full inline-block mt-1">
                <p className="text-white text-sm font-medium flex items-center">
                  <FaBriefcase className="mr-1" size={12} />
                  {userData.jobCategory
                    ?.toLowerCase()
                    .split(" ")
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(" ")}
                </p>
              </div>
            </div>
          </div>

          {/* Contact information */}
          <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center mb-3">
              <FaEnvelope className="text-indigo-200 mr-3" size={16} />
              <p className="text-indigo-100">{userData.email}</p>
            </div>
            <div className="flex items-center">
              <FaPhone className="text-indigo-200 mr-3" size={16} />
              <p className="text-indigo-100">{userData.mobile}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center">
            {[...Array(5)].map((_, i) => (
              <FaStar
                key={i}
                className={`w-5 h-5 ${i < userData.Rate ? "text-yellow-300" : "text-gray-300"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="px-6 py-4">
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 -mt-6">
          <h3 className="text-lg font-bold text-indigo-700 mb-1">About Me</h3>
          <p className="text-gray-700">{userData.aboutYou}</p>
        </div>
      </div>

      {/* Requests and Tasks Section */}
      <div className="px-6 mb-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* All Requests */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-indigo-600 p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <BiTimeFive className="text-white text-xl mr-2" />
                  <h2 className="text-lg font-bold text-white">
                    Requests ({allrequests.length})
                  </h2>
                </div>
                <select
                  className="p-1 text-xs bg-indigo-700 text-white rounded border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={sorting.ReqPending}
                  onChange={(e) =>
                    handleSortingChange("ReqPending", e.target.value)
                  }
                >
                  <option value="Nearest">Nearest</option>
                  <option value="Farthest">Farthest</option>
                  <option value="Oldest">Oldest</option>
                  <option value="Newest">Newest</option>
                </select>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {allrequests.length > 0 ? (
                allrequests.map((request, i) => (
                  <div
                    key={i}
                    className="mb-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {request.serviceTitle}
                        </h3>
                        <h4 className="font-normal text-gray-800 mb-2">
                          {request.serviceDescription}
                        </h4>
                        <div className="flex font-semibold items-center text-sm text-gray-600 mt-1">
                          {(() => {
                            const distance = haversineDistance(
                              myLocation.lat,
                              myLocation.long,
                              request.location.latitude,
                              request.location.longitude,
                            );
                            return distance < 1
                              ? `${(distance * 1000).toFixed(0)} meters`
                              : `${distance.toFixed(2)} KM`;
                          })()}
                          <MdLocationOn className="text-indigo-600" />
                        </div>

                        <p className="font-semibold text-sm text-gray-600 mt-1">
                          {formatDate(request.date)} at {request.time}
                        </p>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleShowMap(request.location)}
                          className="border-2 border-indigo-500 p-1 bg-blue-100 text-indigo-600 rounded-full hover:bg-indigo-200 transition-colors"
                          title="View Location"
                        >
                          <FaMapMarkerAlt className="text-xl" />
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request._id)}
                          className="border-2 border-red-300 p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors"
                          title="Reject"
                        >
                          <MdCancel className="text-xl" />
                        </button>
                        <button
                          onClick={() => handleAcceptReq(request._id)}
                          className="border-2 border-green-400 p-1 bg-green-100 text-green-500 rounded-full hover:bg-green-200 transition-colors"
                          title="Accept"
                        >
                          <MdOutlineDoneOutline className="text-xl" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-600 py-6">
                  No pending requests
                </p>
              )}
            </div>
          </div>

          {/* All Tasks */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-indigo-600 p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <BiTask className="text-white text-xl mr-2" />
                  <h2 className="text-lg font-bold text-white">
                    All Tasks ({allCompletedAndPendingTasks.length})
                  </h2>
                </div>
                <select
                  className="p-1 text-xs bg-indigo-700 text-white rounded border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={sorting.alltasks}
                  onChange={(e) =>
                    handleSortingChange("allTasks", e.target.value)
                  }
                >
                  <option value="Nearest">Nearest</option>
                  <option value="Farthest">Farthest</option>
                  <option value="Oldest">Oldest</option>
                  <option value="Newest">Newest</option>
                </select>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {allCompletedAndPendingTasks.length > 0 ? (
                allCompletedAndPendingTasks.map((request, i) => (
                  <div
                    key={i}
                    className="mb-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {request.serviceTitle}
                        </h3>
                        <h4 className="font-normal text-gray-800 mb-2">
                          {request.serviceDescription}
                        </h4>
                        <div className="flex font-semibold items-center text-sm text-gray-600 mt-1">
                          {(() => {
                            const distance = haversineDistance(
                              myLocation.lat,
                              myLocation.long,
                              request.location.latitude,
                              request.location.longitude,
                            );
                            return distance < 1
                              ? `${(distance * 1000).toFixed(0)} meters`
                              : `${distance.toFixed(2)} KM`;
                          })()}
                          <MdLocationOn className="text-indigo-600" />
                        </div>
                        <p className="font-semibold text-sm text-gray-600 mt-1">
                          {formatDate(request.date)} at {request.time}
                        </p>
                      </div>
                      <button
                        onClick={() => handleShowMap(request.location)}
                        className="p-1.5 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                        title="View Location"
                      >
                        <FaMapMarkerAlt className="text-sm" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-600 py-6">
                  No tasks available
                </p>
              )}
            </div>
          </div>

          {/* Pending Tasks */}
          {/* Pending Tasks Component */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-indigo-600 p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <BiTimeFive className="text-white text-xl mr-2" />
                  <h2 className="text-lg font-bold text-white">
                    Pending Tasks ({pendingTasks.length})
                  </h2>
                </div>
                <select
                  className="p-1 text-xs bg-indigo-700 text-white rounded border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={sorting.pendingTasks}
                  onChange={(e) =>
                    handleSortingChange("pendingTasks", e.target.value)
                  }
                >
                  <option value="Nearest">Nearest</option>
                  <option value="Farthest">Farthest</option>
                  <option value="Oldest">Oldest</option>
                  <option value="Newest">Newest</option>
                </select>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {loading ? (
                <div className="flex justify-center items-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : pendingTasks.length > 0 ? (
                pendingTasks.map((request, i) => (
                  <div
                    key={request._id || i}
                    className="mb-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="w-5/6">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {request.serviceTitle}
                        </h3>
                        <h4 className="font-normal text-gray-800 mb-2 line-clamp-2">
                          {request.serviceDescription}
                        </h4>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <MdLocationOn className="text-indigo-600 mr-1" />
                          <span className="font-semibold">
                            {(() => {
                              const distance = haversineDistance(
                                myLocation.lat,
                                myLocation.long,
                                request.location.latitude,
                                request.location.longitude,
                              );
                              return distance < 1
                                ? `${(distance * 1000).toFixed(0)} meters`
                                : `${distance.toFixed(2)} KM`;
                            })()}
                          </span>
                        </div>
                        <p className="flex items-center font-semibold text-sm text-gray-600 mt-1">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-1 text-indigo-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {formatDate(request.date)} at {request.time}
                        </p>
                      </div>
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => handleShowMap(request.location)}
                          className="border-2 border-blue-400 p-1.5 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                          title="View Location"
                        >
                          <FaMapMarkerAlt className="text-xl" />
                        </button>
                        {handleMarkComplete && (
                          <button
                            onClick={() => handleMarkComplete(request._id)}
                            className="border-2 border-green-400 p-1.5 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors"
                            title="Mark as Complete"
                          >
                            <MdOutlineDoneOutline className="text-xl" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-600 py-10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12 mx-auto text-gray-400 mb-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p>No pending tasks available</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed Tasks */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-indigo-600 p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <BiCheckCircle className="text-white text-xl mr-2" />
                  <h2 className="text-lg font-bold text-white">
                    Completed ({completedTasks.length})
                  </h2>
                </div>
                <select
                  className="p-1 text-xs bg-indigo-700 text-white rounded border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  value={sorting.completedTasks}
                  onChange={(e) =>
                    handleSortingChange("completedTasks", e.target.value)
                  }
                >
                  <option value="Nearest">Nearest</option>
                  <option value="Farthest">Farthest</option>
                  <option value="Oldest">Oldest</option>
                  <option value="Newest">Newest</option>
                </select>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {completedTasks.length > 0 ? (
                completedTasks.map((request, i) => (
                  <div
                    key={i}
                    className="mb-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {request.serviceTitle}
                        </h3>
                        <h4 className="font-normal text-gray-800 mb-2">
                          {request.serviceDescription}
                        </h4>
                        <div className="flex font-semibold items-center text-sm text-gray-600 mt-1">
                          {(() => {
                            const distance = haversineDistance(
                              myLocation.lat,
                              myLocation.long,
                              request.location.latitude,
                              request.location.longitude,
                            );
                            return distance < 1
                              ? `${(distance * 1000).toFixed(0)} meters`
                              : `${distance.toFixed(2)} KM`;
                          })()}
                          <MdLocationOn className="text-indigo-600" />
                        </div>
                        <p className="font-semibold text-sm text-gray-600 mt-1">
                          {formatDate(request.date)} at {request.time}
                        </p>
                      </div>
                      <button
                        onClick={() => handleShowMap(request.location)}
                        className="p-1.5 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                        title="View Location"
                      >
                        <FaMapMarkerAlt className="text-sm" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-600 py-6">
                  No completed tasks
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showMap && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <MapWithDriverPath
            myLocation={myLocation}
            taskLocation={taskLocation}
            handleCloseMap={handleCloseMap}
          />
        </div>
      )}

      {/* Gallery Section */}
      {/* 
      <div className="px-6 mb-10">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-indigo-700 mb-4 flex items-center">
            Gallery
          </h3>
          {gallery.length >= 1 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="relative rounded-lg overflow-hidden aspect-square">
                <img
                  src="/serviceImage/project1.jpg"
                  alt="Project 1"
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                />
              </div>
              <div className="relative rounded-lg overflow-hidden aspect-square">
                <img
                  src="/serviceImage/project2.jpg"
                  alt="Project 2"
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                />
              </div>
              <div className="relative rounded-lg overflow-hidden aspect-square">
                <img
                  src="/serviceImage/project3.jpg"
                  alt="Project 3"
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                />
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500">
              <p>No photos in the gallery yet</p>
            </div>
          )}
        </div>
      </div>
	  */}
    </div>
  );
}
