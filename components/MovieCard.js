import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

export default function MovieCard({ movie }) {
  const router = useRouter()
  const [isFavourite, setIsFavourite] = useState(movie.isFavourite || false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  // Check login status and load favorite from database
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
  }, [movie.id])

  // Load favorites from database
  const loadFavorites = async (userId) => {
    if (!userId) return
    
    try {
      const res = await fetch(`/api/favorites?userId=${userId}`)
      const data = await res.json()
      if (data.success && Array.isArray(data.data)) {
        const favoriteIds = data.data.map(m => m.id)
        setIsFavourite(favoriteIds.includes(movie.id))
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
    }
  }

  const toggleFavourite = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Check if user is logged in
    if (!isLoggedIn || !user) {
      router.push('/login')
      return
    }
    
    if (loading) return
    
    const newFavoriteStatus = !isFavourite
    setLoading(true)
    
    try {
      if (newFavoriteStatus) {
        // Add to favorites
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            movieId: movie.id
          })
        })
        const data = await res.json()
        
        if (data.success) {
          setIsFavourite(true)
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
      } else {
        // Remove from favorites
        const res = await fetch(`/api/favorites/${movie.id}?userId=${user.id}`, {
          method: 'DELETE'
        })
        const data = await res.json()
        
        if (data.success) {
          setIsFavourite(false)
          alert('Đã xóa khỏi danh sách yêu thích!')
        } else {
          alert('Lỗi: ' + (data.error || 'Không thể xóa khỏi yêu thích'))
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Lỗi khi cập nhật yêu thích')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Link href={`/movie/${movie.id}`} className="flex h-full flex-1 flex-col gap-3 rounded-lg min-w-48 group">
      <div 
        className="relative w-full bg-center bg-no-repeat aspect-[2/3] bg-cover rounded-lg flex flex-col transform group-hover:scale-105 transition-transform duration-300 overflow-hidden" 
        data-alt={`Movie poster for ${movie.title}`}
        style={{ backgroundImage: imageLoaded ? `url("${movie.image}")` : 'none', backgroundColor: imageLoaded ? 'transparent' : '#1a1a1a' }}
      >
        {!imageLoaded && (
          <div className="absolute inset-0 bg-white/5 animate-pulse"></div>
        )}
        <img
          src={movie.image}
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
        />
        <button 
          onClick={toggleFavourite}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full text-white transition-colors duration-300 ${
            isFavourite 
              ? 'bg-primary hover:bg-primary/80' 
              : 'bg-black/60 hover:bg-primary hover:text-white'
          }`}
        >
          <span className={`material-symbols-outlined text-lg ${isFavourite ? 'filled' : ''}`}>
            favorite
          </span>
        </button>
      </div>
      <div>
        <p className="text-gray-900 dark:text-white text-base font-medium leading-normal truncate">{movie.title}</p>
        <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">
          {movie.genre}{movie.year ? `, ${movie.year}` : ''}
        </p>
      </div>
    </Link>
  )
}

