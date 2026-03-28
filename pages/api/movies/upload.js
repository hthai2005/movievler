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
    const uploadDir = path.join(process.cwd(), 'public', 'pictures', 'movies')
    
    // Đảm bảo thư mục tồn tại
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const form = new IncomingForm({
      uploadDir: uploadDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
      multiples: false,
    })

    form.parse(req, (err, fields, files) => {
      if (err) {
        console.error('Formidable parse error:', err)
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
    console.log('Starting file upload...')
    const { fields, files } = await parseForm(req)
    
    console.log('Form parsed. Fields:', Object.keys(fields), 'Files:', Object.keys(files))

    // Tìm file trong các field có thể có
    const file = files.file || files.poster || files.image
    
    if (!file) {
      console.error('No file found in upload. Available files:', Object.keys(files))
      return res.status(400).json({ 
        success: false, 
        error: 'No file uploaded. Please select a file.',
        debug: { availableFiles: Object.keys(files) }
      })
    }

    // Lấy file đầu tiên nếu là array
    const uploadedFile = Array.isArray(file) ? file[0] : file

    if (!uploadedFile) {
      console.error('Uploaded file is null or undefined')
      return res.status(400).json({ success: false, error: 'Invalid file upload - file is null' })
    }

    if (!uploadedFile.filepath) {
      console.error('Uploaded file has no filepath:', uploadedFile)
      return res.status(400).json({ success: false, error: 'Invalid file upload - no filepath' })
    }

    console.log('File found:', {
      originalFilename: uploadedFile.originalFilename,
      filepath: uploadedFile.filepath,
      size: uploadedFile.size,
      mimetype: uploadedFile.mimetype
    })

    // Tạo tên file mới (tránh trùng lặp)
    const timestamp = Date.now()
    const originalName = uploadedFile.originalFilename || uploadedFile.name || 'upload'
    const ext = path.extname(originalName) || '.jpg'
    const baseName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9]/g, '_')
    const newFileName = `${baseName}_${timestamp}${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'pictures', 'movies')
    const newFilePath = path.join(uploadDir, newFileName)

    // Đảm bảo thư mục tồn tại
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    // Di chuyển file từ temp folder đến destination
    fs.renameSync(uploadedFile.filepath, newFilePath)

    // Trả về URL của file
    const fileUrl = `/pictures/movies/${newFileName}`

    res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: fileUrl,
        filename: newFileName,
        size: uploadedFile.size || 0,
        mimetype: uploadedFile.mimetype || 'image/jpeg'
      }
    })
  } catch (error) {
    console.error('Error uploading file:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Failed to upload file', 
      details: error.message 
    })
  }
}

