import { query } from '../../../lib/db'

// GET /api/ratings?movieId=1 - Lấy ratings của một phim
// GET /api/ratings?userId=1 - Lấy ratings của một user
// POST /api/ratings - Tạo hoặc cập nhật rating
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { movieId, userId } = req.query

      if (movieId) {
        // Lấy ratings của một phim
        const ratings = await query(`
          SELECT 
            r.*,
            u.username,
            u.name
          FROM ratings r
          INNER JOIN users u ON r.user_id = u.id
          WHERE r.movie_id = ?
          ORDER BY r.created_at DESC
        `, [movieId])

        // Tính average rating
        const avgRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
          : 0

        res.status(200).json({ 
          success: true, 
          data: ratings,
          averageRating: Math.round(avgRating * 10) / 10,
          totalRatings: ratings.length
        })
      } else if (userId) {
        // Lấy ratings của một user
        const ratings = await query(`
          SELECT 
            r.*,
            m.title as movie_title,
            m.image as movie_image
          FROM ratings r
          INNER JOIN movies m ON r.movie_id = m.id
          WHERE r.user_id = ?
          ORDER BY r.created_at DESC
        `, [userId])

        res.status(200).json({ success: true, data: ratings })
      } else {
        return res.status(400).json({ success: false, error: 'movieId or userId is required' })
      }
    } catch (error) {
      console.error('Error fetching ratings:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch ratings' })
    }
  } else if (req.method === 'POST') {
    try {
      const { userId, movieId, rating } = req.body

      if (!userId || !movieId || rating === undefined || rating === null) {
        return res.status(400).json({ success: false, error: 'userId, movieId and rating are required' })
      }

      const userIdInt = parseInt(userId)
      const movieIdInt = parseInt(movieId)
      const ratingNum = parseInt(rating)

      if (isNaN(userIdInt) || userIdInt <= 0) {
        return res.status(400).json({ success: false, error: 'Invalid userId' })
      }

      if (isNaN(movieIdInt) || movieIdInt <= 0) {
        return res.status(400).json({ success: false, error: 'Invalid movieId' })
      }

      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        return res.status(400).json({ success: false, error: 'Rating must be a number between 1 and 5' })
      }

      // Kiểm tra user_id có tồn tại không
      const userExists = await query('SELECT id FROM users WHERE id = ?', [userIdInt])
      if (!userExists || userExists.length === 0) {
        console.error('User not found:', { userIdInt, userId, movieIdInt })
        return res.status(404).json({ 
          success: false, 
          error: 'User not found. Vui lòng đăng nhập lại.',
          details: `User ID ${userIdInt} không tồn tại trong database`
        })
      }

      // Kiểm tra movie_id có tồn tại không
      const movieExists = await query('SELECT id FROM movies WHERE id = ?', [movieIdInt])
      if (!movieExists || movieExists.length === 0) {
        return res.status(404).json({ success: false, error: 'Movie not found' })
      }

      // Kiểm tra đã rating chưa
      const existing = await query(
        'SELECT * FROM ratings WHERE user_id = ? AND movie_id = ?',
        [userIdInt, movieIdInt]
      )

      if (existing && existing.length > 0) {
        // Update existing rating
        await query(
          'UPDATE ratings SET rating = ?, updated_at = NOW() WHERE user_id = ? AND movie_id = ?',
          [ratingNum, userIdInt, movieIdInt]
        )
        res.status(200).json({ success: true, message: 'Rating updated' })
      } else {
        // Insert new rating
        await query(
          'INSERT INTO ratings (user_id, movie_id, rating) VALUES (?, ?, ?)',
          [userIdInt, movieIdInt, ratingNum]
        )
        res.status(201).json({ success: true, message: 'Rating saved' })
      }
    } catch (error) {
      console.error('Error saving rating:', error)
      res.status(500).json({ 
        success: false, 
        error: 'Failed to save rating',
        details: error.message || 'Unknown error'
      })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

