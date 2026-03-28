import { IncomingForm } from 'formidable'
import fs from 'fs'
import path from 'path'

// Disable body parser để xử lý file upload
export const config = {
  api: {
    bodyParser: false,
  },
}

// Helper function để parse form với Promise
function parseForm(req) {
  return new Promise((resolve, reject) => {
    const form = new IncomingForm({
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    })

    form.parse(req, (err, fields, files) => {
      if (err) {
        reject(err)
      } else {
        resolve({ fields, files })
      }
    })
  })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const { fields, files } = await parseForm(req)
    
    // Tìm file trong các field có thể có
    const file = files.file || files.avatar || files.image
    
    if (!file) {
      return res.status(400).json({ 
        success: false, 
        error: 'No file uploaded. Please select a file.'
      })
    }

    // Lấy file đầu tiên nếu là array
    const uploadedFile = Array.isArray(file) ? file[0] : file

    if (!uploadedFile || !uploadedFile.filepath) {
      return res.status(400).json({ success: false, error: 'Invalid file upload' })
    }

    // Kiểm tra loại file
    if (!uploadedFile.mimetype || !uploadedFile.mimetype.startsWith('image/')) {
      return res.status(400).json({ success: false, error: 'File must be an image' })
    }

    // Tạo tên file mới (tránh trùng lặp)
    const timestamp = Date.now()
    const originalName = uploadedFile.originalFilename || uploadedFile.name || 'avatar'
    const ext = path.extname(originalName) || '.jpg'
    const baseName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9]/g, '_')
    const newFileName = `avatar_${timestamp}_${baseName}${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'pictures', 'users')
    const newFilePath = path.join(uploadDir, newFileName)

    // Đảm bảo thư mục tồn tại
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    // Di chuyển file từ temp folder đến destination
    fs.renameSync(uploadedFile.filepath, newFilePath)

    // Trả về URL của file
    const fileUrl = `/pictures/users/${newFileName}`

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        url: fileUrl,
        filename: newFileName,
        size: uploadedFile.size || 0,
        mimetype: uploadedFile.mimetype || 'image/jpeg'
      }
    })
  } catch (error) {
    console.error('Error uploading avatar:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Failed to upload avatar', 
      details: error.message 
    })
  }
}

