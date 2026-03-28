import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminEpisodes() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [movies, setMovies] = useState([])
  const [episodes, setEpisodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingEpisode, setEditingEpisode] = useState(null)
  const [selectedMovieId, setSelectedMovieId] = useState('')
  const [formData, setFormData] = useState({
    movie_id: '',
    season_number: 1,
    episode_number: 1,
    title: '',
    description: '',
    duration: '',
    thumbnail: '',
    video_url: '',
    release_date: ''
  })
  const [uploading, setUploading] = useState(false)
  const [thumbnailTab, setThumbnailTab] = useState('url') // 'url' or 'upload'
  const [thumbnailPreview, setThumbnailPreview] = useState('')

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
        
        loadData()
      } else {
        router.push('/login')
      }
    }
  }, [router])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load TV Series movies only
      const moviesRes = await fetch('/api/movies')
      const moviesData = await moviesRes.json()
      if (moviesData.success) {
        const tvSeries = moviesData.data.filter(m => m.type === 'TV Show' || m.type === 'TV Series')
        setMovies(tvSeries)
      }

      // Load episodes if movie selected
      if (selectedMovieId) {
        await loadEpisodes(selectedMovieId)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadEpisodes = async (movieId) => {
    try {
      const res = await fetch(`/api/episodes?movieId=${movieId}`)
      const data = await res.json()
      if (data.success) {
        setEpisodes(data.data || [])
      }
    } catch (error) {
      console.error('Error loading episodes:', error)
      setEpisodes([])
    }
  }

  useEffect(() => {
    if (selectedMovieId) {
      loadEpisodes(selectedMovieId)
    } else {
      setEpisodes([])
    }
  }, [selectedMovieId])

  const handleOpenModal = (episode = null, movieId = null) => {
    if (episode) {
      setEditingEpisode(episode)
      setFormData({
        movie_id: episode.movie_id.toString(),
        season_number: episode.season_number || 1,
        episode_number: episode.episode_number || 1,
        title: episode.title || '',
        description: episode.description || '',
        duration: episode.duration || '',
        thumbnail: episode.thumbnail || '',
        video_url: episode.video_url || '',
        release_date: episode.release_date || ''
      })
      setThumbnailPreview(episode.thumbnail || '')
    } else {
      setEditingEpisode(null)
      setFormData({
        movie_id: movieId || selectedMovieId || '',
        season_number: 1,
        episode_number: 1,
        title: '',
        description: '',
        duration: '',
        thumbnail: '',
        video_url: '',
        release_date: ''
      })
      setThumbnailPreview('')
    }
    setThumbnailTab('url')
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingEpisode(null)
    setFormData({
      movie_id: selectedMovieId || '',
      season_number: 1,
      episode_number: 1,
      title: '',
      description: '',
      duration: '',
      thumbnail: '',
      video_url: '',
      release_date: ''
    })
    setThumbnailPreview('')
    setThumbnailTab('url')
  }

  const handleThumbnailChange = (e) => {
    const value = e.target.value
    setFormData({ ...formData, thumbnail: value })
    setThumbnailPreview(value)
  }

  const handleThumbnailUpload = async (e) => {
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
        setThumbnailPreview(reader.result)
      }
      reader.readAsDataURL(file)

      // Upload file
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)

      const res = await fetch('/api/movies/upload', {
        method: 'POST',
        body: formDataUpload
      })

      const data = await res.json()
      
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      if (data.success) {
        // Cập nhật thumbnail URL vào form
        setFormData(prev => ({
          ...prev,
          thumbnail: data.data.url
        }))
        setThumbnailPreview(data.data.url)
        alert('Upload ảnh thành công!')
      } else {
        throw new Error(data.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload thất bại: ' + (error.message || 'Unknown error'))
      setThumbnailPreview(editingEpisode?.thumbnail || '')
    } finally {
      setUploading(false)
      // Reset input để có thể upload lại file cùng tên
      e.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.movie_id || !formData.title || !formData.video_url) {
      alert('Vui lòng điền đầy đủ: Movie, Title, và Video URL')
      return
    }
    
    try {
      const url = editingEpisode 
        ? `/api/episodes/${editingEpisode.id}`
        : '/api/episodes'
      
      const method = editingEpisode ? 'PUT' : 'POST'

      const requestBody = {
        movie_id: parseInt(formData.movie_id),
        season_number: parseInt(formData.season_number),
        episode_number: parseInt(formData.episode_number),
        title: formData.title.trim(),
        description: formData.description || null,
        duration: formData.duration || null,
        thumbnail: formData.thumbnail || null,
        video_url: formData.video_url.trim(),
        release_date: formData.release_date || null
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Failed to save episode')
      }

      const result = await response.json()
      
      if (result.success) {
        alert(editingEpisode ? 'Episode updated successfully!' : 'Episode created successfully!')
        handleCloseModal()
        if (selectedMovieId) {
          loadEpisodes(selectedMovieId)
        }
      } else {
        throw new Error(result.error || 'Failed to save episode')
      }
    } catch (error) {
      console.error('Error saving episode:', error)
      alert('Failed to save episode: ' + (error.message || 'Unknown error'))
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this episode?')) return

    try {
      const res = await fetch(`/api/episodes/${id}`, {
        method: 'DELETE'
      })
      const data = await res.json()
      
      if (data.success) {
        alert('Episode deleted successfully!')
        if (selectedMovieId) {
          loadEpisodes(selectedMovieId)
        }
      } else {
        alert('Failed to delete episode: ' + data.error)
      }
    } catch (error) {
      console.error('Error deleting episode:', error)
      alert('Failed to delete episode')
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
        <title>Manage Episodes - MovieVler Admin</title>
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
                  <h2 className="text-gray-900 dark:text-white text-lg font-bold">Manage Episodes</h2>
                </div>
              </header>

              <main className="flex-grow py-8">
                {/* Movie Selector */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/80 mb-2">Select TV Series</label>
                  <select
                    value={selectedMovieId}
                    onChange={(e) => setSelectedMovieId(e.target.value)}
                    className="w-full max-w-md px-4 py-2.5 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all [&>option]:bg-white dark:[&>option]:bg-background-dark [&>option]:text-gray-900 dark:[&>option]:text-white"
                  >
                    <option value="" className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">-- Select TV Series --</option>
                    {movies.map(movie => (
                      <option key={movie.id} value={movie.id} className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">{movie.title}</option>
                    ))}
                  </select>
                </div>

                {selectedMovieId && (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold">Episodes</h3>
                      <button 
                        onClick={() => handleOpenModal(null, selectedMovieId)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                      >
                        + Add New Episode
                      </button>
                    </div>

                    {episodes.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-white/10">
                          <thead>
                            <tr>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Season</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Episode</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Title</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Duration</th>
                              <th className="px-4 py-3 text-left text-sm font-semibold text-white/80">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10">
                            {episodes.map((episode) => (
                              <tr key={episode.id}>
                                <td className="px-4 py-3 text-sm text-white/60">{episode.season_number}</td>
                                <td className="px-4 py-3 text-sm text-white/60">{episode.episode_number}</td>
                                <td className="px-4 py-3 text-sm text-white">{episode.title}</td>
                                <td className="px-4 py-3 text-sm text-white/60">{episode.duration || 'N/A'}</td>
                                <td className="px-4 py-3 text-sm">
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleOpenModal(episode)}
                                      className="text-blue-400 hover:text-blue-300"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => handleDelete(episode.id)}
                                      className="text-red-400 hover:text-red-300"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-white/60 text-center py-8">No episodes yet. Add your first episode!</p>
                    )}
                  </>
                )}

                {!selectedMovieId && (
                  <p className="text-white/60 text-center py-8">Please select a TV Series to manage episodes.</p>
                )}
              </main>
            </div>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-background-dark rounded-xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-background-dark z-10">
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {editingEpisode ? 'Edit Episode' : 'Add New Episode'}
                </h3>
                <button 
                  onClick={handleCloseModal} 
                  className="text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                >
                  <span className="material-symbols-outlined text-xl">close</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">
                    TV Series <span className="text-red-400">*</span>
                  </label>
                  <select
                    required
                    value={formData.movie_id}
                    onChange={(e) => setFormData({ ...formData, movie_id: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all [&>option]:bg-white dark:[&>option]:bg-background-dark [&>option]:text-gray-900 dark:[&>option]:text-white"
                  >
                    <option value="" className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">-- Select TV Series --</option>
                    {movies.map(movie => (
                      <option key={movie.id} value={movie.id} className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">{movie.title}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white/90 mb-2">
                      Season Number <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.season_number}
                      onChange={(e) => setFormData({ ...formData, season_number: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-white/90 mb-2">
                      Episode Number <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.episode_number}
                      onChange={(e) => setFormData({ ...formData, episode_number: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">
                    Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">
                    Video URL <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    placeholder="YouTube embed URL or direct link"
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white/90 mb-2">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g., 45 min"
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-white/90 mb-2">Release Date</label>
                    <input
                      type="date"
                      value={formData.release_date}
                      onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                {/* Thumbnail Section */}
                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Thumbnail</label>
                  
                  {/* Preview */}
                  {thumbnailPreview && (
                    <div className="mb-3">
                      <div 
                        className="w-full h-32 rounded-lg bg-cover bg-center border border-white/20"
                        style={{ backgroundImage: `url("${thumbnailPreview}")` }}
                      ></div>
                    </div>
                  )}

                  {/* Tabs */}
                  <div className="mb-3">
                    <div className="flex gap-2 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setThumbnailTab('url')}
                        className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                          thumbnailTab === 'url'
                            ? 'text-blue-400 border-b-2 border-blue-400'
                            : 'text-white/60 hover:text-white/80'
                        }`}
                      >
                        URL Ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() => setThumbnailTab('upload')}
                        className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                          thumbnailTab === 'upload'
                            ? 'text-blue-400 border-b-2 border-blue-400'
                            : 'text-white/60 hover:text-white/80'
                        }`}
                      >
                        Upload Ảnh
                      </button>
                    </div>
                  </div>

                  {/* URL Tab */}
                  {thumbnailTab === 'url' && (
                    <div>
                      <input
                        type="text"
                        value={formData.thumbnail}
                        onChange={handleThumbnailChange}
                        placeholder="/pictures/movies/episode.jpg"
                        className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      />
                      <p className="mt-1 text-xs text-white/40">
                        Dán URL ảnh từ internet
                      </p>
                    </div>
                  )}

                  {/* Upload Tab */}
                  {thumbnailTab === 'upload' && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailUpload}
                        disabled={uploading}
                        className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <p className="mt-1 text-xs text-white/40">
                        {uploading ? 'Đang upload...' : 'Chọn file ảnh (tối đa 10MB)'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-95 shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? 'Uploading...' : (editingEpisode ? 'Update Episode' : 'Create Episode')}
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

