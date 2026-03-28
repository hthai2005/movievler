import Head from 'next/head'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import Comments from '../../components/Comments'
import Rating from '../../components/Rating'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function MovieDetail() {
  const router = useRouter()
  const { id } = router.query
  const [movie, setMovie] = useState(null)
  const [favorites, setFavorites] = useState({})
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(true)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const [totalEpisodes, setTotalEpisodes] = useState(0)

  // Load movie details from API
  useEffect(() => {
    if (id) {
      loadMovieDetails(id)
    }
  }, [id])

  const loadMovieDetails = async (movieId) => {
    if (!movieId) return
    
    try {
      setLoading(true)
      const res = await fetch(`/api/movies/${movieId}`)
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      if (data.success && data.data) {
        // Format movie data để match với format cũ
        const movieData = {
          ...data.data,
          genres: Array.isArray(data.data.genres) ? data.data.genres : (data.data.genres || []),
          cast: data.data.cast || []
        }
        setMovie(movieData)
        
        // Nếu là TV Series, load tổng số tập
        if (movieData.type === 'TV Show' || movieData.type === 'TV Series') {
          await loadTotalEpisodes(movieId)
        } else {
          setTotalEpisodes(0)
        }
      } else {
        console.error('Movie not found:', data.error)
        // Không redirect ngay, chỉ hiển thị lỗi
        alert('Không tìm thấy phim. Vui lòng thử lại.')
      }
    } catch (error) {
      console.error('Error loading movie:', error)
      alert('Lỗi khi tải thông tin phim: ' + (error.message || 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const loadTotalEpisodes = async (movieId) => {
    try {
      const res = await fetch(`/api/episodes?movieId=${movieId}`)
      const data = await res.json()
      
      if (data.success && data.data && Array.isArray(data.data)) {
        // Tính tổng số tập từ tất cả các mùa
        const total = data.data.length
        setTotalEpisodes(total)
      } else {
        setTotalEpisodes(0)
      }
    } catch (error) {
      console.error('Error loading episodes:', error)
      setTotalEpisodes(0)
    }
  }

  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)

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
  }, [id])

  const loadFavorites = async (userId) => {
    if (!userId || !id) {
      console.log('loadFavorites skipped:', { userId, id })
      return
    }
    
    try {
      console.log('Loading favorites for user:', userId)
      const res = await fetch(`/api/favorites?userId=${userId}`)
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      console.log('Favorites loaded:', data)
      
      if (data.success && data.data) {
        const favoriteIds = data.data.map(m => m.id)
        const favoriteMap = {}
        favoriteIds.forEach(movieId => {
          favoriteMap[movieId] = true
        })
        setFavorites(favoriteMap)
        setIsFavorite(favoriteMap[Number(id)] || false)
        console.log('Favorites state updated:', { favoriteMap, isFavorite: favoriteMap[Number(id)] || false })
      } else {
        console.warn('Failed to load favorites:', data.error)
        setFavorites({})
        setIsFavorite(false)
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
      setFavorites({})
      setIsFavorite(false)
    }
  }

  const toggleFavorite = async () => {
    if (!id || !user) {
      console.error('Missing id or user:', { id, user })
      alert('Vui lòng đăng nhập để thêm vào yêu thích')
      return
    }
    
    // Check if user is logged in
    if (!isLoggedIn) {
      router.push('/login')
      return
    }
    
    if (favoriteLoading) {
      console.log('Favorite action already in progress')
      return
    }
    
    const newFavoriteStatus = !isFavorite
    const movieId = Number(id)
    
    setFavoriteLoading(true)
    try {
      if (newFavoriteStatus) {
        // Add to favorites
        console.log('Adding favorite:', { userId: user.id, movieId })
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            movieId: movieId
          })
        })
        
        const data = await res.json()
        console.log('Add favorite response:', data)
        
        if (!res.ok) {
          throw new Error(data.error || 'Failed to add favorite')
        }
        
        if (data.success) {
          setIsFavorite(true)
          setFavorites(prev => ({ ...prev, [movieId]: true }))
          // Reload favorites to ensure sync
          await loadFavorites(user.id)
          alert('Đã thêm vào danh sách yêu thích!')
          // Optional: Redirect to favorite page
          // setTimeout(() => {
          //   router.push('/favourite')
          // }, 500)
        } else {
          throw new Error(data.error || 'Failed to add favorite')
        }
      } else {
        // Remove from favorites
        console.log('Removing favorite:', { userId: user.id, movieId })
        const res = await fetch(`/api/favorites/${movieId}?userId=${user.id}`, {
          method: 'DELETE'
        })
        
        const data = await res.json()
        console.log('Remove favorite response:', data)
        
        if (!res.ok) {
          throw new Error(data.error || 'Failed to remove favorite')
        }
        
        if (data.success) {
          setIsFavorite(false)
          setFavorites(prev => {
            const newFavs = { ...prev }
            delete newFavs[movieId]
            return newFavs
          })
          // Reload favorites to ensure sync
          await loadFavorites(user.id)
          alert('Đã xóa khỏi danh sách yêu thích!')
        } else {
          throw new Error(data.error || 'Failed to remove favorite')
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Lỗi: ' + (error.message || 'Không thể cập nhật yêu thích. Vui lòng thử lại.'))
    } finally {
      setFavoriteLoading(false)
    }
  }

  if (loading || !movie) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-dark">
        <p className="text-gray-900 dark:text-white">Loading...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>{movie.title} - MovieVler</title>
        <meta name="description" content={movie.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display" style={{ fontFamily: '"Be Vietnam Pro", "Noto Sans", sans-serif' }}>
        <Header />
        <div className="layout-container flex h-full grow flex-col">
          <div className="px-4 sm:px-8 md:px-16 lg:px-24 xl:px-40 flex flex-1 justify-center py-5">
            <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
              
              <main className="flex flex-col gap-4 mt-8 flex-grow">
                {/* Hero Section with Background */}
                <div 
                  className="relative w-full bg-center bg-no-repeat bg-cover flex flex-col justify-end overflow-hidden rounded-xl min-h-[400px]"
                  data-alt={`A wide shot from the movie ${movie.title}`}
                  style={{ 
                    backgroundImage: `url("${movie.background || movie.image}")`,
                    backgroundPosition: 'center 30%'
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-background-dark/50 to-transparent"></div>
                  
                  <div className="relative p-6 md:p-10 flex flex-col md:flex-row gap-6 md:gap-8 items-end">
                    <div className="w-40 md:w-48 shrink-0">
                      <img 
                        className="w-full h-auto rounded-lg shadow-2xl" 
                        data-alt={`Movie poster for ${movie.title}`}
                        src={movie.image}
                        alt={movie.title}
                      />
                    </div>
                    
                    <div className="flex flex-col gap-4">
                      <h1 className="text-white tracking-light text-4xl md:text-5xl font-bold leading-tight">{movie.title}</h1>
                      
                      <div className="flex gap-4 items-center">
                        <Link href={`/watch/${movie.id}`}>
                          <button className="flex items-center justify-center gap-2 h-12 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors">
                            <span className="material-symbols-outlined">play_arrow</span>
                            <span>Play Movie</span>
                          </button>
                        </Link>
                        
                        <button 
                          onClick={toggleFavorite}
                          disabled={favoriteLoading || !user}
                          className={`flex items-center justify-center size-12 font-bold rounded-lg transition-colors ${
                            favoriteLoading
                              ? 'bg-white/20 text-white/60 cursor-not-allowed'
                              : isFavorite
                              ? 'bg-primary text-white hover:bg-primary/90'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                          title={!user ? 'Đăng nhập để thêm vào yêu thích' : (isFavorite ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích')}
                        >
                          {favoriteLoading ? (
                            <span className="material-symbols-outlined animate-spin">refresh</span>
                          ) : (
                            <span className={`material-symbols-outlined ${isFavorite ? 'fill-icon' : ''}`}>
                              favorite
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Movie Info Section */}
                <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 flex flex-col gap-4">
                    {/* Tags */}
                    <div className="flex gap-3 flex-wrap">
                      <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-white/10 dark:bg-white/10 px-4">
                        <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{movie.year}</p>
                      </div>
                      {movie.rating && (
                        <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4">
                          <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{movie.rating}</p>
                        </div>
                      )}
                      {movie.duration && (
                        <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4">
                          <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{movie.duration}</p>
                        </div>
                      )}
                      {movie.seasons && (
                        <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4">
                          <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{movie.seasons} {movie.seasons === 1 ? 'Season' : 'Seasons'}</p>
                        </div>
                      )}
                      {(movie.type === 'TV Show' || movie.type === 'TV Series') && totalEpisodes > 0 && (
                        <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4">
                          <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{totalEpisodes} {totalEpisodes === 1 ? 'Episode' : 'Episodes'}</p>
                        </div>
                      )}
                      {movie.episodes && (movie.type !== 'TV Show' && movie.type !== 'TV Series') && (
                        <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4">
                          <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{movie.episodes.split('/')[1]} {movie.episodes.split('/')[1] === '1' ? 'Episode' : 'Episodes'}</p>
                        </div>
                      )}
                      {movie.genres.map((genre, index) => (
                        <div key={index} className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-white/10 px-4">
                          <p className="text-gray-900 dark:text-white text-sm font-medium leading-normal">{genre}</p>
                        </div>
                      ))}
                    </div>
                    
                    {/* Rating Component */}
                    <div className="mt-2">
                      <Rating 
                        movieId={movie.id} 
                        userId={user?.id ? parseInt(user.id) : null}
                        onRatingChange={(newRating) => {
                          console.log('Rating changed:', newRating)
                        }}
                      />
                    </div>
                    
                    {/* Description */}
                    <p className="text-gray-800 dark:text-white/80 text-base font-normal leading-relaxed">
                      {movie.description}
                    </p>
                  </div>
                </div>

                {/* Cast Section */}
                {movie.cast && movie.cast.length > 0 && (
                  <div className="px-4 md:px-6">
                    <h3 className="text-gray-900 dark:text-white text-2xl font-bold leading-tight mb-4">Cast</h3>
                    <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 md:-mx-6 px-4 md:px-6" style={{ scrollbarWidth: 'thin', scrollbarColor: '#7f13ec #191022' }}>
                      {movie.cast.map((actor, index) => (
                        <div key={index} className="flex flex-col items-center shrink-0 gap-2 w-32">
                          <div 
                            className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-24"
                            data-alt={`Headshot of actor ${actor.name}`}
                            style={{ backgroundImage: `url("${actor.image}")` }}
                          ></div>
                          <p className="text-gray-900 dark:text-white text-center text-sm font-medium">{actor.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments Section */}
                <Comments movieId={movie.id} />
              </main>
              
              <Footer />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

