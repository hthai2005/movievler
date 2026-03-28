import { query } from '../../../lib/db'

// PUT /api/comments/[id] - Cập nhật comment
// DELETE /api/comments/[id] - Xóa comment
export default async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'PUT') {
    try {
      const { content } = req.body

      if (!content) {
        return res.status(400).json({ success: false, error: 'content is required' })
      }

      await query(
        'UPDATE comments SET content = ?, updated_at = NOW() WHERE id = ?',
        [content, id]
      )

      // Lấy comment đã cập nhật
      const updatedComments = await query(`
        SELECT 
          c.*,
          u.username,
          u.name,
          u.avatar
        FROM comments c
        INNER JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
      `, [id])

      res.status(200).json({ success: true, data: updatedComments[0] })
    } catch (error) {
      console.error('Error updating comment:', error)
      res.status(500).json({ success: false, error: 'Failed to update comment' })
    }
  } else if (req.method === 'DELETE') {
    try {
      // Soft delete
      await query(
        'UPDATE comments SET is_deleted = 1 WHERE id = ?',
        [id]
      )

      res.status(200).json({ success: true, message: 'Comment deleted successfully' })
    } catch (error) {
      console.error('Error deleting comment:', error)
      res.status(500).json({ success: false, error: 'Failed to delete comment' })
    }
  } else {
    res.setHeader('Allow', ['PUT', 'DELETE'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

