import { query } from '../../../lib/db'

// GET /api/comments?movieId=1 - Lấy comments của một phim
// POST /api/comments - Tạo comment mới
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { movieId } = req.query

      if (!movieId) {
        return res.status(400).json({ success: false, error: 'movieId is required' })
      }

      const comments = await query(`
        SELECT 
          c.*,
          u.username,
          u.name,
          u.avatar
        FROM comments c
        INNER JOIN users u ON c.user_id = u.id
        WHERE c.movie_id = ? AND c.is_deleted = 0
        ORDER BY c.created_at DESC
      `, [movieId])

      res.status(200).json({ success: true, data: comments })
    } catch (error) {
      console.error('Error fetching comments:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch comments' })
    }
  } else if (req.method === 'POST') {
    try {
      const { userId, movieId, content } = req.body

      if (!userId || !movieId || !content) {
        return res.status(400).json({ success: false, error: 'userId, movieId and content are required' })
      }

      const userIdInt = parseInt(userId)
      const movieIdInt = parseInt(movieId)

      if (isNaN(userIdInt) || userIdInt <= 0) {
        return res.status(400).json({ success: false, error: 'Invalid userId' })
      }

      if (isNaN(movieIdInt) || movieIdInt <= 0) {
        return res.status(400).json({ success: false, error: 'Invalid movieId' })
      }

      if (!content.trim()) {
        return res.status(400).json({ success: false, error: 'Content cannot be empty' })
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

      const result = await query(
        'INSERT INTO comments (user_id, movie_id, content) VALUES (?, ?, ?)',
        [userIdInt, movieIdInt, content.trim()]
      )

      // Lấy comment vừa tạo
      const newComments = await query(`
        SELECT 
          c.*,
          u.username,
          u.name,
          u.avatar
        FROM comments c
        INNER JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
      `, [result.insertId])

      res.status(201).json({ success: true, data: newComments[0] })
    } catch (error) {
      console.error('Error creating comment:', error)
      res.status(500).json({ 
        success: false, 
        error: 'Failed to create comment',
        details: error.message || 'Unknown error'
      })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

