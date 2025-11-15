import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiConnector } from "../service/apiConnector";

const BaseUrl = import.meta.env.VITE_REACT_APP_URL;

const Doctors = () => {
  const { speciality } = useParams();
  const [doctors, setDoctors] = useState([]);
  const [showFilter, setShowFilter] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        let url = speciality 
          ? `${BaseUrl}/api/doctor/speciality/${speciality}` 
          : `${BaseUrl}/api/doctors`;

        const res = await apiConnector("GET", url);
        console.log(res);
        setDoctors(res.data.doctors);
      } catch (error) {
        console.error(error);
      }
    };

    fetchDoctors();
  }, [speciality]);

  const specialities = [
   'Cardiologist', 'Dermatologist', 'Psychiatrist', 'Dentist', 'General Physician','Gyenocologist','Pediatrician','Neurologist','Gastrologist','Orthopaedist'];

  return (
    <div>
      <p className="text-gray-600">Browse through the doctors specialist.</p>
      <div className="flex flex-col sm:flex-row items-start gap-5 mt-5">
        <button
          onClick={() => setShowFilter(!showFilter)}
          className={`py-1 px-3 border rounded text-sm transition-all sm:hidden ${
            showFilter ? "bg-primary text-white" : ""
          }`}
        >
          Filters
        </button>

        {/* Filter Buttons */}
        <div
          className={`flex-col gap-4 text-sm text-gray-600 ${
            showFilter ? "flex" : "hidden sm:flex"
          }`}
        >
          {specialities.map((item, idx) => (
            <p
              key={idx}
              onClick={() => 
                speciality === item 
                  ? navigate("/doctors")
                  : navigate(`/doctors/${item}`)
              }
              className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${
                speciality === item ? "bg-indigo-100 text-black" : ""
              }`}
            >
              {item}
            </p>
          ))}
        </div>

        {/* Doctor Cards */}
        <div className="w-full grid grid-cols-auto gap-4 gap-y-6">
          {doctors.map((item, index) => (
            <div
              onClick={() => {
                navigate(`/appointment/${item._id}`);
                window.scrollTo(0, 0);
              }}
              className="border border-indigo-200 rounded-xl overflow-hidden cursor-pointer hover:translate-y-[-10px] transition-all duration-500"
              key={index}
            >
              <img className="bg-indigo-50" src={item.image} alt="" />
              <div className="p-4">
                <div className="flex items-center gap-2 text-sm text-center text-green-500">
                  <p className="w-2 h-2 bg-green-500 rounded-full"></p>
                  <p>Available</p>
                </div>
                <p className="text-neutral-800 text-lg font-medium">
                  {item.name}
                </p>
                <p className="text-zinc-600 text-sm">{item.speciality}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
