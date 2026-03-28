import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminMovies() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingMovie, setEditingMovie] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    year: '',
    duration: '',
    rating: '',
    image: '',
    background: '',
    type: 'Movie',
    seasons: '',
    episodes: '',
    video_url: '',
    trailer_url: '',
    genres: []
  })
  const [episodesData, setEpisodesData] = useState({}) // { season: { episode: { title, video_url, ... } } }
  const [availableGenres, setAvailableGenres] = useState([])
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
        
        loadData()
      } else {
        router.push('/login')
      }
    }
  }, [router])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load movies
      const moviesRes = await fetch('/api/movies')
      const moviesData = await moviesRes.json()
      if (moviesData.success) {
        setMovies(moviesData.data)
      }

      // Load genres
      const genresRes = await fetch('/api/genres')
      if (genresRes.ok) {
        const genresData = await genresRes.json()
        if (genresData.success) {
          setAvailableGenres(genresData.data)
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = async (movie = null) => {
    if (movie) {
      setEditingMovie(movie)
      setFormData({
        title: movie.title || '',
        description: movie.description || '',
        year: movie.year || '',
        duration: movie.duration || '',
        rating: movie.rating || '',
        image: movie.image || '',
        background: movie.background || '',
        type: movie.type || 'Movie',
        seasons: movie.seasons || '',
        episodes: movie.episodes || '',
        video_url: movie.video_url || '',
        trailer_url: movie.trailer_url || '',
        genres: movie.genres || []
      })
      
      // Load episodes nếu là TV Series
      if (movie.type === 'TV Show' && movie.id) {
        try {
          const episodesRes = await fetch(`/api/episodes?movieId=${movie.id}`)
          const episodesData = await episodesRes.json()
          if (episodesData.success && episodesData.data) {
            const episodesMap = {}
            episodesData.data.forEach(ep => {
              if (!episodesMap[ep.season_number]) {
                episodesMap[ep.season_number] = {}
              }
              episodesMap[ep.season_number][ep.episode_number] = {
                title: ep.title || '',
                video_url: ep.video_url || '',
                description: ep.description || '',
                duration: ep.duration || '',
                thumbnail: ep.thumbnail || ''
              }
            })
            setEpisodesData(episodesMap)
          }
        } catch (error) {
          console.error('Error loading episodes:', error)
          setEpisodesData({})
        }
      } else {
        setEpisodesData({})
      }
    } else {
      setEditingMovie(null)
      setFormData({
        title: '',
        description: '',
        year: '',
        duration: '',
        rating: '',
        image: '',
        background: '',
        type: 'Movie',
        seasons: '',
        episodes: '',
        video_url: '',
        trailer_url: '',
        genres: []
      })
      setEpisodesData({})
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingMovie(null)
  }

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0]
    if (!file) {
      alert('Please select a file')
      return
    }

    // Kiểm tra kích thước file (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB')
      return
    }

    // Kiểm tra loại file
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    try {
      setUploading(true)
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/movies/upload', {
        method: 'POST',
        body: formData
      })

      const data = await res.json()
      
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      if (data.success) {
        setFormData(prev => ({
          ...prev,
          [field]: data.data.url
        }))
        alert('File uploaded successfully!')
      } else {
        throw new Error(data.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed: ' + (error.message || 'Unknown error'))
    } finally {
      setUploading(false)
      // Reset input để có thể upload lại file cùng tên
      e.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.title || formData.title.trim() === '') {
      alert('Please enter a title for the movie')
      return
    }
    
    try {
      const url = editingMovie 
        ? `/api/movies/${editingMovie.id}`
        : '/api/movies'
      
      const method = editingMovie ? 'PUT' : 'POST'

      const requestBody = {
        title: formData.title.trim(),
        description: formData.description || null,
        year: formData.year ? parseInt(formData.year) : null,
        duration: formData.duration || null,
        rating: formData.rating || null,
        image: formData.image || null,
        background: formData.background || null,
        type: formData.type || 'Movie',
        seasons: formData.seasons ? parseInt(formData.seasons) : null,
        episodes: formData.episodes || null,
        video_url: formData.video_url || null,
        trailer_url: formData.trailer_url || null,
        genres: formData.genres || [],
        actor_ids: [] // Có thể thêm sau
      }

      console.log('Submitting movie:', requestBody)

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      // Kiểm tra response status
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error Response:', errorText)
        try {
          const errorJson = JSON.parse(errorText)
          throw new Error(errorJson.error || errorJson.details || 'Failed to save movie')
        } catch {
          throw new Error(errorText || `HTTP ${response.status}: ${response.statusText}`)
        }
      }

      const result = await response.json()
      console.log('API Response:', result)
      
      if (result.success) {
        const movieId = editingMovie ? editingMovie.id : result.data.id
        
        // Lưu episodes nếu là TV Series
        if (formData.type === 'TV Show' && Object.keys(episodesData).length > 0) {
          try {
            // Xóa episodes cũ trước (nếu đang edit)
            if (editingMovie) {
              const existingEpisodesRes = await fetch(`/api/episodes?movieId=${movieId}`)
              const existingEpisodes = await existingEpisodesRes.json()
              if (existingEpisodes.success && existingEpisodes.data) {
                for (const ep of existingEpisodes.data) {
                  await fetch(`/api/episodes/${ep.id}`, { method: 'DELETE' })
                }
              }
            }
            
            // Tạo episodes mới
            for (const seasonNum in episodesData) {
              for (const episodeNum in episodesData[seasonNum]) {
                const ep = episodesData[seasonNum][episodeNum]
                if (ep.video_url) { // Chỉ lưu nếu có video_url
                  await fetch('/api/episodes', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                      movie_id: movieId,
                      season_number: parseInt(seasonNum),
                      episode_number: parseInt(episodeNum),
                      title: ep.title || `Episode ${episodeNum}`,
                      video_url: ep.video_url,
                      description: ep.description || null,
                      duration: ep.duration || null,
                      thumbnail: ep.thumbnail || null
                    })
                  })
                }
              }
            }
          } catch (error) {
            console.error('Error saving episodes:', error)
            alert('Movie saved but failed to save some episodes. Please check.')
          }
        }
        
        alert(editingMovie ? 'Movie updated successfully!' : 'Movie created successfully!')
        handleCloseModal()
        loadData()
      } else {
        throw new Error(result.error || result.details || 'Failed to save movie')
      }
    } catch (error) {
      console.error('Error saving movie:', error)
      alert('Failed to save movie: ' + (error.message || 'Unknown error'))
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this movie?')) return

    try {
      const response = await fetch(`/api/movies/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()
      
      if (result.success) {
        alert('Movie deleted successfully!')
        loadData()
      } else {
        alert('Error: ' + result.error)
      }
    } catch (error) {
      console.error('Error deleting movie:', error)
      alert('Failed to delete movie')
    }
  }

  const toggleGenre = (genreName) => {
    setFormData(prev => {
      const genres = prev.genres || []
      if (genres.includes(genreName)) {
        return { ...prev, genres: genres.filter(g => g !== genreName) }
      } else {
        return { ...prev, genres: [...genres, genreName] }
      }
    })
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
        <title>Manage Movies - MovieVler Admin</title>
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
                  <h2 className="text-gray-900 dark:text-white text-lg font-bold">Manage Movies</h2>
                </div>
                <button 
                  onClick={() => handleOpenModal()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  + Add New Movie
                </button>
              </header>

              <main className="flex-grow py-8">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-border-dark">
                    <thead>
                      <tr>
                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white/80">Title</th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-white/80">Type</th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-white/80">Year</th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-white/80">Genres</th>
                        <th className="relative py-3.5 pl-3 pr-4 sm:pr-0 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-dark/50">
                      {movies.map((movie) => (
                        <tr key={movie.id}>
                          <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-0">
                            {movie.title}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-white/60">{movie.type}</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-white/60">{movie.year || 'N/A'}</td>
                          <td className="px-3 py-4 text-sm text-white/60">
                            {movie.genres && movie.genres.length > 0 
                              ? movie.genres.join(', ') 
                              : 'No genres'}
                          </td>
                          <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                            <button
                              onClick={() => handleOpenModal(movie)}
                              className="text-blue-400 hover:text-blue-300 mr-4"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(movie.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </main>
            </div>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-background-dark rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">
                  {editingMovie ? 'Edit Movie' : 'Add New Movie'}
                </h3>
                <button onClick={handleCloseModal} className="text-white/60 hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-1">Year</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-1">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g., 2h 15m"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-1">Rating</label>
                    <input
                      type="text"
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                      placeholder="e.g., PG-13"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-1">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all [&>option]:bg-white dark:[&>option]:bg-background-dark [&>option]:text-gray-900 dark:[&>option]:text-white"
                    >
                      <option value="Movie" className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">Movie</option>
                      <option value="TV Show" className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">TV Series</option>
                    </select>
                  </div>
                </div>

                {formData.type === 'TV Show' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white/80 mb-1">Số Mùa</label>
                        <input
                          type="number"
                          min="1"
                          value={formData.seasons}
                          onChange={(e) => {
                            const seasons = parseInt(e.target.value) || 1
                            setFormData({ ...formData, seasons: e.target.value })
                            // Tạo episodes data structure
                            const newEpisodesData = {}
                            for (let s = 1; s <= seasons; s++) {
                              if (!newEpisodesData[s]) {
                                newEpisodesData[s] = {}
                              }
                              // Giữ lại episodes cũ nếu có
                              if (episodesData[s]) {
                                newEpisodesData[s] = { ...episodesData[s] }
                              }
                            }
                            setEpisodesData(newEpisodesData)
                          }}
                          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white/80 mb-1">Số Tập/Mùa</label>
                        <input
                          type="number"
                          min="1"
                          value={formData.episodes}
                          onChange={(e) => {
                            const episodes = parseInt(e.target.value) || 1
                            setFormData({ ...formData, episodes: e.target.value })
                            // Tạo episodes cho tất cả các mùa
                            const seasons = parseInt(formData.seasons) || 1
                            const newEpisodesData = {}
                            for (let s = 1; s <= seasons; s++) {
                              if (!newEpisodesData[s]) {
                                newEpisodesData[s] = {}
                              }
                              // Giữ lại data cũ nếu có
                              if (episodesData[s]) {
                                newEpisodesData[s] = { ...episodesData[s] }
                              }
                              // Tạo episodes mới nếu chưa có
                              for (let ep = 1; ep <= episodes; ep++) {
                                if (!newEpisodesData[s][ep]) {
                                  newEpisodesData[s][ep] = {
                                    title: '',
                                    video_url: '',
                                    description: '',
                                    duration: '',
                                    thumbnail: ''
                                  }
                                }
                              }
                            }
                            setEpisodesData(newEpisodesData)
                          }}
                          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Episodes Input Grid */}
                    {formData.seasons && formData.episodes && parseInt(formData.seasons) > 0 && parseInt(formData.episodes) > 0 && (
                      <div className="space-y-6 border-t border-white/10 pt-4">
                        <h3 className="text-lg font-semibold text-white">Nhập URL các tập phim</h3>
                        {Array.from({ length: parseInt(formData.seasons) || 1 }, (_, seasonIndex) => {
                          const seasonNum = seasonIndex + 1
                          return (
                            <div key={seasonNum} className="space-y-3">
                              <h4 className="text-md font-medium text-white/90">Mùa {seasonNum}</h4>
                              <div className="grid grid-cols-1 gap-3">
                                {Array.from({ length: parseInt(formData.episodes) || 1 }, (_, epIndex) => {
                                  const episodeNum = epIndex + 1
                                  const epKey = `${seasonNum}-${episodeNum}`
                                  const currentEp = episodesData[seasonNum]?.[episodeNum] || {
                                    title: '',
                                    video_url: '',
                                    description: '',
                                    duration: '',
                                    thumbnail: ''
                                  }
                                  
                                  return (
                                    <div key={epKey} className="p-3 bg-white/5 rounded-lg border border-white/10">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="text-sm font-medium text-white/80">Tập {episodeNum}:</span>
                                        <input
                                          type="text"
                                          placeholder="Tên tập (tùy chọn)"
                                          value={currentEp.title}
                                          onChange={(e) => {
                                            const newEpisodesData = { ...episodesData }
                                            if (!newEpisodesData[seasonNum]) {
                                              newEpisodesData[seasonNum] = {}
                                            }
                                            if (!newEpisodesData[seasonNum][episodeNum]) {
                                              newEpisodesData[seasonNum][episodeNum] = {}
                                            }
                                            newEpisodesData[seasonNum][episodeNum] = {
                                              ...newEpisodesData[seasonNum][episodeNum],
                                              title: e.target.value
                                            }
                                            setEpisodesData(newEpisodesData)
                                          }}
                                          className="flex-1 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                                        />
                                      </div>
                                      <input
                                        type="text"
                                        placeholder={`URL video tập ${episodeNum} mùa ${seasonNum} (YouTube embed URL hoặc direct link)`}
                                        value={currentEp.video_url}
                                        onChange={(e) => {
                                          const newEpisodesData = { ...episodesData }
                                          if (!newEpisodesData[seasonNum]) {
                                            newEpisodesData[seasonNum] = {}
                                          }
                                          if (!newEpisodesData[seasonNum][episodeNum]) {
                                            newEpisodesData[seasonNum][episodeNum] = {}
                                          }
                                          newEpisodesData[seasonNum][episodeNum] = {
                                            ...newEpisodesData[seasonNum][episodeNum],
                                            video_url: e.target.value
                                          }
                                          setEpisodesData(newEpisodesData)
                                        }}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">Poster Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="/pictures/movies/poster.jpg"
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'image')}
                      className="hidden"
                      id="upload-poster"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="upload-poster"
                      className="px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90 disabled:opacity-50"
                    >
                      {uploading ? 'Uploading...' : 'Upload'}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">Background Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.background}
                      onChange={(e) => setFormData({ ...formData, background: e.target.value })}
                      placeholder="/pictures/movies/background.jpg"
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'background')}
                      className="hidden"
                      id="upload-background"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="upload-background"
                      className="px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90 disabled:opacity-50"
                    >
                      {uploading ? 'Uploading...' : 'Upload'}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">Video URL</label>
                  <input
                    type="text"
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    placeholder="YouTube embed URL or direct link"
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">Trailer URL <span className="text-white/50 text-xs">(Optional)</span></label>
                  <input
                    type="text"
                    value={formData.trailer_url}
                    onChange={(e) => setFormData({ ...formData, trailer_url: e.target.value })}
                    placeholder="YouTube embed URL"
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Genres</label>
                  <div className="flex flex-wrap gap-2">
                    {availableGenres.map((genre) => (
                      <button
                        key={genre.id}
                        type="button"
                        onClick={() => toggleGenre(genre.name)}
                        className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                          formData.genres.includes(genre.name)
                            ? 'bg-primary text-white'
                            : 'bg-white/10 text-white/80 hover:bg-white/20'
                        }`}
                      >
                        {genre.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                  >
                    {editingMovie ? 'Update Movie' : 'Create Movie'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-colors"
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

