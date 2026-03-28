import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import MovieSection from '../components/MovieSection'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { allMoviesData } from '../data/movies'
import Link from 'next/link'

export default function Explore() {
  const router = useRouter()
  const [favorites, setFavorites] = useState({})
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [selectedYear, setSelectedYear] = useState('All')
  const [sortBy, setSortBy] = useState('latest')
  const [searchQuery, setSearchQuery] = useState('')
  const [showYearDropdown, setShowYearDropdown] = useState(false)
  const [showGenreDropdown, setShowGenreDropdown] = useState(false)
  const [showSortDropdown, setShowSortDropdown] = useState(false)

  // Lấy search query từ URL khi component mount hoặc URL thay đổi
  useEffect(() => {
    if (router.query.search) {
      setSearchQuery(router.query.search)
    } else {
      setSearchQuery('')
    }
  }, [router.query.search])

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

  const [user, setUser] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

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
        } else {
          alert('Failed to add favorite: ' + data.error)
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Failed to update favorite')
    }
  }

  // Tạo danh sách năm từ hiện tại đến 1990
  const currentYear = new Date().getFullYear()
  const years = ['All', ...Array.from({ length: currentYear - 1989 }, (_, i) => String(currentYear - i))]

  const [movies, setMovies] = useState([])
  const [genres, setGenres] = useState(['All'])
  const [loading, setLoading] = useState(true)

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

  // Filter movies
  let filteredMovies = movies.filter(movie => {
    // Filter by genre
    const genreMatch = selectedGenre === 'All' || (Array.isArray(movie.genres) ? movie.genres.some(g => g === selectedGenre) : false)
    
    // Filter by year
    const yearMatch = selectedYear === 'All' || (movie.year && movie.year.toString() === selectedYear)
    
    // Filter by search query
    const searchMatch = !searchQuery || 
      movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (Array.isArray(movie.genres) && movie.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())))
    
    return genreMatch && yearMatch && searchMatch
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

  // Split into sections
  const recommendedMovies = filteredMovies.slice(0, 8)
  const newReleases = filteredMovies.slice(8, 16)

  // Handle search from header - real-time
  const handleSearch = (query) => {
    setSearchQuery(query)
    // Update URL without page reload (shallow routing)
    if (query.trim()) {
      router.push(`/explore?search=${encodeURIComponent(query.trim())}`, undefined, { shallow: true })
    } else {
      router.push('/explore', undefined, { shallow: true })
    }
  }

  return (
    <>
      <Head>
        <title>Explore Content Page - MovieVler</title>
        <meta name="description" content="Explore thousands of movies, TV shows, and exclusive originals" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display">
        <div className="layout-container flex h-full grow flex-col">
          <div className="flex flex-1 justify-center py-5">
            <div className="layout-content-container flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6 lg:px-8">
              <Header onSearch={handleSearch} searchValue={searchQuery} />
              
              <main className="flex-1">
                {/* Hero Section */}
                <div className="py-5">
                  <div 
                    className="bg-cover bg-center flex flex-col justify-end overflow-hidden rounded-xl min-h-[400px]"
                    data-alt="Futuristic cityscape at night with neon lights"
                    style={{ 
                      backgroundImage: `linear-gradient(0deg, rgba(25, 16, 34, 0.8) 0%, rgba(25, 16, 34, 0) 50%), url("/pictures/explore.jpg")`
                    }}
                  >
                    <div className="p-8 md:p-12">
                      <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Discover New Worlds</h1>
                      <p className="text-white/80 max-w-2xl text-lg">
                        Explore thousands of movies, TV shows, and exclusive originals. Your next favorite story is waiting.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Filter Section */}
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="relative inline-block text-left year-dropdown">
                    <button
                      onClick={() => setShowYearDropdown(!showYearDropdown)}
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full bg-gray-100 dark:bg-white/5 pl-4 pr-4 text-gray-700 dark:text-white/80 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                      type="button"
                    >
                      <span className="text-sm font-medium leading-normal">
                        Release Year {selectedYear !== 'All' ? `(${selectedYear})` : ''}
                      </span>
                      <span className="material-symbols-outlined -mr-1 h-5 w-5">expand_more</span>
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
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full bg-gray-100 dark:bg-white/5 pl-4 pr-4 text-gray-700 dark:text-white/80 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                      type="button"
                    >
                      <span className="text-sm font-medium leading-normal">
                        Genre {selectedGenre !== 'All' ? `(${selectedGenre})` : ''}
                      </span>
                      <span className="material-symbols-outlined -mr-1 h-5 w-5">expand_more</span>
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
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full bg-gray-100 dark:bg-white/5 pl-4 pr-4 text-gray-700 dark:text-white/80 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-lg">sort</span>
                      <span className="text-sm font-medium leading-normal">
                        Sort by: {sortBy === 'latest' ? 'Latest' : sortBy === 'oldest' ? 'Oldest' : sortBy === 'a-z' ? 'A-Z' : 'Z-A'}
                      </span>
                      <span className="material-symbols-outlined -mr-1 h-5 w-5">expand_more</span>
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
                </div>

                {/* Show search results or sections */}
                {searchQuery ? (
                  <MovieSection 
                    title={`Search Results for "${searchQuery}"`}
                    movies={filteredMovies.map(m => ({ 
                      ...m, 
                      isFavourite: favorites[m.id] || false,
                      genre: m.genres.join(', '),
                      year: m.year
                    }))}
                  />
                ) : (
                  <>
                    {/* Recommended for You Section */}
                    <MovieSection 
                      title="Recommended for You" 
                      movies={recommendedMovies.map(m => ({ 
                        ...m, 
                        isFavourite: favorites[m.id] || false,
                        genre: m.genres.join(', '),
                        year: m.year
                      }))}
                    />

                    {/* New Releases Section */}
                    <MovieSection 
                      title="New Releases" 
                      movies={newReleases.map(m => ({ 
                        ...m, 
                        isFavourite: favorites[m.id] || false,
                        genre: m.genres.join(', '),
                        year: m.year
                      }))}
                    />
                  </>
                )}

              </main>
              
              <Footer />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

