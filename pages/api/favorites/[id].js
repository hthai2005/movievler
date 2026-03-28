import { query } from '../../../lib/db'

// DELETE /api/favorites/[id]?userId=1 - Xóa khỏi favorites
export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    try {
      const { id } = req.query
      const { userId } = req.query

      if (!userId) {
        return res.status(400).json({ success: false, error: 'userId is required' })
      }

      if (!id) {
        return res.status(400).json({ success: false, error: 'movieId is required' })
      }

      const result = await query(
        'DELETE FROM favorites WHERE user_id = ? AND movie_id = ?',
        [userId, id]
      )

      // Kiểm tra xem có xóa được không (có thể không tồn tại)
      // result từ query() là OkPacket object có affectedRows
      if (!result || (result.affectedRows !== undefined && result.affectedRows === 0)) {
        return res.status(404).json({ success: false, error: 'Favorite not found' })
      }

      res.status(200).json({ success: true, message: 'Removed from favorites' })
    } catch (error) {
      console.error('Error removing favorite:', error)
      res.status(500).json({ success: false, error: 'Failed to remove favorite' })
    }
  } else {
    res.setHeader('Allow', ['DELETE'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

