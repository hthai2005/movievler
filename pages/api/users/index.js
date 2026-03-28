import { query } from '../../../lib/db'

// GET /api/users - Lấy danh sách tất cả users (chỉ admin)
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const users = await query(`
        SELECT 
          id, 
          username, 
          email, 
          name, 
          avatar, 
          created_at,
          updated_at
        FROM users
        ORDER BY created_at DESC
      `)

      // Đếm tổng số users
      const countResult = await query('SELECT COUNT(*) as total FROM users')
      const totalUsers = countResult[0]?.total || 0

      res.status(200).json({ 
        success: true, 
        data: users,
        total: totalUsers
      })
    } catch (error) {
      console.error('Error fetching users:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch users' })
    }
  } else {
    res.setHeader('Allow', ['GET'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}



















