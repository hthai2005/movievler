import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function Favourite() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [favorites, setFavorites] = useState({})
  const [filterType, setFilterType] = useState('All') // All, Movies, TV Shows
  const [favoriteItems, setFavoriteItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0) // Key để force reload

  // Check login and load favorites from database
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData)
          setUser(parsedUser)
        } catch (e) {
          router.push('/login')
        }
      } else {
        router.push('/login')
      }
    }
  }, [])

  // Reload favorites mỗi khi vào trang - ALWAYS reload khi component mount hoặc route change
  useEffect(() => {
    if (user && user.id) {
      console.log('Reloading favorites - user:', user.id, 'path:', router.asPath, 'query:', router.query)
      // Luôn force reload để đảm bảo data mới nhất
      loadFavorites(user.id, true)
    }
  }, [user?.id, router.asPath, router.query?.refresh])

  // Check localStorage flag để reload khi có update từ trang khác
  useEffect(() => {
    if (typeof window !== 'undefined' && user && user.id) {
      const checkUpdate = () => {
        const updated = localStorage.getItem('favorites_updated')
        if (updated) {
          console.log('Favorites updated flag detected, reloading...')
          localStorage.removeItem('favorites_updated')
          loadFavorites(user.id, true)
        }
      }
      
      // Check ngay
      checkUpdate()
      
      // Check định kỳ mỗi 500ms khi ở trang favorite
      const interval = setInterval(checkUpdate, 500)
      return () => clearInterval(interval)
    }
  }, [user?.id])

  // Reload favorites when window gets focus (khi quay lại tab từ trang khác)
  useEffect(() => {
    const handleFocus = () => {
      if (user && user.id) {
        loadFavorites(user.id, true)
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleFocus)
      return () => {
        window.removeEventListener('focus', handleFocus)
      }
    }
  }, [user])

  const loadFavorites = async (userId, forceReload = false) => {
    if (!userId) {
      console.log('loadFavorites skipped: no userId')
      return
    }
    
    try {
      setLoading(true)
      console.log('Loading favorites for user:', userId, forceReload ? '(force reload)' : '')
      
      // Thêm timestamp để tránh cache khi force reload
      const cacheBuster = forceReload ? `&_t=${Date.now()}` : ''
      const res = await fetch(`/api/favorites?userId=${userId}${cacheBuster}`)
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      console.log('Favorites API response:', data)
      
      if (data.success && data.data) {
        // Đảm bảo data.data là array
        const favoritesArray = Array.isArray(data.data) ? data.data : []
        setFavoriteItems(favoritesArray)
        
        const favoriteMap = {}
        favoritesArray.forEach(movie => {
          if (movie && movie.id) {
            favoriteMap[movie.id] = true
          }
        })
        setFavorites(favoriteMap)
        console.log('Favorites loaded:', favoritesArray.length, 'items')
      } else {
        console.warn('Failed to load favorites:', data.error)
        setFavoriteItems([])
        setFavorites({})
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
      setFavoriteItems([])
      setFavorites({})
      const errorMessage = error instanceof Error ? error.message : String(error)
      // Chỉ alert nếu không phải là lỗi network thông thường
      if (!errorMessage.includes('fetch')) {
        alert('Lỗi khi tải danh sách yêu thích: ' + errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  // Filter items by type
  const filteredItems = Array.isArray(favoriteItems) ? favoriteItems.filter(item => {
    if (!item) return false
    if (filterType === 'All') return true
    const itemType = item.type || 'Movie'
    if (filterType === 'Movies') return itemType === 'Movie'
    if (filterType === 'TV Shows') return itemType === 'TV Show'
    return true
  }) : []

  const toggleFavorite = async (id) => {
    if (!user) return
    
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
          setFavoriteItems(prev => Array.isArray(prev) ? prev.filter(item => item && item.id !== id) : [])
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
          alert('Đã thêm vào danh sách yêu thích!')
          // Reload favorites to get full movie data
          await loadFavorites(user.id, true)
        } else {
          alert('Lỗi: ' + (data.error || 'Không thể thêm vào yêu thích'))
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Failed to update favorite')
    }
  }

  // Determine if item is Movie or TV Show
  const getItemType = (item) => {
    return item.type || 'Movie'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
        <p className="text-gray-900 dark:text-white">Loading...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>My List - MovieVler</title>
        <meta name="description" content="Your favorite movies and TV shows" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display">
        <Header />
        
        <main className="w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 md:px-10 lg:px-8">
          <div className="flex flex-col gap-6">
            {/* Header with Filter Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">My List</h1>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setFilterType('All')}
                  className={`flex h-10 shrink-0 cursor-pointer items-center justify-center gap-x-2 rounded-lg pl-4 pr-4 transition-colors ${
                    filterType === 'All'
                      ? 'bg-primary'
                      : 'bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20'
                  }`}
                >
                  <p className={`text-sm font-medium leading-normal ${
                    filterType === 'All' ? 'text-white' : 'text-gray-700 dark:text-white/80'
                  }`}>All</p>
                </button>
                <button
                  onClick={() => setFilterType('Movies')}
                  className={`flex h-10 shrink-0 cursor-pointer items-center justify-center gap-x-2 rounded-lg pl-4 pr-4 transition-colors ${
                    filterType === 'Movies'
                      ? 'bg-primary'
                      : 'bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20'
                  }`}
                >
                  <p className={`text-sm font-medium leading-normal ${
                    filterType === 'Movies' ? 'text-white' : 'text-gray-700 dark:text-white/80'
                  }`}>Movies</p>
                </button>
                <button
                  onClick={() => setFilterType('TV Shows')}
                  className={`flex h-10 shrink-0 cursor-pointer items-center justify-center gap-x-2 rounded-lg pl-4 pr-4 transition-colors ${
                    filterType === 'TV Shows'
                      ? 'bg-primary'
                      : 'bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20'
                  }`}
                >
                  <p className={`text-sm font-medium leading-normal ${
                    filterType === 'TV Shows' ? 'text-white' : 'text-gray-700 dark:text-white/80'
                  }`}>TV Shows</p>
                </button>
              </div>
            </div>

            {/* Grid of Favorite Items */}
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredItems.map((item) => (
                  <div key={item.id} className="group relative flex flex-col gap-2">
                    <Link href={`/movie/${item.id}`}>
                      <div className="relative overflow-hidden rounded-lg aspect-[2/3] cursor-pointer">
                        <img 
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                          data-alt={`Poster for ${item.title}`}
                          src={item.image}
                          alt={item.title}
                        />
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <button 
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                            }}
                            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-black hover:bg-white/90 transition-colors"
                          >
                            <span className="material-symbols-outlined text-3xl">play_arrow</span>
                          </button>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            toggleFavorite(item.id)
                          }}
                          className="absolute top-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-primary"
                        >
                          <span className={`material-symbols-outlined text-xl ${
                            favorites[item.id] ? 'fill-icon text-white' : ''
                          }`} style={favorites[item.id] ? { fontVariationSettings: "'FILL' 1, 'wght' 700" } : {}}>
                            favorite
                          </span>
                        </button>
                      </div>
                    </Link>
                    <div>
                      <p className="text-white text-base font-bold leading-tight line-clamp-2">{item.title}</p>
                      <p className="text-white/60 text-sm">{getItemType(item)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <span className="material-symbols-outlined text-6xl text-white/40 mb-4">favorite_border</span>
                <p className="text-white/60 text-lg">No favorites yet</p>
                <p className="text-white/40 text-sm mt-2">Start adding movies to your list!</p>
              </div>
            )}
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  )
}

