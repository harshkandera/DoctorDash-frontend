import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { apiConnector } from '../service/apiConnector'
const BaseUrl = import.meta.env.VITE_REACT_APP_URL;

const MyAppointments = () => {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [cancellingIds, setCancellingIds] = useState([]) // Track IDs of appointments being cancelled

    const fetchUserAppointments = async () => {
        try {
            const storedUser = localStorage.getItem('user')
            const userData = JSON.parse(storedUser)
            
            if (!userData || !userData._id) {
                setError("User not logged in")
                setLoading(false)
                return
            }

            const response = await apiConnector(
                'GET', 
                `${BaseUrl}/api/user/appointments/${userData._id}`
            )
            
            if (response.data.success) {
                setAppointments(response.data.bookings)
            } else {
                setError("Failed to fetch appointments")
            }
        } catch (error) {
            console.error("Error fetching appointments:", error)
            setError("Something went wrong while fetching appointments")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUserAppointments()
    }, [])

    const handleCancelAppointment = async (bookingId) => {
        try {
            // Add this ID to the cancelling list
            setCancellingIds(prev => [...prev, bookingId])
            
            const response = await apiConnector(
                'POST', 
                `${BaseUrl}/api/booking/update/${bookingId}`,
                {
                    status: 'cancelled'
                }
            )
            
            if (response.data.success) {
                // Refresh the appointments list
                await fetchUserAppointments()
                alert("Appointment cancelled successfully")
            } else {
                alert("Failed to cancel appointment")
            }
        } catch (error) {
            console.error("Error cancelling appointment:", error)
            alert("Something went wrong while cancelling the appointment")
        } finally {
            // Remove this ID from the cancelling list
            setCancellingIds(prev => prev.filter(id => id !== bookingId))
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading appointments...</div>
    }

    if (error) {
        return <div className="text-center py-8 text-red-600">{error}</div>
    }

    if (appointments.length === 0) {
        return (
            <div>
                <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My appointments</p>
                <div className="text-center py-8">No appointments found</div>
            </div>
        )
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString)
        const options = { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric',
            hour: '2-digit', 
            minute: '2-digit' 
        }
        return date.toLocaleDateString('en-US', options)
    }

    return (
        <div>
            <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My appointments</p>
            <div className=''>
                {appointments.map((booking, index) => {
                    const isCancelling = cancellingIds.includes(booking._id);
                    
                    return (
                        <div key={booking._id || index} className='grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b'>
                            <div>
                                <img className='w-32 bg-indigo-50' src={booking.doctor?.image} alt={booking.doctor?.name} />
                            </div>
                            <div className='flex-1 text-sm text-zinc-600'>
                                <p className='text-neutral-800 font-semibold'>{booking.doctor?.name}</p>
                                <p>{booking.doctor?.speciality}</p>
                                <p className='text-zinc-700 font-medium mt-1'>Address:</p>
                                <p className='text-xs'>{booking.doctor?.address?.line1}</p>
                                <p className='text-xs'>{booking.doctor?.address?.line2}</p>
                                <p className='text-xs mt-1'>
                                    <span className='text-sm text-neutral-700 font-medium'>Date & Time:</span> {formatDate(booking.date)}
                                </p>
                                {booking.status && (
                                    <p className={`mt-2 inline-block px-2 py-1 rounded text-xs font-medium ${
                                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' : 
                                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                    </p>
                                )}
                            </div>
                            <div></div>
                            <div className='flex flex-col gap-2 justify-end'>
                                {booking.status !== 'cancelled' && (
                                    <button 
                                        className='text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-red-600 hover:text-white transition-all duration-300'
                                        onClick={() => handleCancelAppointment(booking._id)}
                                        disabled={isCancelling}
                                    >
                                        {isCancelling ? 'Cancelling...' : 'Cancel appointment'}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

export default MyAppointments