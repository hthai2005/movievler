import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import LazyImage from '../components/LazyImage'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { allMoviesData } from '../data/movies'
import Link from 'next/link'

export default function Movies() {
  const [favorites, setFavorites] = useState({})
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [selectedYear, setSelectedYear] = useState('All')
  const [sortBy, setSortBy] = useState('latest')
  const [currentPage, setCurrentPage] = useState(1)
  const [showYearDropdown, setShowYearDropdown] = useState(false)
  const [showGenreDropdown, setShowGenreDropdown] = useState(false)
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const [movies, setMovies] = useState([])
  const [genres, setGenres] = useState(['All'])
  const [loading, setLoading] = useState(true)
  const moviesPerPage = 20
  
  // Tạo danh sách năm từ hiện tại đến 1990
  const currentYear = new Date().getFullYear()
  const years = ['All', ...Array.from({ length: currentYear - 1989 }, (_, i) => String(currentYear - i))]

  // Fetch movies and genres from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch movies
        const moviesRes = await fetch('/api/movies')
        const moviesData = await moviesRes.json()
        if (moviesData.success) {
          setMovies(moviesData.data)
        } else {
          setMovies(allMoviesData)
        }

        // Fetch genres
        try {
          const genresRes = await fetch('/api/genres')
          const genresData = await genresRes.json()
          if (genresData.success && genresData.data && Array.isArray(genresData.data)) {
            const genreNames = genresData.data.map(g => g.name).filter(Boolean)
            setGenres(['All', ...genreNames])
          } else {
            // Fallback nếu API không trả về data
            setGenres(['All', 'Action', 'Comedy', 'Thriller', 'Sci-Fi', 'Drama', 'Horror', 'Romance'])
          }
        } catch (genreError) {
          console.error('Error fetching genres:', genreError)
          // Fallback nếu có lỗi
          setGenres(['All', 'Action', 'Comedy', 'Thriller', 'Sci-Fi', 'Drama', 'Horror', 'Romance'])
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        setMovies(allMoviesData)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Filter movies - chỉ lấy Movie type, bỏ TV Show
  let filteredMovies = movies.filter(movie => {
    if (movie.type === 'TV Show') return false
    const genreMatch = selectedGenre === 'All' || (Array.isArray(movie.genres) ? movie.genres.some(g => g === selectedGenre) : false)
    const yearMatch = selectedYear === 'All' || (movie.year && movie.year.toString() === selectedYear)
    return genreMatch && yearMatch
  })

  // Sort movies
  filteredMovies = [...filteredMovies].sort((a, b) => {
    switch (sortBy) {
      case 'latest':
        return (b.year || 0) - (a.year || 0)
      case 'oldest':
        return (a.year || 0) - (b.year || 0)
      case 'a-z':
        return (a.title || '').localeCompare(b.title || '')
      case 'z-a':
        return (b.title || '').localeCompare(a.title || '')
      default:
        return 0
    }
  })

  // Pagination
  const totalPages = Math.ceil(filteredMovies.length / moviesPerPage)
  const startIndex = (currentPage - 1) * moviesPerPage
  const endIndex = startIndex + moviesPerPage
  const currentMovies = filteredMovies.slice(startIndex, endIndex)

  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const router = useRouter()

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

  const loadFavorites = async (userId) => {
    if (!userId) return
    
    try {
      const res = await fetch(`/api/favorites?userId=${userId}`)
      const data = await res.json()
      if (data.success) {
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
          alert('Đã thêm vào danh sách yêu thích!')
          // Set flag trong localStorage để trigger reload
          if (typeof window !== 'undefined') {
            localStorage.setItem('favorites_updated', Date.now().toString())
          }
          // Redirect to favorite page when adding to favorites
          // Delay một chút để user thấy thông báo
          setTimeout(() => {
            router.push('/favourite?refresh=' + Date.now())
          }, 500)
        } else {
          alert('Lỗi: ' + (data.error || 'Không thể thêm vào yêu thích'))
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Failed to update favorite')
    }
  }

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

  // Reset page khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedGenre, selectedYear, sortBy])

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showYearDropdown && !event.target.closest('.year-dropdown')) {
        setShowYearDropdown(false)
      }
      if (showGenreDropdown && !event.target.closest('.genre-dropdown')) {
        setShowGenreDropdown(false)
      }
      if (showSortDropdown && !event.target.closest('.sort-dropdown')) {
        setShowSortDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showYearDropdown, showGenreDropdown, showSortDropdown])

  // Tạo danh sách số trang để hiển thị
  const getPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 7
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 3) {
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(totalPages)
      }
    }
    return pages
  }

  return (
    <>
      <Head>
        <title>All Movies Page - MovieVler</title>
        <meta name="description" content="Discover a world of cinema with thousands of titles at your fingertips" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display">
        <Header />
        
        <main className="flex-grow w-full max-w-screen-2xl mx-auto p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-gray-900 dark:text-white">Loading movies...</p>
            </div>
          ) : (
            <>
          {/* Header Section */}
          <div className="flex flex-wrap justify-between gap-4 p-4">
            <div className="flex min-w-72 flex-col gap-3">
              <p className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Explore All Movies</p>
              <p className="text-gray-600 dark:text-white/60 text-base font-normal leading-normal">
                Discover a world of cinema with thousands of titles at your fingertips.
              </p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="flex flex-wrap items-center gap-3 p-3 border-b border-gray-200 dark:border-white/10 mb-6">
            <div className="relative inline-block text-left year-dropdown">
              <button
                onClick={() => setShowYearDropdown(!showYearDropdown)}
                className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 pl-4 pr-3 text-gray-900 dark:text-white"
                type="button"
              >
                <p className="text-sm font-medium leading-normal">
                  Release Year {selectedYear !== 'All' ? `(${selectedYear})` : ''}
                </p>
                <span className="material-symbols-outlined text-lg">arrow_drop_down</span>
              </button>
              
              {showYearDropdown && (
                <div className="absolute left-0 mt-2 w-32 rounded-lg bg-white dark:bg-background-dark border border-gray-200 dark:border-white/10 shadow-lg z-50 max-h-60 overflow-y-auto">
                  {years.map((year) => (
                    <button
                      key={year}
                      onClick={() => {
                        setSelectedYear(year)
                        setShowYearDropdown(false)
                      }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedYear === year
                          ? 'bg-primary text-white'
                          : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative inline-block text-left genre-dropdown">
              <button
                onClick={() => setShowGenreDropdown(!showGenreDropdown)}
                className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 pl-4 pr-3 text-gray-900 dark:text-white"
                type="button"
              >
                <p className="text-sm font-medium leading-normal">
                  Genre {selectedGenre !== 'All' ? `(${selectedGenre})` : ''}
                </p>
                <span className="material-symbols-outlined text-lg">arrow_drop_down</span>
              </button>
              
              {showGenreDropdown && genres.length > 0 && (
                <div className="absolute left-0 mt-2 w-40 rounded-lg bg-white dark:bg-background-dark border border-gray-200 dark:border-white/10 shadow-lg z-50 max-h-60 overflow-y-auto">
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => {
                        setSelectedGenre(genre)
                        setShowGenreDropdown(false)
                      }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedGenre === genre
                          ? 'bg-primary text-white'
                          : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative inline-block text-left sort-dropdown">
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 pl-4 pr-3 text-gray-900 dark:text-white"
                type="button"
              >
                <span className="material-symbols-outlined text-lg">sort</span>
                <p className="text-sm font-medium leading-normal">
                  Sort by: {sortBy === 'latest' ? 'Latest' : sortBy === 'oldest' ? 'Oldest' : sortBy === 'a-z' ? 'A-Z' : 'Z-A'}
                </p>
                <span className="material-symbols-outlined text-lg">arrow_drop_down</span>
              </button>
              
              {showSortDropdown && (
                <div className="absolute left-0 mt-2 w-40 rounded-lg bg-white dark:bg-background-dark border border-gray-200 dark:border-white/10 shadow-lg z-50">
                  {[
                    { value: 'latest', label: 'Latest' },
                    { value: 'oldest', label: 'Oldest' },
                    { value: 'a-z', label: 'A-Z' },
                    { value: 'z-a', label: 'Z-A' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value)
                        setShowSortDropdown(false)
                      }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        sortBy === option.value
                          ? 'bg-primary text-white'
                          : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="flex-grow"></div>
          </div>

                 {/* Movies Grid */}
                 <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4 md:gap-6 p-4">
                   {currentMovies.map((movie) => (
                     <Link key={movie.id} href={`/movie/${movie.id}`}>
                       <div className="relative flex flex-col gap-3 rounded-lg justify-end aspect-[2/3] group overflow-hidden cursor-pointer">
                         <div className="absolute inset-0 rounded-lg overflow-hidden">
                           <LazyImage
                             src={movie.image}
                             alt={`Movie poster for ${movie.title}`}
                             className="w-full h-full"
                             style={{
                               backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0) 40%)`
                             }}
                           />
                         </div>
                         <button 
                           onClick={(e) => {
                             e.preventDefault()
                             e.stopPropagation()
                             toggleFavorite(movie.id)
                           }}
                           className={`absolute top-2 right-2 z-10 size-10 flex items-center justify-center rounded-full backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100 ${
                             favorites[movie.id]
                               ? 'bg-primary text-white'
                               : 'bg-black/50 text-white hover:text-primary'
                           }`}
                         >
                           <span className={`material-symbols-outlined ${favorites[movie.id] ? 'fill-icon text-primary' : ''}`}>
                             favorite
                           </span>
                         </button>
                         
                         <div className="relative z-10 p-4 flex flex-col translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out bg-black/30 dark:bg-black/30 backdrop-blur-sm">
                           <p className="text-white text-base font-bold leading-tight line-clamp-2">{movie.title}</p>
                           <span className="text-white/70 text-sm">{movie.year}</span>
                         </div>
                       </div>
                     </Link>
                   ))}
                 </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center p-4 mt-8">
                     <button 
                       onClick={handlePrevPage}
                       disabled={currentPage === 1}
                       className={`flex size-10 items-center justify-center transition-colors ${
                         currentPage === 1 
                           ? 'text-gray-400 dark:text-white/30 cursor-not-allowed' 
                           : 'text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white'
                       }`}
                     >
                       <span className="material-symbols-outlined text-xl">chevron_left</span>
                     </button>
                     
                     {getPageNumbers().map((pageNum, index) => (
                       pageNum === '...' ? (
                         <span key={`ellipsis-${index}`} className="text-sm font-normal leading-normal flex size-10 items-center justify-center text-gray-600 dark:text-white/60 rounded-full">
                           ...
                         </span>
                       ) : (
                         <button
                           key={pageNum}
                           onClick={() => handlePageChange(pageNum)}
                           className={`text-sm font-normal leading-normal flex size-10 items-center justify-center rounded-full transition-colors ${
                             currentPage === pageNum
                               ? 'bg-primary text-white font-bold tracking-[0.015em]'
                               : 'text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'
                           }`}
                         >
                           {pageNum}
                         </button>
                       )
                     ))}
                     
                     <button 
                       onClick={handleNextPage}
                       disabled={currentPage === totalPages}
                       className={`flex size-10 items-center justify-center transition-colors ${
                         currentPage === totalPages 
                           ? 'text-gray-400 dark:text-white/30 cursor-not-allowed' 
                           : 'text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white'
                       }`}
                     >
                       <span className="material-symbols-outlined text-xl">chevron_right</span>
                     </button>
            </div>
          )}
            </>
          )}
        </main>
        
        <Footer />
      </div>
    </>
  )
}

