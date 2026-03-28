import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminUsers() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    avatar: ''
  })
  const [avatarTab, setAvatarTab] = useState('url') // 'url' or 'upload'
  const [avatarPreview, setAvatarPreview] = useState('')
  const [uploading, setUploading] = useState(false)

  // Check if user is admin
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        
        if (parsedUser.username !== 'admin' && parsedUser.email !== 'admin@movievler.com') {
          router.push('/')
          return
        }
        
        loadUsers()
      } else {
        router.push('/login')
      }
    }
  }, [router])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/users')
      const data = await res.json()
      if (data.success) {
        setUsers(data.data || [])
      }
    } catch (error) {
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingUser(user)
      setFormData({
        name: user.name || '',
        email: user.email || '',
        avatar: user.avatar || ''
      })
      setAvatarPreview(user.avatar || '/pictures/user.jpg')
    } else {
      setEditingUser(null)
      setFormData({
        name: '',
        email: '',
        avatar: ''
      })
      setAvatarPreview('/pictures/user.jpg')
    }
    setAvatarTab('url') // Reset về tab URL
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingUser(null)
    setFormData({
      name: '',
      email: '',
      avatar: ''
    })
    setAvatarPreview('')
    setAvatarTab('url')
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
      setAvatarPreview(editingUser?.avatar || '/pictures/user.jpg')
    } finally {
      setUploading(false)
      // Reset input để có thể upload lại file cùng tên
      e.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!editingUser) {
      alert('Please select a user to edit')
      return
    }
    
    if (!formData.name || !formData.email) {
      alert('Name and email are required')
      return
    }
    
    try {
      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          avatar: formData.avatar.trim() || null
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update user')
      }

      const result = await response.json()
      
      if (result.success) {
        alert('User updated successfully!')
        handleCloseModal()
        loadUsers()
      } else {
        throw new Error(result.error || 'Failed to update user')
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Failed to update user: ' + (error.message || 'Unknown error'))
    }
  }

  const handleDelete = async (id, username) => {
    if (username === 'admin') {
      alert('Cannot delete admin user')
      return
    }
    
    if (!confirm(`Are you sure you want to delete user ${username}? This action cannot be undone.`)) return

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'DELETE'
      })
      const data = await res.json()
      
      if (data.success) {
        alert('User deleted successfully!')
        loadUsers()
      } else {
        alert('Failed to delete user: ' + data.error)
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
    }
  }

  if (!user || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-dark">
        <p className="text-white">Loading...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Manage Users - MovieVler Admin</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark text-white font-display">
        <div className="layout-container flex h-full grow flex-col">
          <div className="flex flex-1 justify-center py-5">
            <div className="layout-content-container flex w-full flex-col max-w-screen-xl px-4 sm:px-6 lg:px-8">
              <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-white/10 px-4 py-3">
                <div className="flex items-center gap-8">
                  <Link href="/admin">
                    <h2 className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] cursor-pointer">← Back to Dashboard</h2>
                  </Link>
                  <h2 className="text-gray-900 dark:text-white text-lg font-bold">Manage Users</h2>
                </div>
              </header>

              <main className="flex-grow py-8">
                {users.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-white/10">
                      <thead>
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">ID</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Username</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Name</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Email</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Created</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td className="px-4 py-3 text-sm text-white/60">{u.id}</td>
                            <td className="px-4 py-3 text-sm text-white">{u.username}</td>
                            <td className="px-4 py-3 text-sm text-white">{u.name || '-'}</td>
                            <td className="px-4 py-3 text-sm text-white/80">{u.email}</td>
                            <td className="px-4 py-3 text-sm text-white/60">
                              {u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleOpenModal(u)}
                                  className="text-blue-400 hover:text-blue-300"
                                >
                                  Edit
                                </button>
                                {u.username !== 'admin' && (
                                  <button
                                    onClick={() => handleDelete(u.id, u.username)}
                                    className="text-red-400 hover:text-red-300"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-white/60 text-center py-8">No users found.</p>
                )}
              </main>
            </div>
          </div>
        </div>

        {/* Modal */}
        {showModal && editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-background-dark rounded-lg border border-white/10 w-full max-w-md">
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className="text-xl font-bold text-white tracking-tight">Edit User</h3>
                <button 
                  onClick={handleCloseModal} 
                  className="text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                >
                  <span className="material-symbols-outlined text-xl">close</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Username</label>
                  <input
                    type="text"
                    value={editingUser.username}
                    disabled
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white/60 cursor-not-allowed font-medium"
                  />
                  <p className="text-xs text-white/40 mt-1.5">Username cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="Enter user name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="user@example.com"
                  />
                </div>

                {/* Avatar Section */}
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div 
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-20 border-2 border-white/20" 
                      style={{ backgroundImage: `url("${avatarPreview}")` }}
                    ></div>
                  </div>
                  
                  {/* Tabs */}
                  <div className="w-full">
                    <div className="flex gap-2 mb-3 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setAvatarTab('url')}
                        className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                          avatarTab === 'url'
                            ? 'text-blue-400 border-b-2 border-blue-400'
                            : 'text-white/60 hover:text-white/80'
                        }`}
                      >
                        URL Ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarTab('upload')}
                        className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                          avatarTab === 'upload'
                            ? 'text-blue-400 border-b-2 border-blue-400'
                            : 'text-white/60 hover:text-white/80'
                        }`}
                      >
                        Upload Ảnh
                      </button>
                    </div>

                    {/* URL Tab */}
                    {avatarTab === 'url' && (
                      <div>
                        <label className="block text-sm font-semibold text-white/90 mb-2">Avatar URL</label>
                        <input
                          type="text"
                          value={formData.avatar}
                          onChange={handleAvatarChange}
                          placeholder="/pictures/user.jpg"
                          className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        />
                        <p className="mt-1 text-xs text-white/40">
                          Dán URL ảnh từ internet
                        </p>
                      </div>
                    )}

                    {/* Upload Tab */}
                    {avatarTab === 'upload' && (
                      <div>
                        <label className="block text-sm font-semibold text-white/90 mb-2">
                          Chọn ảnh từ máy tính
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        <p className="mt-1 text-xs text-white/40">
                          {uploading ? 'Đang upload...' : 'Chọn file ảnh (tối đa 10MB)'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-95 shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? 'Uploading...' : 'Update User'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2.5 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    Cancel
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

