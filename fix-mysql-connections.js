/**
 * Script để fix vấn đề "Too many connections" trong MySQL
 * Chạy: node fix-mysql-connections.js
 * 
 * Script này sẽ:
 * 1. Kiểm tra max_connections hiện tại
 * 2. Kill idle connections
 * 3. Tăng max_connections tạm thời (nếu cần)
 */

const mysql = require('mysql2/promise')
const { readFileSync } = require('fs')
const { join } = require('path')

// Load environment variables from .env.local if it exists
try {
  const envFile = readFileSync(join(__dirname, '.env.local'), 'utf8')
  envFile.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/)
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].trim()
    }
  })
} catch (error) {
  // .env.local không tồn tại, sử dụng env vars từ system
}

const fixConnections = async () => {
  let connection = null
  
  try {
    // Thử kết nối với retry
    let retries = 3
    while (retries > 0) {
      try {
        connection = await mysql.createConnection({
          host: process.env.DB_HOST || 'localhost',
          port: process.env.DB_PORT || 3306,
          user: process.env.DB_USER || 'root',
          password: process.env.DB_PASSWORD || '',
          database: process.env.DB_NAME || 'movievler',
          connectTimeout: 5000
        })
        break
      } catch (error) {
        if (error.code === 'ER_CON_COUNT_ERROR' && retries > 1) {
          console.log(`⚠️  Too many connections. Waiting 2 seconds before retry (${4 - retries}/3)...`)
          await new Promise(resolve => setTimeout(resolve, 2000))
          retries--
        } else {
          throw error
        }
      }
    }

    if (!connection) {
      throw new Error('Failed to connect after retries')
    }

    console.log('✅ Connected to MySQL\n')
    console.log('🔧 Fixing connection issues...\n')

    // 1. Kiểm tra max_connections
    const [maxConn] = await connection.execute('SHOW VARIABLES LIKE "max_connections"')
    const maxConnValue = parseInt(maxConn[0].Value)
    console.log(`📊 Current max_connections: ${maxConnValue}`)

    // 2. Kiểm tra số connections hiện tại
    const [currentConn] = await connection.execute('SHOW STATUS LIKE "Threads_connected"')
    const currentConnValue = parseInt(currentConn[0].Value)
    console.log(`📊 Current connections: ${currentConnValue}`)

    const usagePercent = (currentConnValue / maxConnValue * 100).toFixed(1)
    console.log(`📈 Connection usage: ${usagePercent}% (${currentConnValue}/${maxConnValue})\n`)

    // 3. Kill idle connections
    console.log('🗑️  Step 1: Killing idle connections...')
    const [idleConnections] = await connection.execute(`
      SELECT ID, USER, HOST, TIME, DB
      FROM information_schema.PROCESSLIST
      WHERE COMMAND = 'Sleep' AND TIME > 60
      AND ID != CONNECTION_ID()
      ORDER BY TIME DESC
    `)

    if (idleConnections.length > 0) {
      console.log(`   Found ${idleConnections.length} idle connections`)
      let killed = 0
      for (const conn of idleConnections) {
        try {
          await connection.execute(`KILL ${conn.ID}`)
          killed++
        } catch (error) {
          // Ignore errors (connection might already be closed)
        }
      }
      console.log(`   ✅ Killed ${killed} idle connections\n`)
    } else {
      console.log('   ✅ No idle connections found\n')
    }

    // 4. Tăng max_connections tạm thời (nếu usage > 80%)
    if (usagePercent > 80 && maxConnValue < 200) {
      console.log('⚙️  Step 2: Increasing max_connections temporarily...')
      try {
        // Tăng lên 200 (hoặc gấp đôi, tùy giá trị hiện tại)
        const newMax = Math.max(200, maxConnValue * 2)
        await connection.execute(`SET GLOBAL max_connections = ${newMax}`)
        console.log(`   ✅ Increased max_connections to ${newMax}`)
        console.log(`   ⚠️  Note: This is temporary. To make it permanent, edit MySQL config file (my.ini or my.cnf)`)
        console.log(`   ⚠️  Add: max_connections = ${newMax}\n`)
      } catch (error) {
        if (error.code === 'ER_SPECIFIC_ACCESS_DENIED_ERROR') {
          console.log('   ⚠️  Cannot change max_connections - insufficient privileges')
          console.log('   💡 Run MySQL as root or with SUPER privilege\n')
        } else {
          console.log(`   ⚠️  Error: ${error.message}\n`)
        }
      }
    } else {
      console.log('⚙️  Step 2: max_connections is sufficient, no change needed\n')
    }

    // 5. Kiểm tra lại sau khi fix
    const [afterConn] = await connection.execute('SHOW STATUS LIKE "Threads_connected"')
    const [afterMaxConn] = await connection.execute('SHOW VARIABLES LIKE "max_connections"')
    const afterConnValue = parseInt(afterConn[0].Value)
    const afterMaxConnValue = parseInt(afterMaxConn[0].Value)
    const afterUsagePercent = (afterConnValue / afterMaxConnValue * 100).toFixed(1)

    console.log('📊 After fix:')
    console.log(`   Current connections: ${afterConnValue}`)
    console.log(`   Max connections: ${afterMaxConnValue}`)
    console.log(`   Usage: ${afterUsagePercent}%\n`)

    if (afterUsagePercent < 80) {
      console.log('✅ Connection issues fixed!')
    } else {
      console.log('⚠️  Connection usage still high. Consider:')
      console.log('   1. Restart MySQL server')
      console.log('   2. Increase max_connections in MySQL config file')
      console.log('   3. Check for connection leaks in your application')
    }

  } catch (error) {
    console.error('❌ Error fixing connections:', error.message)
    if (error.code === 'ER_CON_COUNT_ERROR') {
      console.error('\n⚠️  Cannot connect - too many connections!')
      console.error('\n💡 Solutions:')
      console.error('   1. Restart MySQL server (XAMPP/WAMP)')
      console.error('   2. Kill MySQL processes manually')
      console.error('   3. Edit MySQL config file to increase max_connections')
      console.error('   4. Check for connection leaks in your code')
    }
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

fixConnections().catch(console.error)



