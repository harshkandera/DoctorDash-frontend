import React, { useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "../components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../components/ui/form"
import { Input } from "../components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Textarea } from "../components/ui/textarea"
import { Checkbox } from "../components/ui/checkbox"
import { Link, useNavigate } from 'react-router-dom'
import { apiConnector } from "../service/apiConnector"
import { toast } from "sonner"
import { ImSpinner8 } from "react-icons/im"

const BaseUrl = import.meta.env.VITE_REACT_APP_URL

// Define specialities from the schema
const SPECIALITIES = [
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
]

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]

// Login schema
const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
})

// Registration schema
const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
  phone: z.string().min(10, { message: "Please enter a valid phone number" }),
  speciality: z.enum(SPECIALITIES, {
    message: "Please select a valid speciality",
  }),
  degree: z.string().min(2, { message: "Please enter your degree" }),
  experience: z.coerce.number().min(0, { message: "Experience must be a positive number" }),
  about: z.string().optional(),
  fees: z.coerce.number().min(0, { message: "Fees must be a positive number" }),
  availability: z.boolean().default(true),
  address: z.string().min(5, { message: "Please provide your clinic address" }),
})

const DoctorAuth = () => {
  const [activeTab, setActiveTab] = useState("login")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Login form
  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  // Registration form
  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      speciality: undefined,
      degree: "",
      experience: 0,
      about: "",
      fees: 0,
      address: "",
      availability: true,
    },
  })

  async function onLoginSubmit(values) {
    console.log("Login form submitted:", values)
    try {
      setLoading(true)
      const { email, password } = values
      
      const res = await apiConnector(
        "POST",
        BaseUrl + `/api/doctor/login`,
        { email, password }
      )
      
      if (res.data.success) {
        localStorage.setItem("token", res.data.token)
        localStorage.setItem("user", JSON.stringify(res.data.doctor))
        toast.success("Login successful")
        navigate("/doctor/dashboard")
      }
      
      setLoading(false)
      
    } catch (error) {
      console.log(error)
      toast.error(error.response?.data?.message || "Login failed")
      setLoading(false)
    }
  }

  async function onRegisterSubmit(values) {
    console.log("Registration form submitted:", values)
    try {
      setLoading(true)
      const { 
        name, 
        email, 
        password, 
        phone, 
        speciality, 
        degree, 
        experience, 
        about, 
        fees, 
        address, 
        availability 
      } = values
      
      const res = await apiConnector(
        "POST",
        BaseUrl + `/api/doctor/register`,
        { 
          name, 
          email, 
          password, 
          phone, 
          speciality, 
          degree, 
          experience, 
          about, 
          fees, 
          address, 
          availability 
        }
      )
      
      if (res.data.success) {
        localStorage.setItem("token", res.data.token)
        localStorage.setItem("user", JSON.stringify(res.data.doctor))
        toast.success("Registration successful")
        navigate("/doctor/dashboard")
      }
      
      setLoading(false)
      
    } catch (error) {
      console.log(error)
      toast.error(error.response?.data?.message || "Registration failed")
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
       <div className='text-2xl my-2 font-semibold text-zinc-700'>
        Doctor Login
      </div>
      <p className='mb-2'>
        Are you a patient ? <Link to='/login' className='text-primary font-semibold hover:underline'>Login here</Link>
      </p>
      <div className="w-full max-w-md mx-auto border rounded-xl shadow-lg p-6 bg-white">
        <Tabs defaultValue="login" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <div className="space-y-2 mb-4">
              <h2 className="text-2xl font-semibold">Doctor Login</h2>
              <p className="text-sm text-gray-500">Enter your credentials to access your account</p>
            </div>
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="doctor@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full bg-primary text-white"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <ImSpinner8 className="mr-2 h-4 w-4 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>
            </Form>
          
          </TabsContent>
          
          <TabsContent value="register">
            <div className="space-y-2 mb-4">
              <h2 className="text-2xl font-semibold">Doctor Registration</h2>
              <p className="text-sm text-gray-500">Create an account to get started</p>
            </div>
            <Form {...registerForm}>
              <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                <FormField
                  control={registerForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Dr. John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="doctor@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 234 567 8900" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="speciality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Speciality</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your speciality" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SPECIALITIES.map((speciality) => (
                            <SelectItem key={speciality} value={speciality}>
                              {speciality}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="degree"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Degree</FormLabel>
                      <FormControl>
                        <Input placeholder="MD, MBBS" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="experience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Years of Experience</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="fees"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Consultation Fees ($)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="about"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>About</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief description about your practice and expertise" 
                          className="resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Clinic Address</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Complete address of your clinic" 
                          className="resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {/* <FormField
                  control={registerForm.control}
                  name="availability"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Available for Appointments
                        </FormLabel>
                        <FormDescription>
                          Check if you're currently accepting new appointments
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                /> */}
                <Button 
                  type="submit" 
                  className="w-full bg-primary text-white"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <ImSpinner8 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default DoctorAuth