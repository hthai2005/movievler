import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [movies, setMovies] = useState([])
  const [users, setUsers] = useState([])
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMovies: 0,
    totalComments: 0,
    activeUsers: 0
  })

  // Check if user is admin
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        
        // Check if user is admin (username is 'admin')
        if (parsedUser.username !== 'admin' && parsedUser.email !== 'admin@movievler.com') {
          router.push('/')
          return
        }
        
        // Load data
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
        setStats(prev => ({ ...prev, totalMovies: moviesData.data.length }))
      }

      // Load users
      const usersRes = await fetch('/api/users')
      const usersData = await usersRes.json()
      if (usersData.success) {
        setUsers(usersData.data)
        setStats(prev => ({ ...prev, totalUsers: usersData.total || usersData.data.length }))
      }

      // Load comments
      const commentsRes = await fetch('/api/comments/all')
      const commentsData = await commentsRes.json()
      if (commentsData.success) {
        setComments(commentsData.data)
        setStats(prev => ({ ...prev, totalComments: commentsData.data.length }))
      }

      // Calculate active users (users who commented in last 24 hours)
      const activeUsers = commentsData.success 
        ? new Set(commentsData.data
            .filter(c => {
              const commentDate = new Date(c.created_at)
              const now = new Date()
              const diffHours = (now - commentDate) / (1000 * 60 * 60)
              return diffHours <= 24
            })
            .map(c => c.user_id)
          ).size
        : 0
      setStats(prev => ({ ...prev, activeUsers }))

    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user')
      router.push('/login')
    }
  }

  // Get most popular content (top 3 by comments count)
  const getMostPopular = () => {
    const movieCommentCounts = {}
    comments.forEach(comment => {
      movieCommentCounts[comment.movie_id] = (movieCommentCounts[comment.movie_id] || 0) + 1
    })
    
    const sorted = Object.entries(movieCommentCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([movieId]) => {
        const movie = movies.find(m => m.id === parseInt(movieId))
        return movie ? movie.title : null
      })
      .filter(Boolean)
    
    return sorted.length > 0 ? sorted : ['Dune: Part Two', 'Oppenheimer', 'The Dark Knight']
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
        <title>MovieVler - Admin Dashboard</title>
        <meta name="description" content="Admin dashboard for managing content" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <style>{`
          .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24
          }
          .material-symbols-outlined.filled {
            font-variation-settings: 'FILL' 1
          }
        `}</style>
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark text-white font-display">
        <div className="layout-container flex h-full grow flex-col">
          <div className="flex flex-1 justify-center py-5">
            <div className="layout-content-container flex w-full flex-col max-w-screen-xl px-4 sm:px-6 lg:px-8">
              <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-white/10 px-4 py-3">
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-4 text-white">
                    <div className="size-6 text-primary">
                      <svg fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 4h-4l2 4h-3l-2-4h-2l2 4h-3l-2-4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4z"></path>
                      </svg>
                    </div>
                    <Link href="/">
                      <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em] cursor-pointer">MovieVler Admin</h2>
                    </Link>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Link href="/">
                    <button className="px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:text-white">
                      Back to Site
                    </button>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                  >
                    Logout
                  </button>
                </div>
              </header>

              <main className="flex-grow py-8">
                <h1 className="text-3xl font-bold tracking-tight text-white px-4">Admin Dashboard</h1>
                
                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
                  {/* Content Management */}
                  <div className="rounded-xl border border-border-dark bg-card-dark p-6 lg:col-span-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold">Content Management</h2>
                      <div className="flex gap-2">
                        <Link href="/admin/movies">
                          <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                            <span className="material-symbols-outlined text-lg">movie</span>
                            <span>Movies</span>
                          </button>
                        </Link>
                        <Link href="/admin/episodes">
                          <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                            <span className="material-symbols-outlined text-lg">tv</span>
                            <span>Episodes</span>
                          </button>
                        </Link>
                        <Link href="/admin/genres">
                          <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                            <span className="material-symbols-outlined text-lg">category</span>
                            <span>Genres</span>
                          </button>
                        </Link>
                      </div>
                    </div>
                    
                    <div className="mt-6 flow-root">
                      <div className="-mx-6 -my-2 overflow-x-auto">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                          <table className="min-w-full divide-y divide-border-dark">
                            <thead>
                              <tr>
                                <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white/80 sm:pl-0" scope="col">Title</th>
                                <th className="px-3 py-3.5 text-left text-sm font-semibold text-white/80" scope="col">Type</th>
                                <th className="px-3 py-3.5 text-left text-sm font-semibold text-white/80" scope="col">Status</th>
                                <th className="px-3 py-3.5 text-left text-sm font-semibold text-white/80" scope="col">Last Updated</th>
                                <th className="relative py-3.5 pl-3 pr-4 sm:pr-0" scope="col"><span className="sr-only">Edit</span></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-dark/50">
                              {movies.slice(0, 10).map((movie) => (
                                <tr key={movie.id}>
                                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-0">{movie.title}</td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-white/60">{movie.type}</td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-white/60">
                                    <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-1 text-xs font-medium text-green-400">Published</span>
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-white/60">
                                    {(() => {
                                      const dateStr = movie.updated_at || movie.created_at
                                      if (!dateStr) return 'N/A'
                                      const date = new Date(dateStr)
                                      if (isNaN(date.getTime())) return 'N/A'
                                      return date.toISOString().split('T')[0]
                                    })()}
                                  </td>
                                  <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                                    <Link href="/admin/movies" className="text-primary hover:text-primary/80">Manage</Link>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-8">
                    {/* User Management */}
                    <div className="rounded-xl border border-border-dark bg-card-dark p-6">
                      <h2 className="text-xl font-bold">User Management</h2>
                      <div className="mt-4 flex items-center justify-between rounded-lg border border-border-dark bg-background-dark p-4">
                        <div>
                          <p className="text-sm text-white/60">Total Users</p>
                          <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                        </div>
                        <Link href="/admin/users" className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20">
                          Manage Users
                        </Link>
                      </div>
                    </div>

                    {/* Comments Management */}
                    <div className="rounded-xl border border-border-dark bg-card-dark p-6">
                      <h2 className="text-xl font-bold">Comments</h2>
                      <div className="mt-4 flex items-center justify-between rounded-lg border border-border-dark bg-background-dark p-4">
                        <div>
                          <p className="text-sm text-white/60">Total Comments</p>
                          <p className="text-2xl font-bold">{stats.totalComments.toLocaleString()}</p>
                        </div>
                        <Link href="/admin/comments" className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20">
                          Manage
                        </Link>
                      </div>
                    </div>

                    {/* Analytics */}
                    <div className="rounded-xl border border-border-dark bg-card-dark p-6">
                      <h2 className="text-xl font-bold">Analytics</h2>
                      <div className="mt-4 space-y-4">
                        <div>
                          <h3 className="font-semibold">Most Popular Content</h3>
                          <div className="mt-2 space-y-2 text-sm text-white/80">
                            {getMostPopular().map((title, index) => (
                              <p key={index}>{index + 1}. {title}</p>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h3 className="font-semibold">User Activity</h3>
                          <p className="text-sm text-white/80">
                            <span className="font-bold text-white">{stats.activeUsers.toLocaleString()}</span> users active in the last 24 hours.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </main>

              <footer className="mt-auto border-t border-white/10 px-4 py-8 text-white/60">
                <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-4 md:flex-row md:gap-6">
                  <p className="text-sm text-center md:text-left">© 2024 MovieVler. All Rights Reserved.</p>
                  <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
                    <Link href="#" className="transition-colors hover:text-white">About Us</Link>
                    <Link href="#" className="transition-colors hover:text-white">Contact</Link>
                    <Link href="#" className="transition-colors hover:text-white">Privacy Policy</Link>
                  </nav>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
