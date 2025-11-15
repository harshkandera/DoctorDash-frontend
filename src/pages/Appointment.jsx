import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import RelatedDoctors from "../components/RelatedDoctors";
import { apiConnector } from "../service/apiConnector";
import { toast } from "react-toastify"; // Assuming you're using react-toastify for notifications
const BaseUrl = import.meta.env.VITE_REACT_APP_URL;

const Appointment = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const { currencySymbol } = useContext(AppContext); // Added user from context

  const user = JSON.parse(localStorage.getItem("user"));

  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const [docInfo, setDocInfo] = useState(null);
  const [docSlots, setDocSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");
  const [bookingReason, setBookingReason] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchDocInfo = async () => {
    try {
      const res = await apiConnector("GET", BaseUrl + `/api/doctor/${docId}`);
      console.log(res);

      setDocInfo(res.data.doctor);
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch doctor information");
    }
  };

  const getAvailableSlots = async () => {
    setDocSlots([]);

    // getting current date
    let today = new Date();

    for (let i = 0; i < 7; i++) {
      // getting date with index
      let currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      // setting end time of the date with index
      let endTime = new Date();
      endTime.setDate(today.getDate() + i);
      endTime.setHours(21, 0, 0, 0);

      // setting hours
      if (today.getDate() === currentDate.getDate()) {
        currentDate.setHours(
          currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10
        );
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 0 : 0);
      } else {
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }

      let timeSlots = [];

      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        // Add slot to array
        timeSlots.push({
          datetime: new Date(currentDate),
          time: formattedTime,
        });

        // Increment current time by 60 minutes (1 hour) instead of 30 minutes
        currentDate.setMinutes(currentDate.getMinutes() + 60);
      }

      setDocSlots((prev) => [...prev, timeSlots]);
    }
  };

  const bookAppointment = async () => {

    if (!user) {
      toast.error("Please login to book an appointment");
      navigate("/login"); // Redirect to login if not logged in
      return;
    }

    if (!slotTime) {
      toast.error("Please select a time slot");
      return;
    }


    setLoading(true);

    try {
      // Get the selected date from the slots
      const selectedSlotDate = docSlots[slotIndex].find(
        (slot) => slot.time === slotTime
      )?.datetime;

      if (!selectedSlotDate) {
        throw new Error("Invalid time slot selected");
      }

      // Prepare booking data
      const bookingData = {
        user: user._id, 
        doctor: docId,
        date: selectedSlotDate,
        timeSlot: slotTime,
        reason: bookingReason || "General consultation" // Default reason if not provided
      };

      console.log(bookingData);

      // Send booking request to API
      const response = await apiConnector(
        "POST",
        BaseUrl + "/api/book",
        bookingData
      );

      if (response.data.success) {
        toast.success("Appointment booked successfully!");
        navigate("/my-appointments"); // Redirect to appointments page
      } else {
        throw new Error(response.data.message || "Failed to book appointment");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(error.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocInfo();
  }, [docId]);

  useEffect(() => {
    if (docInfo) {
      getAvailableSlots();
    }
  }, [docInfo]);

  return docInfo ? (
    <div>
      {/* ---------- Doctor Details ----------- */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div>
          <img
            className="bg-primary w-full sm:max-w-72 rounded-lg"
            src={docInfo.image}
            alt=""
          />
        </div>

        <div className="flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0">
          {/* ----- Doc Info : name, degree, experience ----- */}
          <p className="flex items-center gap-2 text-2xl font-medium text-gray-900">
            {docInfo.name}
            <img className="w-5" src={assets.verified_icon} alt="" />
          </p>
          <div className="flex items-center gap-2 text-sm mt-1 text-gray-600">
            <p>
              {docInfo.degree} - {docInfo.speciality}
            </p>
            <button className="py-0.5 px-2 border text-xs rounded-full">
              {docInfo.experience} years
            </button>
          </div>

          {/* ----- Doc About ----- */}
          <div>
            <p className="flex items-center gap-1 text-sm font-medium text-gray-900 mt-3">
              About <img className="w-3" src={assets.info_icon} alt="" />
            </p>
            <p className="text-sm text-gray-500 max-w-[700px] mt-1">
              {docInfo.about}
            </p>
          </div>

          <p className="text-gray-500 font-medium mt-4">
            Appointment fee:{" "}
            <span className="text-gray-600">
              {currencySymbol}
              {docInfo.fees}
            </span>
          </p>
        </div>
      </div>

      {/* Booking slots */}
      <div className="sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700">
        <p>Booking slots</p>
        <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4">
          {docSlots.length > 0 &&
            docSlots.map((item, index) => (
              <div
                onClick={() => setSlotIndex(index)}
                key={index}
                className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${
                  slotIndex === index
                    ? "bg-primary text-white"
                    : "border border-gray-200"
                }`}
              >
                <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                <p>{item[0] && item[0].datetime.getDate()}</p>
              </div>
            ))}
        </div>

        <div className="flex items-center gap-3 w-full overflow-x-scroll mt-4">
          {docSlots.length > 0 &&
            docSlots[slotIndex].map((item, index) => (
              <p
                onClick={() => setSlotTime(item.time)}
                key={index}
                className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${
                  item.time === slotTime
                    ? "bg-primary text-white"
                    : "text-gray-400 border border-gray-300"
                }`}
              >
                {item.time.toLowerCase()}
              </p>
            ))}
        </div>

      

{
  user.role === 'user' && (

    <div>
  {/* Reason for visit input field */}
  <div className="mt-4">
      <label htmlFor="reason" className="block text-sm font-medium text-gray-700">
        Reason for visit (optional)
      </label>
      <textarea
        id="reason"
        name="reason"
        rows="3"
        className="mt-1 p-2 block w-full sm:max-w-lg rounded-md border border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
        placeholder="Please briefly describe your symptoms or reason for consultation"
        value={bookingReason}
        onChange={(e) => setBookingReason(e.target.value)}
      ></textarea>
    </div>

    <button
    onClick={bookAppointment}
    disabled={loading || !slotTime }
    className={`${
      loading || !slotTime ? "bg-gray-400" : "bg-primary"
    } text-white text-sm font-light px-14 py-3 rounded-full my-6`}
  >
    {loading ? "Processing..." : "Book an appointment"}
  </button>
    </div>
    
    

)
}
      
      </div>

      {/* Listing Related Doctors */}
      <RelatedDoctors speciality={docInfo.speciality} docId={docId} />
    </div>
  ) : (
    <div className="flex justify-center items-center h-64">
      <p>Loading doctor information...</p>
    </div>
  );
};

export default Appointment;