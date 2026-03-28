import { query } from '../../lib/db'

// API endpoint để test kết nối database
// GET /api/test-db
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    // Test 1: Kiểm tra kết nối cơ bản
    const result = await query('SELECT 1 as test')
    
    // Test 2: Kiểm tra database có tồn tại không
    const dbCheck = await query('SELECT DATABASE() as current_db')
    
    // Test 3: Kiểm tra các bảng có tồn tại không
    const tables = await query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
    `)

    // Test 4: Đếm số bảng
    const tableCount = await query(`
      SELECT COUNT(*) as count 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
    `)

    res.status(200).json({
      success: true,
      message: '✅ Kết nối database thành công!',
      data: {
        connection: 'OK',
        currentDatabase: dbCheck[0]?.current_db || 'unknown',
        tablesFound: tables.length,
        tables: tables.map(t => t.TABLE_NAME),
        tableCount: tableCount[0]?.count || 0
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Database connection error:', error)
    
    // Phân tích lỗi chi tiết
    let errorMessage = 'Lỗi kết nối database'
    let errorDetails = error.message

    if (error.code === 'ECONNREFUSED') {
      errorMessage = '❌ Không thể kết nối đến MySQL server'
      errorDetails = 'MySQL server có thể chưa được khởi động. Hãy kiểm tra XAMPP/WAMP.'
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = '❌ Sai username hoặc password'
      errorDetails = 'Kiểm tra lại DB_USER và DB_PASSWORD trong file .env.local'
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      errorMessage = '❌ Database không tồn tại'
      errorDetails = `Database "${process.env.DB_NAME || 'movievler'}" chưa được tạo. Hãy tạo database trong phpMyAdmin.`
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = '❌ Kết nối timeout'
      errorDetails = 'MySQL server không phản hồi. Kiểm tra MySQL đang chạy và port đúng.'
    }

    res.status(500).json({
      success: false,
      error: errorMessage,
      details: errorDetails,
      errorCode: error.code,
      config: {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        database: process.env.DB_NAME || 'movievler',
        hasPassword: !!process.env.DB_PASSWORD
      },
      troubleshooting: [
        '1. Kiểm tra MySQL server đang chạy (XAMPP/WAMP)',
        '2. Kiểm tra file .env.local có đúng thông tin không',
        '3. Kiểm tra database đã được tạo trong phpMyAdmin chưa',
        '4. Kiểm tra username/password có đúng không'
      ]
    })
  }
}



















