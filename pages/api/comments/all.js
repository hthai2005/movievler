import { query } from '../../../lib/db'

// GET /api/comments/all - Lấy tất cả comments (cho admin)
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const comments = await query(`
        SELECT 
          c.*,
          u.username,
          u.name,
          u.avatar,
          m.title as movie_title
        FROM comments c
        INNER JOIN users u ON c.user_id = u.id
        INNER JOIN movies m ON c.movie_id = m.id
        WHERE c.is_deleted = 0
        ORDER BY c.created_at DESC
      `)

      res.status(200).json({ success: true, data: comments })
    } catch (error) {
      console.error('Error fetching all comments:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch comments' })
    }
  } else {
    res.setHeader('Allow', ['GET'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}



















