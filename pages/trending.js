import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { allMoviesData } from '../data/movies'

export default function Trending() {
  const router = useRouter()
  const [favorites, setFavorites] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const moviesPerPage = 12

  // Check login status and load favorites from database
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData)
          setUser(parsedUser)
          setIsLoggedIn(true)
          loadFavorites(parsedUser.id)
        } catch (e) {
          setIsLoggedIn(false)
        }
      } else {
        setIsLoggedIn(false)
      }
    }
  }, [])

  // Load favorites from database
  const loadFavorites = async (userId) => {
    if (!userId) return
    
    try {
      const res = await fetch(`/api/favorites?userId=${userId}`)
      const data = await res.json()
      if (data.success && Array.isArray(data.data)) {
        const favoriteMap = {}
        data.data.forEach(movie => {
          favoriteMap[movie.id] = true
        })
        setFavorites(favoriteMap)
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
    }
  }

  // Fetch movies from API
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch('/api/movies')
        const data = await res.json()
        if (data.success) {
          setMovies(data.data)
        } else {
          setMovies(allMoviesData)
        }
      } catch (error) {
        console.error('Error fetching movies:', error)
        setMovies(allMoviesData)
      } finally {
        setLoading(false)
      }
    }
    fetchMovies()
  }, [])

  const toggleFavorite = async (id) => {
    // Check if user is logged in
    if (!isLoggedIn || !user) {
      router.push('/login')
      return
    }
    
    const isCurrentlyFavorite = favorites[id]
    
    try {
      if (isCurrentlyFavorite) {
        // Remove from favorites
        const res = await fetch(`/api/favorites/${id}?userId=${user.id}`, {
          method: 'DELETE'
        })
        const data = await res.json()
        if (data.success) {
          setFavorites(prev => {
            const newFavs = { ...prev }
            delete newFavs[id]
            return newFavs
          })
          alert('Đã xóa khỏi danh sách yêu thích!')
        } else {
          alert('Lỗi: ' + (data.error || 'Không thể xóa khỏi yêu thích'))
        }
      } else {
        // Add to favorites
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            movieId: id
          })
        })
        const data = await res.json()
        if (data.success) {
          setFavorites(prev => ({ ...prev, [id]: true }))
          // Set flag để trigger reload ở favorite page
          if (typeof window !== 'undefined') {
            localStorage.setItem('favorites_updated', Date.now().toString())
          }
          alert('Đã thêm vào danh sách yêu thích!')
          // Redirect to favorite page after a short delay
          setTimeout(() => {
            router.push('/favourite?refresh=' + Date.now())
          }, 500)
        } else {
          alert('Lỗi: ' + (data.error || 'Không thể thêm vào yêu thích'))
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Lỗi khi cập nhật yêu thích')
    }
  }

  // Thêm rating (deterministic dựa trên id)
  const allMovies = movies.map(movie => {
    const hash = movie.id * 9301 + 49297
    const normalized = (hash % 200) / 200
    const rating = 7.5 + normalized * 2
    return {
      ...movie,
      rating: Math.round(rating * 10) / 10
    }
  })

  // Tính toán pagination
  const totalPages = Math.ceil(allMovies.length / moviesPerPage)
  const startIndex = (currentPage - 1) * moviesPerPage
  const endIndex = startIndex + moviesPerPage
  const currentMovies = allMovies.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Tạo danh sách số trang để hiển thị (tối đa 5 trang)
  const getPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5
    
    if (totalPages <= maxVisiblePages) {
      // Nếu tổng số trang <= 5, hiển thị tất cả
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Nếu nhiều hơn 5 trang, hiển thị logic
      if (currentPage <= 3) {
        // Trang đầu
        for (let i = 1; i <= 5; i++) {
          pages.push(i)
        }
      } else if (currentPage >= totalPages - 2) {
        // Trang cuối
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        // Trang giữa
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i)
        }
      }
    }
    return pages
  }

  return (
    <>
      <Head>
        <title>Trending Content Page - MovieVler</title>
        <meta name="description" content="Trending movies and shows" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display text-gray-800 dark:text-gray-200">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
          <Header />
          
          <main className="mt-6 flex flex-col">
            <h1 className="px-4 pb-3 pt-6 text-left text-[32px] font-bold leading-tight tracking-light text-gray-900 dark:text-white">
              Trending Now
            </h1>
            
            <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {currentMovies.map((movie) => (
                <Link key={movie.id} href={`/movie/${movie.id}`} className="group flex flex-col cursor-pointer">
                  <div 
                    className="relative aspect-[2/3] overflow-hidden rounded-lg bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
                    data-alt={`${movie.title} movie poster`}
                    style={{ backgroundImage: `url("${movie.image}")` }}
                  >
                    <div className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/50"></div>
                    
                    <button 
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleFavorite(movie.id)
                      }}
                      className={`absolute top-2 right-2 z-10 flex size-9 items-center justify-center rounded-full text-white backdrop-blur-sm transition-colors ${
                        favorites[movie.id] 
                          ? 'bg-primary hover:bg-primary/80' 
                          : 'bg-black/50 hover:bg-primary hover:text-white'
                      }`}
                    >
                      <span className={`material-symbols-outlined !text-xl ${favorites[movie.id] ? 'filled' : ''}`}>
                        favorite
                      </span>
                    </button>
                  </div>
                  
                  <div className="pt-2">
                    <p className="truncate text-base font-bold leading-tight text-gray-900 dark:text-white">{movie.title}</p>
                    <div className="mt-1 flex items-center gap-1 text-sm text-gray-400">
                      <span className="material-symbols-outlined !text-base text-yellow-400" style={{ fontVariationSettings: "'FILL' 1" }}>
                        star
                      </span>
                      <span>{movie.rating} / 10</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center justify-center p-4">
                <button 
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className={`flex size-10 items-center justify-center transition-colors ${
                    currentPage === 1 
                      ? 'text-white/30 cursor-not-allowed' 
                      : 'text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                
                {getPageNumbers().map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`flex size-10 items-center justify-center rounded-full text-sm font-normal leading-normal transition-colors ${
                      currentPage === pageNum
                        ? 'bg-primary text-white font-bold tracking-[0.015em]'
                        : 'text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                
                <button 
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className={`flex size-10 items-center justify-center transition-colors ${
                    currentPage === totalPages 
                      ? 'text-white/30 cursor-not-allowed' 
                      : 'text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            )}
          </main>
          
          <Footer />
        </div>
      </div>
    </>
  )
}

