import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminGenres() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingGenre, setEditingGenre] = useState(null)
  const [formData, setFormData] = useState({ name: '' })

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
        
        loadGenres()
      } else {
        router.push('/login')
      }
    }
  }, [router])

  const loadGenres = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/genres')
      const data = await res.json()
      if (data.success) {
        setGenres(data.data || [])
      }
    } catch (error) {
      console.error('Error loading genres:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (genre = null) => {
    if (genre) {
      setEditingGenre(genre)
      setFormData({ name: genre.name || '' })
    } else {
      setEditingGenre(null)
      setFormData({ name: '' })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingGenre(null)
    setFormData({ name: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || formData.name.trim() === '') {
      alert('Please enter a genre name')
      return
    }
    
    try {
      const url = editingGenre 
        ? `/api/genres/${editingGenre.id}`
        : '/api/genres'
      
      const method = editingGenre ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: formData.name.trim() }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save genre')
      }

      const result = await response.json()
      
      if (result.success) {
        alert(editingGenre ? 'Genre updated successfully!' : 'Genre created successfully!')
        handleCloseModal()
        loadGenres()
      } else {
        throw new Error(result.error || 'Failed to save genre')
      }
    } catch (error) {
      console.error('Error saving genre:', error)
      alert('Failed to save genre: ' + (error.message || 'Unknown error'))
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this genre? This will remove it from all movies.')) return

    try {
      const res = await fetch(`/api/genres/${id}`, {
        method: 'DELETE'
      })
      const data = await res.json()
      
      if (data.success) {
        alert('Genre deleted successfully!')
        loadGenres()
      } else {
        alert('Failed to delete genre: ' + data.error)
      }
    } catch (error) {
      console.error('Error deleting genre:', error)
      alert('Failed to delete genre')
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
        <title>Manage Genres - MovieVler Admin</title>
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
                  <h2 className="text-gray-900 dark:text-white text-lg font-bold">Manage Genres</h2>
                </div>
                <button 
                  onClick={() => handleOpenModal()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  + Add New Genre
                </button>
              </header>

              <main className="flex-grow py-8">
                {genres.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {genres.map((genre) => (
                      <div key={genre.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-white">{genre.name}</h3>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenModal(genre)}
                              className="text-blue-400 hover:text-blue-300"
                            >
                              <span className="material-symbols-outlined text-lg">edit</span>
                            </button>
                            <button
                              onClick={() => handleDelete(genre.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/60 text-center py-8">No genres yet. Add your first genre!</p>
                )}
              </main>
            </div>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-background-dark rounded-xl border border-white/10 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {editingGenre ? 'Edit Genre' : 'Add New Genre'}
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
                    Genre Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="e.g., Action, Drama, Comedy"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-95 shadow-lg shadow-blue-600/20"
                  >
                    {editingGenre ? 'Update Genre' : 'Create Genre'}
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

