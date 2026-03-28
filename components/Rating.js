import { useState, useEffect } from 'react'

export default function Rating({ movieId, userId, onRatingChange }) {
  const [rating, setRating] = useState(0)
  const [userRating, setUserRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [loading, setLoading] = useState(true)
  const [averageRating, setAverageRating] = useState(0)
  const [totalRatings, setTotalRatings] = useState(0)

  useEffect(() => {
    if (movieId) {
      loadRatings()
    }
  }, [movieId, userId])

  const loadRatings = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/ratings?movieId=${movieId}`)
      const data = await res.json()
      if (data.success) {
        setAverageRating(data.averageRating || 0)
        setTotalRatings(data.totalRatings || 0)
        
        // Tìm rating của user hiện tại
        if (userId) {
          const userRatingData = data.data.find(r => r.user_id === userId)
          if (userRatingData) {
            setUserRating(userRatingData.rating)
            setRating(userRatingData.rating)
          }
        }
      }
    } catch (error) {
      console.error('Error loading ratings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRating = async (newRating) => {
    if (!userId) {
      alert('Vui lòng đăng nhập để đánh giá phim')
      return
    }

    // Đảm bảo userId và movieId là số
    const userIdInt = parseInt(userId)
    const movieIdInt = parseInt(movieId)
    
    if (!userIdInt || isNaN(userIdInt)) {
      alert('Lỗi: Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.')
      console.error('Invalid userId:', userId)
      return
    }

    if (!movieIdInt || isNaN(movieIdInt)) {
      alert('Lỗi: Không tìm thấy thông tin phim.')
      console.error('Invalid movieId:', movieId)
      return
    }

    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userIdInt,
          movieId: movieIdInt,
          rating: newRating
        })
      })

      const data = await res.json()
      if (data.success) {
        setRating(newRating)
        setUserRating(newRating)
        await loadRatings() // Reload để cập nhật average
        if (onRatingChange) {
          onRatingChange(newRating)
        }
        // Hiển thị thông báo thành công
        console.log('Rating saved successfully:', data.message)
      } else {
        const errorMsg = data.details || data.error || 'Không thể lưu đánh giá'
        console.error('Rating save error:', errorMsg)
        alert('Lỗi: ' + errorMsg)
      }
    } catch (error) {
      console.error('Error saving rating:', error)
      alert('Lỗi: Không thể lưu đánh giá. ' + (error.message || 'Vui lòng thử lại.'))
    }
  }

  if (loading) {
    return <div className="text-gray-600 dark:text-white/60 text-sm">Loading ratings...</div>
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => handleRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="text-2xl transition-all duration-200 focus:outline-none hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!userId}
            >
              <span
                className={`material-symbols-outlined transition-colors ${
                  star <= (hoverRating || rating) 
                    ? 'filled text-yellow-400 dark:text-yellow-400' 
                    : 'text-gray-300 dark:text-white/30'
                }`}
                style={{
                  fontVariationSettings: star <= (hoverRating || rating) ? "'FILL' 1" : "'FILL' 0"
                }}
              >
                star
              </span>
            </button>
          ))}
        </div>
        {averageRating > 0 && (
          <div className="text-sm text-gray-700 dark:text-white/80 font-medium">
            <span className="font-bold text-gray-900 dark:text-white text-base">{averageRating.toFixed(1)}</span>
            <span className="text-gray-600 dark:text-white/60 ml-1">
              ({totalRatings} {totalRatings === 1 ? 'đánh giá' : 'đánh giá'})
            </span>
          </div>
        )}
      </div>
      {!userId && (
        <p className="text-xs text-gray-500 dark:text-white/50 italic">Đăng nhập để đánh giá phim</p>
      )}
    </div>
  )
}

