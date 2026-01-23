// src/pages/Admin.tsx
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, BookOpen, DollarSign, TrendingUp, Search } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog"
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';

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

export default function Admin() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchQuery, setSearchQuery] = useState('');
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState(0);
    const [imageUrl, setImageUrl] = useState("");
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);

    const stats = [
        { title: 'Total Students', value: '12,543', change: '+12%', icon: Users, color: 'bg-blue-500' },
        { title: 'Active Courses', value: courses.length.toString(), change: '+3', icon: BookOpen, color: 'bg-green-500' },
        { title: 'Revenue', value: '$125,430', change: '+18%', icon: DollarSign, color: 'bg-purple-500' },
        { title: 'Enrollments', value: '3,245', change: '+24%', icon: TrendingUp, color: 'bg-orange-500' }
    ];

    const recentEnrollments = [
        { id: 1, student: 'John Doe', course: 'Web Development', date: '2024-01-20', amount: '$89.99' },
        { id: 2, student: 'Jane Smith', course: 'Data Science', date: '2024-01-20', amount: '$129.99' },
        { id: 3, student: 'Mike Johnson', course: 'UI/UX Design', date: '2024-01-19', amount: '$79.99' },
        { id: 4, student: 'Sarah Williams', course: 'Digital Marketing', date: '2024-01-19', amount: '$69.99' }
    ];

    // Check if user is authenticated and is an admin
    useEffect(() => {
      const token = localStorage.getItem('token');
      const userType = localStorage.getItem('userType');
      
      if (!token || userType !== 'admin') {
          navigate('/signin');
          return;
      }

      // Fetch admin's courses
      fetchCourses();
    }, [navigate]);

    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/v1/admin/course/bulk', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log(response.data.courses)
        setCourses(response.data.courses);
      } catch (err: any) {
        console.error('Error fetching courses:', err);
        if (err.response?.status === 401 || err.response?.status === 403) {
          // Token is invalid or expired
          localStorage.removeItem('token');
          localStorage.removeItem('userType');
          navigate('/signin');
        }
      }
    };

    const handleAddCourse = async () => {
      if (!title || !description || !imageUrl || price <= 0) {
        setError('Please fill in all fields with valid values');
        return;
      }

      setLoading(true);
      setError('');

      try {
        const token = localStorage.getItem('token');
        
        await axios.post("http://localhost:3000/api/v1/admin/course", {
            title,
            description,
            price,
            imageUrl,
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        // Reset form
        setTitle('');
        setDescription('');
        setPrice(0);
        setImageUrl('');
        setDialogOpen(false);

        // Refresh courses list
        await fetchCourses();
      } catch (err: any) {
        console.error('Error adding course:', err);
        setError(err.response?.data?.message || 'Failed to add course');
      } finally {
        setLoading(false);
      }
    };

    const handleDeleteCourse = async (courseId: number) => {
        if (!confirm('Are you sure you want to delete this course?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            
            await axios.delete(`http://localhost:3000/api/v1/admin/course/${courseId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Refresh courses list
            await fetchCourses();
        } catch (err: any) {
            console.error('Error deleting course:', err);
            alert(err.response?.data?.message || 'Failed to delete course');
        }
    };

    const handleUpdateCourse = async (courseId: number) => {
        if (!confirm('Are you sure you want to update this course?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            
            await axios.put(`http://localhost:3000/api/v1/admin/course/${courseId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Refresh courses list
            await fetchCourses();
        } catch (err: any) {
            console.error('Error updating course:', err);
            alert(err.response?.data?.message || 'Failed to update course');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                        <button
                            onClick={() => {
                                localStorage.removeItem('token');
                                localStorage.removeItem('userType');
                                navigate('/signin');
                            }}
                            className="text-sm text-gray-600 hover:text-gray-900"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="bg-white rounded-lg shadow-sm mb-6">
                    <div className="border-b border-gray-200">
                        <div className="flex overflow-x-auto">
                            <button
                                onClick={() => setActiveTab('dashboard')}
                                className={`px-6 py-4 font-semibold whitespace-nowrap ${
                                    activeTab === 'dashboard'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Dashboard
                            </button>
                            <button
                                onClick={() => setActiveTab('courses')}
                                className={`px-6 py-4 font-semibold whitespace-nowrap ${
                                    activeTab === 'courses'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Courses
                            </button>
                            <button
                                onClick={() => setActiveTab('students')}
                                className={`px-6 py-4 font-semibold whitespace-nowrap ${
                                    activeTab === 'students'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Students
                            </button>
                            <button
                                onClick={() => setActiveTab('enrollments')}
                                className={`px-6 py-4 font-semibold whitespace-nowrap ${
                                    activeTab === 'enrollments'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Enrollments
                            </button>
                        </div>
                    </div>
                </div>

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {stats.map((stat, index) => (
                                <div key={index} className="bg-white rounded-lg shadow-sm p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`${stat.color} p-3 rounded-lg`}>
                                            <stat.icon className="h-6 w-6 text-white" />
                                        </div>
                                        <span className="text-green-600 text-sm font-semibold">{stat.change}</span>
                                    </div>
                                    <h3 className="text-gray-600 text-sm mb-1">{stat.title}</h3>
                                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Recent Activity */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <h2 className="text-lg font-bold text-gray-900 mb-4">Top Performing Courses</h2>
                                <div className="space-y-4">
                                    {courses.slice(0, 3).map(course => (
                                        <div key={course.id} className="flex items-center justify-between">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{course.title}</h3>
                                                <p className="text-sm text-gray-600">{course.students || 0} students</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-green-600">${course.price}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Enrollments</h2>
                                <div className="space-y-4">
                                    {recentEnrollments.slice(0, 3).map(enrollment => (
                                        <div key={enrollment.id} className="flex items-center justify-between">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{enrollment.student}</h3>
                                                <p className="text-sm text-gray-600">{enrollment.course}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-gray-900">{enrollment.amount}</p>
                                                <p className="text-xs text-gray-600">{enrollment.date}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Courses Tab */}
                {activeTab === 'courses' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search courses..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            
                            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                                <DialogTrigger asChild>
                                    <button className='flex items-center bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 transition'>
                                        <Plus className="h-5 w-5 mr-2" />
                                        Add Course
                                    </button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Add New Course</DialogTitle>
                                        <DialogDescription>
                                            {error && (
                                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                                    <p className="text-sm text-red-600">{error}</p>
                                                </div>
                                            )}
                                            <div className='py-2'>
                                                <Label className="p-1">Title</Label>
                                                <Input 
                                                    placeholder='Course Title'
                                                    type="text"
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                />
                                            </div>
                                            <div className='py-2'>
                                                <Label className="p-1">Description</Label>
                                                <Input 
                                                    placeholder='Course Description'
                                                    type="text"
                                                    value={description}
                                                    onChange={(e) => setDescription(e.target.value)}
                                                />
                                            </div>
                                            <div className='py-2'>
                                                <Label className="p-1">Price</Label>
                                                <Input 
                                                    placeholder='99.99'
                                                    type="number"
                                                    value={price}
                                                    onChange={(e) => setPrice(Number(e.target.value))}
                                                />
                                            </div>
                                            <div className='py-2'>
                                                <Label className="p-1">Image URL</Label>
                                                <Input 
                                                    placeholder='https://example.com/image.jpg'
                                                    type="text"
                                                    value={imageUrl}
                                                    onChange={(e) => setImageUrl(e.target.value)}
                                                />
                                            </div>
                                        </DialogDescription>
                                        <Button
                                            onClick={handleAddCourse}
                                            disabled={loading}
                                        >
                                            {loading ? 'Adding...' : 'Add Course'}
                                        </Button>
                                    </DialogHeader>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Course
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Price
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {courses
                                        .filter(course => 
                                            course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                            course.description.toLowerCase().includes(searchQuery.toLowerCase())
                                        )
                                        .map((course) => (
                                            <tr key={course.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{course.title}</div>
                                                    <div className="text-sm text-gray-500">{course.description}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                                    ${course.price}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        {/* <button  // TODO should get popup to update title, desc, imageurl, price
                                                          onClick={() => handleUpdateCourse(course.id)}
                                                          className="text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            <Edit className="h-5 w-5" />
                                                        </button> */}
                                                        <button 
                                                            onClick={() => handleDeleteCourse(course.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            <Trash2 className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Students Tab */}
                {activeTab === 'students' && (
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-xl font-bold mb-4">Student Management</h2>
                        <p className="text-gray-600">Student management features coming soon...</p>
                    </div>
                )}

                {/* Enrollments Tab */}
                {activeTab === 'enrollments' && (
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <div className="p-6">
                            <h2 className="text-xl font-bold mb-4">Recent Enrollments</h2>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Student
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Course
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Amount
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {recentEnrollments.map((enrollment) => (
                                    <tr key={enrollment.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                                            {enrollment.student}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                            {enrollment.course}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                            {enrollment.date}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap font-semibold text-gray-900">
                                            {enrollment.amount}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}