// src/pages/User.tsx
import { useEffect, useState } from 'react';
import { User as UserIcon, Mail, Phone, MapPin, Edit, BookOpen, Award, Clock, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Course {
  id: number;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  students?: number;
  revenue?: number;
  status?: string;
}

interface Purchase {
  id: string;
  userId: string;
  courseId: string;
}

interface UserData {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
}

export default function User() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('courses');
  const [isEditing, setIsEditing] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    if (!token || userType !== 'user') {
        navigate('/signin');
        return;
    }

    fetchUserData();
    fetchPurchasedCourses();
  }, [navigate]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get<{ user: UserData }>(
        'http://localhost:3000/api/v1/user/data',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setUserData(response.data.user);
    } catch (err: any) {
      console.error('Error fetching user data:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        navigate('/signin');
      }
    }
  };

  const fetchPurchasedCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get<{
        courseData: Course[];
        purchases: Purchase[];
      }>(
        'http://localhost:3000/api/v1/user/purchases',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
        
      console.log('Courses:', response.data.courseData);
      console.log('Purchases:', response.data.purchases);
      
      setCourses(response.data.courseData || []);
      setPurchases(response.data.purchases || []);
    } catch (err: any) {
      console.error('Error fetching courses:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        navigate('/signin');
      }
    } finally {
      setLoading(false);
    }
  };

  const completedCourses = [
    {
      id: 1,
      title: 'JavaScript Fundamentals',
      completedDate: 'December 2024',
      certificate: true,
      instructor: 'Alex Kumar'
    },
    {
      id: 2,
      title: 'HTML & CSS Basics',
      completedDate: 'November 2024',
      certificate: true,
      instructor: 'Sarah Johnson'
    }
  ];

  const stats = [
    { title: 'Enrolled Courses', value: courses.length.toString(), icon: BookOpen, color: 'bg-blue-500' },
    { title: 'Completed', value: '2', icon: Award, color: 'bg-green-500' },
    { title: 'Learning Hours', value: '124', icon: Clock, color: 'bg-purple-500' },
    { title: 'Current Streak', value: '7 days', icon: TrendingUp, color: 'bg-orange-500' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Profile Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {!userData ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="text-gray-500 mt-4">Loading profile...</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col items-center">
                    <div className="h-24 w-24 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                      <UserIcon className="h-12 w-12 text-indigo-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">
                      {userData.firstname} {userData.lastname}
                    </h2>
                    <p className="text-gray-600 text-sm mb-4">Student since January 2024</p>
                    
                    <button // TODO: add edit profile logic
                      onClick={() => setIsEditing(!isEditing)}
                      className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center gap-2 mb-4"
                    >
                      <Edit className="h-4 w-4" />
                      Edit Profile
                    </button>
                  </div>

                  <div className="border-t border-gray-200 pt-4 mt-4 space-y-3">
                    <div className="flex items-center text-gray-600">
                      <Mail className="h-5 w-5 mr-3" />
                      <span className="text-sm">{userData.email}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Phone className="h-5 w-5 mr-3" />
                      <span className="text-sm">+1 (555) 123-4567</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-5 w-5 mr-3" />
                      <span className="text-sm">San Francisco, CA</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                    <p className="text-gray-600 text-sm">
                      Passionate learner focused on web development and data science. Always looking to expand my skills and knowledge.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm p-4">
                  <div className={`${stat.color} p-2 rounded-lg inline-block mb-2`}>
                    <stat.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-gray-600 text-xs mb-1">{stat.title}</h3>
                  <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="border-b border-gray-200">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('courses')}
                    className={`px-6 py-4 font-semibold ${
                      activeTab === 'courses'
                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    My Courses
                  </button>
                  <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-6 py-4 font-semibold ${
                      activeTab === 'completed'
                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Completed
                  </button>
                  <button
                    onClick={() => setActiveTab('certificates')}
                    className={`px-6 py-4 font-semibold ${
                      activeTab === 'certificates'
                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Certificates
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* My Courses Tab */}
                {activeTab === 'courses' && (
                  <div className="space-y-4">
                    {loading ? (
                      <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                        <p className="text-gray-500 mt-4">Loading your courses...</p>
                      </div>
                    ) : courses.length === 0 ? (
                      <div className="text-center py-12">
                        <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Courses Yet</h3>
                        <p className="text-gray-500 mb-4">
                          You haven't enrolled in any courses yet. Start learning today!
                        </p>
                        <button 
                          onClick={() => navigate('/')}
                          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                        >
                          Browse Courses
                        </button>
                      </div>
                    ) : (
                      courses.map(course => (
                        <div key={course.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition">
                          <div className="flex flex-col sm:flex-row">
                            <img
                              src={course.imageUrl || 'https://via.placeholder.com/300x200'}
                              alt={course.title}
                              className="w-full sm:w-48 h-32 object-cover"
                            />
                            <div className="flex-1 p-4">
                              <h3 className="text-lg font-semibold text-gray-900 mb-1">{course.title}</h3>
                              <p className="text-sm text-gray-600 mb-3">{course.description}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-indigo-600">${course.price}</span>
                                <button className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm">
                                  Continue Learning →
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Completed Tab */}
                {activeTab === 'completed' && (
                  <div className="space-y-4">
                    {completedCourses.map(course => (
                      <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{course.title}</h3>
                            <p className="text-sm text-gray-600 mb-2">by {course.instructor}</p>
                            <p className="text-sm text-gray-500">Completed {course.completedDate}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {course.certificate && (
                              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                <Award className="h-3 w-3" />
                                Certified
                              </div>
                            )}
                          </div>
                        </div>
                        {course.certificate && (
                          <button className="mt-3 text-indigo-600 hover:text-indigo-700 font-semibold text-sm">
                            View Certificate →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Certificates Tab */}
                {activeTab === 'certificates' && (
                  <div className="text-center py-12">
                    <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Your Certificates</h3>
                    <p className="text-gray-500 mb-4">
                      You have earned {completedCourses.filter(c => c.certificate).length} certificates
                    </p>
                    <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition">
                      View All Certificates
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}