import { query } from '../../../lib/db'

// GET /api/favorites?userId=1 - Lấy danh sách favorites của user
// POST /api/favorites - Thêm vào favorites
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { userId } = req.query

      if (!userId) {
        return res.status(400).json({ success: false, error: 'userId is required' })
      }

      const favorites = await query(`
        SELECT 
          m.*,
          f.created_at as favorited_at,
          GROUP_CONCAT(DISTINCT g.name) as genres
        FROM favorites f
        INNER JOIN movies m ON f.movie_id = m.id
        LEFT JOIN movie_genres mg ON m.id = mg.movie_id
        LEFT JOIN genres g ON mg.genre_id = g.id
        WHERE f.user_id = ?
        GROUP BY m.id
        ORDER BY f.created_at DESC
      `, [userId])

      // Đảm bảo favorites là array
      const favoritesArray = Array.isArray(favorites) ? favorites : []

      // Format kết quả
      const formattedFavorites = favoritesArray.map(movie => ({
        ...movie,
        genres: movie.genres ? (typeof movie.genres === 'string' ? movie.genres.split(',').filter(g => g) : []) : []
      }))

      res.status(200).json({ success: true, data: formattedFavorites })
    } catch (error) {
      console.error('Error fetching favorites:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch favorites' })
    }
  } else if (req.method === 'POST') {
    try {
      const { userId, movieId } = req.body

      if (!userId || !movieId) {
        return res.status(400).json({ success: false, error: 'userId and movieId are required' })
      }

      // Kiểm tra đã favorite chưa
      const existing = await query(
        'SELECT * FROM favorites WHERE user_id = ? AND movie_id = ?',
        [userId, movieId]
      )

      if (existing && existing.length > 0) {
        return res.status(400).json({ success: false, error: 'Already favorited' })
      }

      // Kiểm tra movie có tồn tại không
      const movieCheck = await query('SELECT id FROM movies WHERE id = ?', [movieId])
      if (!movieCheck || movieCheck.length === 0) {
        return res.status(404).json({ success: false, error: 'Movie not found' })
      }

      await query(
        'INSERT INTO favorites (user_id, movie_id) VALUES (?, ?)',
        [userId, movieId]
      )

      res.status(201).json({ success: true, message: 'Added to favorites' })
    } catch (error) {
      console.error('Error adding favorite:', error)
      res.status(500).json({ success: false, error: 'Failed to add favorite' })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

