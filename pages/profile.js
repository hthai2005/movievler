import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function Profile() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [watchHistory, setWatchHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    avatar: ''
  })
  const [saving, setSaving] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [avatarTab, setAvatarTab] = useState('url') // 'url' or 'upload'
  const [uploading, setUploading] = useState(false)

  // Load user info from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        // Load watch history from API
        if (parsedUser.id) {
          loadWatchHistory(parsedUser.id)
        }
      } else {
        // Redirect to login if not logged in
        router.push('/login')
      }
    }
  }, [router])

  const loadWatchHistory = async (userId) => {
    try {
      setLoading(true)
      const res = await fetch(`/api/watch-history?userId=${userId}`)
      const data = await res.json()
      if (data.success && data.data) {
        // Format data để match với format cũ
        const formattedHistory = data.data.map(item => ({
          movieId: item.movieId,
          watchedAt: item.watchedAt,
          movie: item.movie
        }))
        setWatchHistory(formattedHistory)
      } else {
        setWatchHistory([])
      }
    } catch (error) {
      console.error('Error loading watch history:', error)
      setWatchHistory([])
    } finally {
      setLoading(false)
    }
  }

  const handleOpenEditModal = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        avatar: user.avatar || ''
      })
      setAvatarPreview(user.avatar || '/pictures/user.jpg')
      setAvatarTab('url') // Reset về tab URL
      setShowEditModal(true)
    }
  }

  const handleAvatarChange = (e) => {
    const value = e.target.value
    setFormData({ ...formData, avatar: value })
    setAvatarPreview(value || '/pictures/user.jpg')
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) {
      return
    }

    // Kiểm tra kích thước file (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Kích thước file phải nhỏ hơn 10MB')
      e.target.value = ''
      return
    }

    // Kiểm tra loại file
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh')
      e.target.value = ''
      return
    }

    try {
      setUploading(true)
      
      // Preview file trước khi upload
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result)
      }
      reader.readAsDataURL(file)

      // Upload file
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/users/upload-avatar', {
        method: 'POST',
        body: formData
      })

      const data = await res.json()
      
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      if (data.success) {
        // Cập nhật avatar URL vào form
        setFormData(prev => ({
          ...prev,
          avatar: data.data.url
        }))
        setAvatarPreview(data.data.url)
        alert('Upload ảnh thành công!')
      } else {
        throw new Error(data.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload thất bại: ' + (error.message || 'Unknown error'))
      setAvatarPreview(user.avatar || '/pictures/user.jpg')
    } finally {
      setUploading(false)
      // Reset input để có thể upload lại file cùng tên
      e.target.value = ''
    }
  }

  const handleCloseEditModal = () => {
    setShowEditModal(false)
    setFormData({
      name: '',
      email: '',
      avatar: ''
    })
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    
    if (!user || !user.id) {
      alert('User not found')
      return
    }
    
    if (!formData.name || !formData.email) {
      alert('Name and email are required')
      return
    }
    
    try {
      setSaving(true)
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          avatar: formData.avatar.trim() || null
        })
      })

      const data = await res.json()
      
      if (data.success) {
        // Update user in localStorage
        const updatedUser = { ...user, ...data.data }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        // Dispatch event to update header
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('authChange'))
        }
        alert('Profile updated successfully!')
        handleCloseEditModal()
      } else {
        alert('Failed to update profile: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile: ' + (error.message || 'Unknown error'))
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user')
      // Dispatch custom event to update header
      window.dispatchEvent(new Event('authChange'))
      router.push('/')
    }
  }

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    const weeks = Math.floor(days / 7)
    const months = Math.floor(days / 30)
    const years = Math.floor(days / 365)

    let timeAgo = ''
    if (seconds < 60) {
      timeAgo = 'Vừa xong'
    } else if (minutes < 60) {
      timeAgo = `${minutes} phút trước`
    } else if (hours < 24) {
      timeAgo = `${hours} giờ trước`
    } else if (days < 7) {
      timeAgo = `${days} ngày trước`
    } else if (weeks < 4) {
      timeAgo = `${weeks} tuần trước`
    } else if (months < 12) {
      timeAgo = `${months} tháng trước`
    } else {
      timeAgo = `${years} năm trước`
    }

    // Format ngày tháng năm và giờ
    const dateTime = date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

    return `${timeAgo} - ${dateTime}`
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-dark">
        <p className="text-gray-900 dark:text-white">Loading...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>User Profile - MovieVler</title>
        <meta name="description" content="Your MovieVler profile" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display">
        <Header />
        
        <main className="flex-grow py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-screen-xl mx-auto">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              {/* Left Sidebar - Profile Info */}
              <div className="col-span-1 flex flex-col items-center text-center">
                <div className="relative">
                  <div 
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-32" 
                    data-alt="User profile avatar" 
                    style={{ backgroundImage: `url("${user.avatar || '/pictures/user.jpg'}")` }}
                  ></div>
                </div>
                <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">{user.name || user.username || 'User'}</h1>
                <p className="text-gray-600 dark:text-white/60">{user.email || user.username}</p>
                
                <div className="mt-4 flex flex-col gap-2 w-full">
                  <button 
                    onClick={handleOpenEditModal}
                    className="flex items-center justify-center gap-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-white transition-colors hover:bg-gray-200 dark:hover:bg-white/20"
                  >
                    <span className="material-symbols-outlined text-lg">edit</span>
                    <span>Edit Profile</span>
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-400 transition-colors hover:bg-red-600/30"
                  >
                    <span className="material-symbols-outlined text-lg">logout</span>
                    <span>Log Out</span>
                  </button>
                </div>
              </div>

              {/* Right Content - Watch History */}
              <div className="col-span-1 md:col-span-3">
                <div className="mt-8">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white px-4">Watch History</h2>
                  {loading ? (
                    <div className="mt-4 px-4">
                      <p className="text-gray-600 dark:text-white/60 text-center py-8">Loading watch history...</p>
                    </div>
                  ) : watchHistory.length > 0 ? (
                    <div className="relative mt-4">
                      <div className="flex gap-4 overflow-x-auto [-ms-scrollbar-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4">
                        {watchHistory.map((item) => (
                          <Link key={item.movieId} href={`/watch/${item.movieId}`}>
                            <div className="flex h-full min-w-60 flex-1 flex-col gap-2 cursor-pointer">
                              <div className="relative w-full overflow-hidden rounded-lg bg-cover bg-center aspect-video" 
                                   style={{ backgroundImage: `url("${item.movie?.image || '/pictures/movies/default.jpg'}")` }}>
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                  <span className="material-symbols-outlined text-5xl text-white">play_circle</span>
                                </div>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{item.movie?.title || 'Unknown Movie'}</p>
                                <p className="text-sm text-gray-600 dark:text-white/60">Đã xem {formatTimeAgo(item.watchedAt)}</p>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 px-4">
                      <p className="text-gray-600 dark:text-white/60 text-center py-8">No watch history yet. Start watching to see your history here.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
        
        <Footer />

        {/* Edit Profile Modal */}
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={handleCloseEditModal}>
            <div 
              className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Profile</h2>
                <button
                  onClick={handleCloseEditModal}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                >
                  <span className="material-symbols-outlined text-2xl">close</span>
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                {/* Avatar Section */}
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div 
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-24 border-4 border-gray-200 dark:border-gray-700" 
                      style={{ backgroundImage: `url("${avatarPreview}")` }}
                    ></div>
                  </div>
                  
                  {/* Tabs */}
                  <div className="w-full">
                    <div className="flex gap-2 mb-3 border-b border-gray-200 dark:border-gray-700">
                      <button
                        type="button"
                        onClick={() => setAvatarTab('url')}
                        className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                          avatarTab === 'url'
                            ? 'text-primary border-b-2 border-primary'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                        }`}
                      >
                        URL Ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarTab('upload')}
                        className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                          avatarTab === 'upload'
                            ? 'text-primary border-b-2 border-primary'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                        }`}
                      >
                        Upload Ảnh
                      </button>
                    </div>

                    {/* URL Tab */}
                    {avatarTab === 'url' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Avatar URL
                        </label>
                        <input
                          type="text"
                          value={formData.avatar}
                          onChange={handleAvatarChange}
                          placeholder="Nhập URL ảnh đại diện"
                          className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Dán URL ảnh từ internet
                        </p>
                      </div>
                    )}

                    {/* Upload Tab */}
                    {avatarTab === 'upload' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Chọn ảnh từ máy tính
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90 file:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {uploading ? 'Đang upload...' : 'Chọn file ảnh (tối đa 10MB)'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseEditModal}
                    disabled={saving}
                    className="flex-1 px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="flex-1 px-4 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

