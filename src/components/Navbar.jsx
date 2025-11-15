import React, { useState, useEffect } from 'react'
import { assets } from '../assets/assets'
import { NavLink, useNavigate } from 'react-router-dom'
import { FaCircleUser } from "react-icons/fa6";
import { Link } from 'react-router-dom'
const Navbar = () => {
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)
  const [token, setToken] = useState(false)
  const [user, setUser] = useState(null)

  // Check for user and token in local storage on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    
    if (storedToken) {
      setToken(true)
      
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (error) {
          console.error('Error parsing user data from local storage:', error)
          // Clear invalid data
          localStorage.removeItem('user')
        }
      }
    }
  }, [])

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(false)
    setUser(null)
    navigate('/')
  }

  return (
    <div className='flex items-center justify-between text-sm py-4 mb-5 border-b border-b-gray-400'>
      <Link to='/'>
      <div className='text-primary text-3xl font-bold'>
        DOCTORS
      </div>
      </Link>
     
      <ul className='md:flex items-start gap-5 font-medium hidden'>
        <NavLink to='/' >
          <li className='py-1'>HOME</li>
          <hr className='border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden' />
        </NavLink>
        <NavLink to='/doctors' >
          <li className='py-1'>ALL DOCTORS</li>
          <hr className='border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden' />
        </NavLink>
        <NavLink to='/about' >
          <li className='py-1'>ABOUT</li>
          <hr className='border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden' />
        </NavLink>
        <NavLink to='/contact' >
          <li className='py-1'>CONTACT</li>
          <hr className='border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden' />
        </NavLink>
        
        {/* Conditional navigation based on user role */}
        {token && user?.role === 'doctor' && (
          <NavLink to='/doctor/dashboard' >
            <li className='py-1'>DASHBOARD</li>
            <hr className='border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden' />
          </NavLink>
        )}
        
        {token && user?.role === 'user' && (
          <NavLink to='/my-appointments' >
            <li className='py-1'>MY APPOINTMENTS</li>
            <hr className='border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden' />
          </NavLink>
        )}
      </ul>

      <div className='flex items-center gap-4'>
        {
          token
            ? <div className='flex items-center gap-2 cursor-pointer group relative'>
              {
                user?.image ?  <img 
                className='w-8 rounded-full' 
                src={user?.image || assets.image} 
                alt={user?.name || "User"} 
              /> : <FaCircleUser className='text-3xl text-primary rounded-full' />
              }
             
              <span className="hidden md:block text-sm font-medium truncate max-w-24">
                {user?.name || "User"}
              </span>
              <img className='w-2.5' src={assets.dropdown_icon} alt="" />
              <div className='absolute top-0 right-0 pt-14 text-base font-medium text-gray-600 z-20 hidden group-hover:block'>
                
                <div className='min-w-48 bg-stone-100 rounded flex flex-col gap-4 p-4'>
                  {
                    user?.role === 'user' && (<p onClick={() =>  navigate('/my-profile')} className='hover:text-black cursor-pointer'>My Profile</p>
                    )
                  }
                  
                  {/* Role-specific dropdown options */}
                  {user?.role === 'doctor' ? (
                    <p onClick={() => navigate('/doctor/dashboard')} className='hover:text-black cursor-pointer'>Dashboard</p>
                  ) : (
                    <p onClick={() => navigate('/my-appointments')} className='hover:text-black cursor-pointer'>My Appointments</p>
                  )}
                  
                  <p onClick={handleLogout} className='hover:text-black cursor-pointer'>Logout</p>
                </div>
              </div>
            </div>
            : <button onClick={() => navigate('/login')} className='bg-primary text-white px-8 py-3 rounded-full font-light hidden md:block'>SignUp / SignIn</button>
        }
        <img onClick={() => setShowMenu(true)} className='w-6 md:hidden' src={assets.menu_icon} alt="" />

        {/* ---- Mobile Menu ---- */}
        <div className={`md:hidden right-0 top-0 bottom-0 z-20 overflow-hidden bg-white transition-all ${showMenu ? 'fixed w-full' : 'h-0 w-0'}`}>
          <div className='flex items-center justify-between px-5 py-6'>
            <img src={assets.logo} className='w-36' alt="" />
            <img onClick={() => setShowMenu(false)} src={assets.cross_icon} className='w-7' alt="" />
          </div>
          <ul className='flex flex-col items-center gap-2 mt-5 px-5 text-lg font-medium'>
            <NavLink onClick={() => setShowMenu(false)} to='/'><p className='px-4 py-2 rounded full inline-block'>HOME</p></NavLink>
            <NavLink onClick={() => setShowMenu(false)} to='/doctors' ><p className='px-4 py-2 rounded full inline-block'>ALL DOCTORS</p></NavLink>
            <NavLink onClick={() => setShowMenu(false)} to='/about' ><p className='px-4 py-2 rounded full inline-block'>ABOUT</p></NavLink>
            <NavLink onClick={() => setShowMenu(false)} to='/contact' ><p className='px-4 py-2 rounded full inline-block'>CONTACT</p></NavLink>
            
            {/* Role-specific mobile menu links */}
            {token && user?.role === 'doctor' && (
              <NavLink onClick={() => setShowMenu(false)} to='/doctor/dashboard'>
                <p className='px-4 py-2 rounded full inline-block'>DASHBOARD</p>
              </NavLink>
            )}
            
            {token && user?.role === 'user' && (
              <NavLink onClick={() => setShowMenu(false)} to='/my-appointments'>
                <p className='px-4 py-2 rounded full inline-block'>MY APPOINTMENTS</p>
              </NavLink>
            )}
            
            {/* Show login/logout in mobile menu */}
            {token ? (
              <div className='mt-4 border-t w-full pt-4'>
                <div className='flex items-center justify-center gap-2 mb-3'>
                  <img 
                    className='w-8 rounded-full' 
                    src={user?.image || assets.profile_pic} 
                    alt="" 
                  />
                  <span className="text-sm font-medium">
                    {user?.name || "User"}
                  </span>
                </div>
                <div className='flex flex-col gap-2 items-center'>
                  <p onClick={() => {setShowMenu(false); navigate('/my-profile')}} className='px-4 py-2 cursor-pointer'>My Profile</p>
                  
                  {/* Role-specific mobile menu options */}
                  {user?.role === 'doctor' ? (
                    <p onClick={() => {setShowMenu(false); navigate('/doctor/dashboard')}} className='px-4 py-2 cursor-pointer'>Dashboard</p>
                  ) : (
                    <p onClick={() => {setShowMenu(false); navigate('/my-appointments')}} className='px-4 py-2 cursor-pointer'>My Appointments</p>
                  )}
                  
                  <button 
                    onClick={() => {handleLogout(); setShowMenu(false);}} 
                    className='bg-primary text-white px-8 py-2 rounded-full font-light mt-2'
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => {setShowMenu(false); navigate('/login');}} 
                className='bg-primary text-white px-8 py-2 rounded-full font-light mt-4'
              >
                SignUp / SignIn
              </button>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Navbar