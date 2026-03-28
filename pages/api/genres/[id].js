import { query } from '../../../lib/db'

// GET /api/genres/[id] - Lấy chi tiết một genre
// PUT /api/genres/[id] - Cập nhật genre
// DELETE /api/genres/[id] - Xóa genre
export default async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      const genres = await query('SELECT * FROM genres WHERE id = ?', [id])
      if (!genres || genres.length === 0) {
        return res.status(404).json({ success: false, error: 'Genre not found' })
      }
      res.status(200).json({ success: true, data: genres[0] })
    } catch (error) {
      console.error('Error fetching genre:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch genre' })
    }
  } else if (req.method === 'PUT') {
    try {
      const { name } = req.body

      if (!name) {
        return res.status(400).json({ success: false, error: 'Name is required' })
      }

      // Kiểm tra genre có tồn tại không
      const existing = await query('SELECT * FROM genres WHERE id = ?', [id])
      if (!existing || existing.length === 0) {
        return res.status(404).json({ success: false, error: 'Genre not found' })
      }

      // Kiểm tra tên mới có trùng không
      const duplicate = await query('SELECT * FROM genres WHERE name = ? AND id != ?', [name, id])
      if (duplicate && duplicate.length > 0) {
        return res.status(400).json({ success: false, error: 'Genre name already exists' })
      }

      await query('UPDATE genres SET name = ? WHERE id = ?', [name, id])

      const updated = await query('SELECT * FROM genres WHERE id = ?', [id])
      res.status(200).json({ success: true, data: updated[0] })
    } catch (error) {
      console.error('Error updating genre:', error)
      res.status(500).json({ success: false, error: 'Failed to update genre' })
    }
  } else if (req.method === 'DELETE') {
    try {
      // Kiểm tra genre có tồn tại không
      const existing = await query('SELECT * FROM genres WHERE id = ?', [id])
      if (!existing || existing.length === 0) {
        return res.status(404).json({ success: false, error: 'Genre not found' })
      }

      // Xóa genre (cascade sẽ xóa các quan hệ trong movie_genres)
      await query('DELETE FROM genres WHERE id = ?', [id])

      res.status(200).json({ success: true, message: 'Genre deleted successfully' })
    } catch (error) {
      console.error('Error deleting genre:', error)
      res.status(500).json({ success: false, error: 'Failed to delete genre' })
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}



















