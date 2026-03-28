import { query } from '../../../lib/db'

// GET /api/genres - Lấy danh sách tất cả genres
// POST /api/genres - Tạo genre mới
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const genres = await query('SELECT * FROM genres ORDER BY name ASC')
      res.status(200).json({ success: true, data: genres })
    } catch (error) {
      console.error('Error fetching genres:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch genres' })
    }
  } else if (req.method === 'POST') {
    try {
      const { name } = req.body

      if (!name) {
        return res.status(400).json({ success: false, error: 'Name is required' })
      }

      // Kiểm tra genre đã tồn tại chưa
      const existing = await query('SELECT * FROM genres WHERE name = ?', [name])
      if (existing && existing.length > 0) {
        return res.status(400).json({ success: false, error: 'Genre already exists' })
      }

      const result = await query('INSERT INTO genres (name) VALUES (?)', [name])
      const newGenre = await query('SELECT * FROM genres WHERE id = ?', [result.insertId])

      res.status(201).json({ 
        success: true, 
        message: 'Genre created successfully',
        data: newGenre[0] 
      })
    } catch (error) {
      console.error('Error creating genre:', error)
      res.status(500).json({ success: false, error: 'Failed to create genre', details: error.message })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

