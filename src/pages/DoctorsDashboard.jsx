import React, { useState, useEffect, useRef } from 'react'
import { assets } from '../assets/assets' // Assuming you have an assets file
import { apiConnector } from '../service/apiConnector';
const BaseUrl = import.meta.env.VITE_REACT_APP_URL
import { toast } from "sonner"
import { use } from 'react';

// Mock data for demonstration. Replace with actual API calls in production
const initialAppointments = [
  { id: 1, patientName: 'John Doe', date: '2025-04-30', time: '10:00 AM', status: 'pending', issue: 'Regular checkup' },
  { id: 2, patientName: 'Sarah Smith', date: '2025-04-30', time: '11:30 AM', status: 'confirmed', issue: 'Headache and fever' },
  { id: 3, patientName: 'Mike Johnson', date: '2025-05-01', time: '09:00 AM', status: 'completed', issue: 'Follow-up on treatment' },
  { id: 4, patientName: 'Emily Wilson', date: '2025-05-02', time: '03:30 PM', status: 'pending', issue: 'Skin condition' }
]


// Define specialization options based on the mongoose schema
const specializations = [
  'Cardiologist', 
  'Dermatologist', 
  'Psychiatrist', 
  'Dentist', 
  'General Physician',
  'Gyenocologist',
  'Pediatrician',
  'Neurologist',
  'Gastrologist',
  'Orthopaedist'
];

function DoctorsDashboard() {
  const [activeTab, setActiveTab] = useState('appointments')
  const [appointments, setAppointments] = useState(initialAppointments)
  const fileInputRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user'))
  
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await apiConnector("GET", BaseUrl + `/api/doctor/appointments/`+ user._id);
        console.log(res);
        setAppointments(res.data.bookings);
      } catch (error) {
        console.log(error);
        toast.error("Failed to fetch appointments");
      }
    };    
    fetchAppointments();
  }, []);


  const [image, setImage] = useState(null);


  // const headers = {
  //   'Authorization': `Bearer ${token}`,
  // };

  const handleDeleteImage = () => {
    setImage(null);
    inputRef.current.value = "";
  };

  const [imageLoading, setImageLoading] = useState(false);

  const [doctorProfile, setDoctorProfile] = useState()
  
  const [availability, setAvailability] = useState({
    monday: [{ start: '09:00', end: '09:30', isAvailable: true }],
    tuesday: [{ start: '09:00', end: '09:30', isAvailable: true }],
    wednesday: [{ start: '09:00', end: '09:30', isAvailable: true }],
    thursday: [{ start: '09:00', end: '09:30', isAvailable: true }],
    friday: [{ start: '09:00', end: '09:30', isAvailable: true }],
    saturday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    sunday: [{ start: '09:00', end: '09:30', isAvailable: false }]
  });
  


  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editedProfile, setEditedProfile] = useState({...doctorProfile})
  const [selectedDay, setSelectedDay] = useState(null)
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [previewImage, setPreviewImage] = useState(null);


  useEffect(() => {
    const fetchDoctorProfile = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        const userData = JSON.parse(storedUser);
  
        const response = await apiConnector('GET', BaseUrl + '/api/doctor/' + userData._id);
  
        setDoctorProfile(response.data.doctor);
        setEditedProfile(response.data.doctor);
  
        console.log(response);
      } catch (error) {
        console.log(error);
      }
    };
  
    fetchDoctorProfile();
  }, []);
  

  const updateAppointmentStatus = async (id, newStatus) => {
    try {


      const res = await apiConnector(
        "POST",
        `${BaseUrl}/api/booking/update/${id}`,
        { status: newStatus }
      );
  
      if (res?.data?.success) {
        setAppointments(prevAppointments =>
          prevAppointments.map(appointment =>
            appointment._id === id ? { ...appointment, status: newStatus } : appointment
          )
        );
      } else {
        console.error("Failed to update status:", res?.data?.message || "Unknown error");
      }
    } catch (error) {
      console.error("Error updating appointment status:", error);
    }
  };

  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);

      setPreviewImage(imageUrl);

      setEditedProfile({...editedProfile, profilePic: imageUrl});

        setImage(file);
      
      // In a real app, you would upload this to a server
      // const formData = new FormData();
      // formData.append('image', file);
      // uploadImageToServer(formData);
    }
  }

  const handleProfileUpdate = async () => {

    setDoctorProfile(editedProfile)

    setIsEditingProfile(false)
    setPreviewImage(null)
    


    // Save to localStorage for demo purposes
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    localStorage.setItem('user', JSON.stringify({...user, ...editedProfile}))


    try {
      
      const formData = new FormData();

      formData.append('image', image);

      formData.append('name', editedProfile.name);
      formData.append('email', editedProfile.email);
      formData.append('phone', editedProfile.phone);
      formData.append('speciality', editedProfile.speciality);
      formData.append('degree', editedProfile.degree);
      formData.append('experience', editedProfile.experience);
      formData.append('about', editedProfile.about);
      formData.append('fees', editedProfile.fees);
      formData.append('availability', editedProfile.availability);
      formData.append('timeSlots', editedProfile.timeSlots);
      formData.append('address', editedProfile.address);

      const response = await apiConnector('POST', BaseUrl + '/api/doctor/update/' + user._id, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log(response)

      if(response.data.success) {
        toast.success("Profile updated successfully")
      }


    } catch (error) {
      console.log(error)
      toast.error(error.response?.data?.message || "Profile update failed");
    }

    
    // In a real app, you would make an API call here
    // Example: await updateDoctorProfileAPI(editedProfile)
  }

  const updateAvailabilityForDay = (day, updatedSlots) => {
    setAvailability(prev => ({
      ...prev,
      [day]: updatedSlots
    }))
    
    // In a real app, you would make an API call here
    // Example: await updateDoctorAvailabilityAPI(day, updatedSlots)
  }
  
  const toggleDayAvailability = (day, index) => {
    const updatedAvailability = {...availability}
    updatedAvailability[day][index].isAvailable = !updatedAvailability[day][index].isAvailable
    setAvailability(updatedAvailability)
  }

  const toggleGeneralAvailability = () => {
    const updatedProfile = {
      ...editedProfile,
      availability: !editedProfile.availability
    };
    setEditedProfile(updatedProfile);
  }

  const addTimeSlotToDay = (day) => {
    const lastSlot = availability[day][availability[day].length - 1]
    const newSlot = {
      start: lastSlot.end,
      end: incrementTimeByHour(lastSlot.end),
      isAvailable: true
    }
    
    const updatedDaySlots = [...availability[day], newSlot]
    updateAvailabilityForDay(day, updatedDaySlots)
  }
  
  const removeTimeSlot = (day, index) => {
    if (availability[day].length > 1) {
      const updatedSlots = availability[day].filter((_, i) => i !== index)
      updateAvailabilityForDay(day, updatedSlots)
    }
  }
  
  const updateTimeSlot = (day, index, field, value) => {
    const updatedSlots = [...availability[day]]
    updatedSlots[index] = {
      ...updatedSlots[index],
      [field]: value
    }
    updateAvailabilityForDay(day, updatedSlots)
  }
  
  const incrementTimeByHour = (time) => {
    const [hours, minutes] = time.split(':').map(Number)
    const newHours = (hours + 1) % 24
    return `${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  }

  // Filter appointments based on status
  const filteredAppointments = filterStatus === 'all' 
    ? appointments 
    : appointments.filter(app => app.status === filterStatus)

  // Dashboard tabs
  const renderAppointmentsTab = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Appointments</h2>
        <div className="flex items-center">
          <label htmlFor="status-filter" className="mr-2 text-sm text-gray-600">Filter:</label>
          <select 
            id="status-filter"
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      
      {filteredAppointments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No appointments found for the selected filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead>
              <tr className="bg-gray-100 text-gray-600 text-sm leading-normal">
                <th className="py-3 px-4 text-left">Patient</th>
                <th className="py-3 px-4 text-left">Date</th>
                <th className="py-3 px-4 text-left">Time</th>
                <th className="py-3 px-4 text-left">Issue</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm">
              {filteredAppointments.map(appointment => (
                <tr key={appointment.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-4">{appointment?.user?.name}</td>
                  <td className="py-3 px-4">{appointment.date}</td>
                  <td className="py-3 px-4">{appointment.timeSlot}</td>
                  <td className="py-3 px-4">{appointment.reason}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {appointment.status === 'pending' && (
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}
                          className="bg-green-500 text-white px-2 py-1 rounded text-xs"
                        >
                          Confirm
                        </button>
                        <button 
                          onClick={() => updateAppointmentStatus(appointment._id, 'cancelled')}
                          className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                    {appointment.status === 'confirmed' && (
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => updateAppointmentStatus(appointment._id, 'completed')}
                          className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
                        >
                          Complete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
  

  const renderProfileTab = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Doctor Profile</h2>
        {!isEditingProfile && (
          <button 
            onClick={() => setIsEditingProfile(true)}
            className="bg-primary text-white px-4 py-2 rounded-md text-sm"
          >
            Edit Profile
          </button>
        )}
      </div>

      {isEditingProfile ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col space-y-4">
            <div className="md:col-span-2 flex justify-center mb-4">
              <div className="relative">
                <img 
                  src={previewImage || editedProfile.image} 
                  alt="Profile" 
                  className="w-40 h-40 rounded-full object-cover"
                />
                <button 
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleImageChange}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input 
                type="text" 
                value={editedProfile.name} 
                onChange={(e) => setEditedProfile({...editedProfile, name: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <select 
                value={editedProfile.specialization} 
                onChange={(e) => setEditedProfile({...editedProfile, specialization: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
              <input 
                type="number" 
                value={editedProfile.experience} 
                onChange={(e) => setEditedProfile({...editedProfile, experience: Number(e.target.value)})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fees</label>
              <input 
                type="number" 
                value={editedProfile.fees} 
                onChange={(e) => setEditedProfile({...editedProfile, fees: Number(e.target.value)})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                min="0"
              />
            </div>

            <div>
              <div className="flex items-center mb-2">
                <input 
                  type="checkbox" 
                  id="availability-toggle"
                  checked={editedProfile.availability} 
                  onChange={toggleGeneralAvailability}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label htmlFor="availability-toggle" className="ml-2 block text-sm text-gray-700">
                  Available for Appointments (General)
                </label>
              </div>
              <p className="text-xs text-gray-500">
                When disabled, patients won't be able to book appointments with you.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Education</label>
              <input 
                type="text" 
                value={editedProfile.degree} 
                onChange={(e) => setEditedProfile({...editedProfile, degree: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input 
                type="text" 
                value={editedProfile.phone} 
                onChange={(e) => setEditedProfile({...editedProfile, phone: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                value={editedProfile.email} 
                onChange={(e) => setEditedProfile({...editedProfile, email: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input 
                type="text" 
                value={editedProfile.address} 
                onChange={(e) => setEditedProfile({...editedProfile, address: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea 
                value={editedProfile.about} 
                onChange={(e) => setEditedProfile({...editedProfile, about: e.target.value})}
                rows="3" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              ></textarea>
            </div>
          </div>
          
          <div className="md:col-span-2 flex justify-end space-x-4 mt-4">
            <button 
              onClick={() => {
                setIsEditingProfile(false);
                setPreviewImage(null);
                setEditedProfile({...doctorProfile});
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm"
            >
              Cancel
            </button>
            <button 
              onClick={handleProfileUpdate}
              className="bg-primary text-white px-4 py-2 rounded-md text-sm"
            >
              Save Changes
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <div className="flex flex-col items-center">
              <img 
                src={doctorProfile.image} 
                alt={doctorProfile.name} 
                className="w-40 h-40 rounded-full object-cover mb-4"
              />
              <h3 className="text-lg font-medium">{doctorProfile.name}</h3>
              <p className="text-gray-600">{doctorProfile.specialization}</p>
              <div className="mt-2 flex items-center">
                <span className={`inline-block w-3 h-3 rounded-full mr-2 ${doctorProfile.availability ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <span className="text-sm text-gray-600">
                  {doctorProfile.availability ? 'Available for appointments' : 'Not available for appointments'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Experience</h4>
                <p>{doctorProfile.experience} years</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Consultation Fees</h4>
                <p>${doctorProfile.fees}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Education</h4>
                <p>{doctorProfile.degree}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Phone</h4>
                <p>{doctorProfile.phone}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Email</h4>
                <p>{doctorProfile.email}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500">Address</h4>
                <p>{doctorProfile.address}</p>
              </div>
            </div>
            
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-500">Bio</h4>
              <p className="text-gray-700">{doctorProfile.about}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const renderAvailabilityTab = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Availability Schedule</h2>
        <div className="flex items-center">
          <input 
            type="checkbox" 
            id="global-availability"
            checked={doctorProfile.availability} 
            onChange={() => {
              const updatedProfile = {
                ...doctorProfile,
                availability: !doctorProfile.availability
              };
              setDoctorProfile(updatedProfile);
              
              // Save to localStorage for demo purposes
              const user = JSON.parse(localStorage.getItem('user') || '{}')
              localStorage.setItem('user', JSON.stringify({...user, ...updatedProfile}))
            }}
            className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
          />
          <label htmlFor="global-availability" className="ml-2 block text-sm text-gray-700">
            Available for Appointments
          </label>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
        {Object.keys(availability).map(day => (
          <div key={day} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium capitalize">{day}</h3>
              <button 
                onClick={() => {
                  setSelectedDay(day);
                  setShowAvailabilityModal(true);
                }}
                className="text-primary text-sm"
              >
                Edit
              </button>
            </div>
            
            {availability[day].map((slot, index) => (
              <div key={index} className={`mb-1 text-sm ${!slot.isAvailable ? 'text-gray-400' : ''}`}>
                <div className="flex items-center">
                  <span className={`w-3 h-3 rounded-full mr-2 ${slot.isAvailable ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  {slot.start} - {slot.end}
                </div>
              </div>
            ))}
            
            {availability[day].every(slot => !slot.isAvailable) && (
              <p className="text-sm text-gray-500 italic mt-2">Not available</p>
            )}
          </div>
        ))}
      </div>
      
      {/* Modal for editing time slots */}
      {showAvailabilityModal && selectedDay && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium capitalize">{selectedDay} Availability</h3>
              <button 
                onClick={() => setShowAvailabilityModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {availability[selectedDay].map((slot, index) => (
                <div key={index} className="border border-gray-200 rounded p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`available-${index}`}
                        checked={slot.isAvailable}
                        onChange={() => toggleDayAvailability(selectedDay, index)}
                        className="mr-2"
                      />
                      <label htmlFor={`available-${index}`} className="text-sm font-medium">
                        Available
                      </label>
                    </div>
                    
                    {availability[selectedDay].length > 1 && (
                      <button 
                        onClick={() => removeTimeSlot(selectedDay, index)}
                        className="text-red-500 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">From</label>
                      <input 
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateTimeSlot(selectedDay, index, 'start', e.target.value)}
                        className="w-full border border-gray-300 rounded p-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">To</label>
                      <input 
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateTimeSlot(selectedDay, index, 'end', e.target.value)}
                        className="w-full border border-gray-300 rounded p-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              <button
                onClick={() => addTimeSlotToDay(selectedDay)}
                className="w-full bg-gray-100 text-gray-700 py-2 rounded-md text-sm hover:bg-gray-200"
              >
                + Add Another Time Slot
              </button>
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowAvailabilityModal(false)}
                className="bg-primary text-white px-4 py-2 rounded-md text-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Doctor's Dashboard</h1>
      
      {/* Dashboard Navigation Tabs */}
      <div className="flex border-b mb-6">
        <button 
          className={`px-6 py-2 text-sm font-medium ${activeTab === 'appointments' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          onClick={() => setActiveTab('appointments')}
        >
          Appointments
        </button>
        <button 
          className={`px-6 py-2 text-sm font-medium ${activeTab === 'availability' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          onClick={() => setActiveTab('availability')}
        >
          Availability
        </button>
        <button 
          className={`px-6 py-2 text-sm font-medium ${activeTab === 'profile' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile
        </button>
      </div>
      
      {/*{/* Tab Content */}
      {activeTab === 'appointments' && renderAppointmentsTab()}
      {activeTab === 'profile' && renderProfileTab()}
      {activeTab === 'availability' && renderAvailabilityTab()}
    </div>
  )
}

// Function to convert the availability state structure to match the mongoose schema format
// This would be used when saving to database
const convertAvailabilityToTimeSlots = (availability) => {
  return Object.keys(availability).map(day => {
    const capitalizedDay = day.charAt(0).toUpperCase() + day.slice(1);
    const slots = availability[day]
      .filter(slot => slot.isAvailable)
      .map(slot => `${slot.start}-${slot.end}`);
    
    return {
      day: capitalizedDay,
      slots: slots
    };
  }).filter(day => day.slots.length > 0);
};

// Function to convert the mongoose schema format to the component's state structure
// This would be used when loading from database
const convertTimeSlotsToAvailability = (timeSlots) => {
  const defaultAvailability = {
    monday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    tuesday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    wednesday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    thursday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    friday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    saturday: [{ start: '09:00', end: '09:30', isAvailable: false }],
    sunday: [{ start: '09:00', end: '09:30', isAvailable: false }]
  };

  if (!timeSlots || timeSlots.length === 0) {
    return defaultAvailability;
  }

  const result = {...defaultAvailability};

  timeSlots.forEach(daySlot => {
    const day = daySlot.day.toLowerCase();
    if (result[day]) {
      // Clear default slots first
      result[day] = [];
      
      // Add the slots from the schema
      daySlot.slots.forEach(slotString => {
        const [start, end] = slotString.split('-');
        result[day].push({
          start,
          end,
          isAvailable: true
        });
      });
      
      // If no slots were added, add back a default one
      if (result[day].length === 0) {
        result[day] = [{ start: '09:00', end: '09:30', isAvailable: false }];
      }
    }
  });

  return result;
};

export default DoctorsDashboard