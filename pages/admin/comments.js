import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminComments() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, pending, approved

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
        
        loadComments()
      } else {
        router.push('/login')
      }
    }
  }, [router])

  const loadComments = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/comments/all')
      const data = await res.json()
      if (data.success) {
        setComments(data.data || [])
      }
    } catch (error) {
      console.error('Error loading comments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      const res = await fetch(`/api/comments/${id}`, {
        method: 'DELETE'
      })
      const data = await res.json()
      
      if (data.success) {
        alert('Comment deleted successfully!')
        loadComments()
      } else {
        alert('Failed to delete comment: ' + data.error)
      }
    } catch (error) {
      console.error('Error deleting comment:', error)
      alert('Failed to delete comment')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredComments = comments.filter(comment => {
    if (filter === 'all') return true
    // Có thể thêm logic filter sau
    return true
  })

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
        <title>Manage Comments - MovieVler Admin</title>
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
                  <h2 className="text-gray-900 dark:text-white text-lg font-bold">Manage Comments</h2>
                </div>
                <div className="flex items-center gap-4">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2.5 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all [&>option]:bg-white dark:[&>option]:bg-background-dark [&>option]:text-gray-900 dark:[&>option]:text-white"
                  >
                    <option value="all" className="bg-white dark:bg-background-dark text-gray-900 dark:text-white">All Comments</option>
                  </select>
                </div>
              </header>

              <main className="flex-grow py-8">
                {filteredComments.length > 0 ? (
                  <div className="space-y-4">
                    {filteredComments.map((comment) => (
                      <div key={comment.id} className="p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                {comment.name?.charAt(0) || comment.username?.charAt(0) || 'U'}
                              </div>
                              <div>
                                <p className="font-semibold text-white text-base">{comment.name || comment.username || 'Anonymous'}</p>
                                <p className="text-xs text-white/60 font-medium">{formatDate(comment.created_at)}</p>
                              </div>
                            </div>
                            <div className="mb-3">
                              <Link href={`/movie/${comment.movie_id}`} className="text-sm font-semibold text-blue-400 hover:text-blue-300 hover:underline transition-colors">
                                {comment.movie_title || `Movie #${comment.movie_id}`}
                              </Link>
                            </div>
                            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{comment.content}</p>
                          </div>
                          <button
                            onClick={() => handleDelete(comment.id)}
                            className="ml-4 text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-400/10 transition-colors"
                            title="Delete comment"
                          >
                            <span className="material-symbols-outlined text-xl">delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/60 text-center py-12 text-lg">No comments yet.</p>
                )}
              </main>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

