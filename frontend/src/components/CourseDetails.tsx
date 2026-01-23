import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, Users, Clock, BookOpen, CheckCircle, ShoppingCart, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  creatorId: string;
}

interface PurchasePayload {
  courseId: string
}

export default function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/v1/course/${courseId}`);
      setCourse(response.data.course);
    } catch (err: any) {
      console.error('Error fetching course:', err);
      setError('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const fetchIsPurchased = async () => {
    try {
      if (!courseId) {
        navigate('/courses');
        return;
      }
  
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/signin');
        return;
      }
  
      const response = await axios.get(
        "http://localhost:3000/api/v1/course/purchase",
        {
          params: { courseId },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      console.log(response.data); // { purchased: true/false }
    } catch (err) {
      console.error(err);
      setError("Failed to load purchase status");
    } finally {
      setLoading(false);
    }
  };  

  const handlePurchase = async () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      navigate('/signin');
      return;
    }

    setPurchasing(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(
        'http://localhost:3000/api/v1/course/purchase',
        { courseId },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setSuccess(response.data.message);
      
      // Redirect to user profile after 2 seconds
      setTimeout(() => {
        navigate('/user');
      }, 2000);
    } catch (err: any) {
      console.error('Purchase error:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        navigate('/signin');
      } else {
        setError(err.response?.data?.message || 'Failed to purchase course');
      }
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading course details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Course not found</h2>
          <Link to="/courses" className="text-indigo-600 hover:text-indigo-700">
            ← Back to courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/courses"
            className="flex items-center text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Courses
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
              <img
                src={course.imageUrl || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=400&fit=crop'}
                alt={course.title}
                className="w-full h-64 object-cover"
              />
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
                <p className="text-gray-600 text-lg mb-6">{course.description}</p>

                <div className="flex items-center gap-6 mb-6">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                    <span className="font-semibold">4.5</span>
                    <span className="text-gray-500 ml-1">(1,234 ratings)</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="h-5 w-5 mr-1" />
                    <span>1,234 students</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">What you'll learn</h2>
                  <div className="grid md:grid-cols-2 gap-3">
                    {[
                      'Master the fundamentals',
                      'Build real-world projects',
                      'Understand best practices',
                      'Get hands-on experience',
                      'Learn from industry experts',
                      'Gain practical skills'
                    ].map((item, index) => (
                      <div key={index} className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6 mt-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Content</h2>
                  <div className="space-y-3">
                    {[
                      { title: 'Introduction', lessons: 5, duration: '45min' },
                      { title: 'Getting Started', lessons: 8, duration: '1h 20min' },
                      { title: 'Core Concepts', lessons: 12, duration: '2h 15min' },
                      { title: 'Advanced Topics', lessons: 10, duration: '1h 50min' },
                      { title: 'Projects & Practice', lessons: 6, duration: '1h 30min' }
                    ].map((section, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900">{section.title}</h3>
                            <p className="text-sm text-gray-500">
                              {section.lessons} lessons · {section.duration}
                            </p>
                          </div>
                          <BookOpen className="h-5 w-5 text-gray-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-gray-900 mb-2">${course.price}</div>
                <p className="text-gray-600">One-time payment</p>
              </div>

              {/* Success Message */}
              {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-800">{success}</p>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <button
                onClick={handlePurchase}
                disabled={purchasing || !!success}
                className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-4"
              >
                <ShoppingCart className="h-5 w-5" />
                {purchasing ? 'Processing...' : success ? 'Purchased!' : 'Buy Now'}
              </button>

              <p className="text-center text-sm text-gray-500 mb-6">
                30-day money-back guarantee
              </p>

              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-gray-900 mb-3">This course includes:</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <Clock className="h-4 w-4 mr-2 text-gray-400" />
                    8 hours on-demand video
                  </li>
                  <li className="flex items-center">
                    <BookOpen className="h-4 w-4 mr-2 text-gray-400" />
                    41 lessons
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2 text-gray-400" />
                    Certificate of completion
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2 text-gray-400" />
                    Full lifetime access
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}