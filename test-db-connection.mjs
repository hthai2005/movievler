/**
 * Script để test kết nối database
 * Chạy: npm run test-db hoặc node test-db-connection.mjs
 */

// Sử dụng dynamic import cho ES modules
let query, getPool

async function loadDb() {
  const db = await import('./lib/db.js')
  query = db.query
  getPool = db.getPool
}

async function testConnection() {
  // Load database module
  await loadDb()
  
  console.log('🔍 Đang kiểm tra kết nối database...\n')
  
  try {
    // Test 1: Kiểm tra kết nối cơ bản
    console.log('1️⃣  Kiểm tra kết nối cơ bản...')
    const result = await query('SELECT 1 as test')
    console.log('   ✅ Kết nối thành công!\n')
    
    // Test 2: Kiểm tra database hiện tại
    console.log('2️⃣  Kiểm tra database hiện tại...')
    const dbCheck = await query('SELECT DATABASE() as current_db')
    console.log(`   ✅ Database: ${dbCheck[0]?.current_db}\n`)
    
    // Test 3: Kiểm tra các bảng
    console.log('3️⃣  Kiểm tra các bảng trong database...')
    const tables = await query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
    `)
    console.log(`   ✅ Tìm thấy ${tables.length} bảng:`)
    tables.forEach((table, index) => {
      console.log(`      ${index + 1}. ${table.TABLE_NAME}`)
    })
    console.log('')
    
    // Test 4: Kiểm tra connection pool
    console.log('4️⃣  Kiểm tra connection pool...')
    const pool = getPool()
    console.log(`   ✅ Connection pool đã được khởi tạo`)
    if (pool && pool.config) {
      console.log(`   ✅ Connection limit: ${pool.config.connectionLimit || 'N/A'}`)
    }
    console.log('')
    
    console.log('🎉 TẤT CẢ CÁC KIỂM TRA ĐỀU THÀNH CÔNG!')
    console.log('✅ Database đã sẵn sàng để sử dụng.\n')
    
    // Đóng pool khi xong
    if (pool && typeof pool.end === 'function') {
      await pool.end()
    }
    process.exit(0)
    
  } catch (error) {
    console.error('\n❌ LỖI KẾT NỐI DATABASE:\n')
    console.error(`   Mã lỗi: ${error.code || 'N/A'}`)
    console.error(`   Thông báo: ${error.message}\n`)
    
    // Phân tích lỗi
    if (error.code === 'ECONNREFUSED') {
      console.error('💡 Gợi ý: MySQL server chưa được khởi động.')
      console.error('   → Khởi động XAMPP/WAMP và bật MySQL\n')
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 Gợi ý: Sai username hoặc password.')
      console.error('   → Kiểm tra file .env.local\n')
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('💡 Gợi ý: Database chưa được tạo.')
      console.error('   → Tạo database trong phpMyAdmin\n')
    } else if (error.code === 'ETIMEDOUT') {
      console.error('💡 Gợi ý: Kết nối timeout.')
      console.error('   → Kiểm tra MySQL server đang chạy và port đúng\n')
    }
    
    process.exit(1)
  }
}

// Chạy test
testConnection()



















