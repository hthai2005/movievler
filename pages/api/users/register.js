import { query } from '../../../lib/db'

// POST /api/users/register - Đăng ký
export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { username, email, password, name } = req.body

      if (!username || !email || !password) {
        return res.status(400).json({ success: false, error: 'Username, email and password are required' })
      }

      // Kiểm tra username hoặc email đã tồn tại chưa
      const existingUsers = await query(
        'SELECT * FROM users WHERE username = ? OR email = ?',
        [username, email]
      )

      if (existingUsers && existingUsers.length > 0) {
        return res.status(400).json({ success: false, error: 'Username or email already exists' })
      }

      // Hash password (trong thực tế nên dùng bcrypt)
      // Tạm thời lưu plain text cho demo - KHÔNG NÊN DÙNG TRONG PRODUCTION
      const hashedPassword = password

      // Tạo user mới
      await query(
        'INSERT INTO users (username, email, password, name) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, name || username]
      )

      // Lấy user vừa tạo (không bao gồm password)
      const newUsers = await query(
        'SELECT id, username, email, name, avatar, created_at FROM users WHERE username = ?',
        [username]
      )

      res.status(201).json({ 
        success: true, 
        data: newUsers && newUsers.length > 0 ? newUsers[0] : null
      })
    } catch (error) {
      console.error('Error registering user:', error)
      res.status(500).json({ success: false, error: 'Failed to register' })
    }
  } else {
    res.setHeader('Allow', ['POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

