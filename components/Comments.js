import { useState, useEffect } from 'react'

export default function Comments({ movieId }) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [currentUser, setCurrentUser] = useState(null)

  // Load current user và comments từ API
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user')
      if (user) {
        setCurrentUser(JSON.parse(user))
      }
    }
    
    // Load comments from API
    loadComments()
  }, [movieId])

  const loadComments = async () => {
    if (!movieId) return
    
    try {
      const res = await fetch(`/api/comments?movieId=${movieId}`)
      const data = await res.json()
      if (data.success) {
        // Format comments để match với format cũ
        const formattedComments = data.data.map(comment => ({
          id: comment.id.toString(),
          movieId: comment.movie_id,
          userId: comment.user_id.toString(),
          username: comment.name || comment.username || 'Anonymous',
          content: comment.content,
          createdAt: comment.created_at,
          updatedAt: comment.updated_at || comment.created_at
        }))
        setComments(formattedComments)
      } else {
        console.error('Failed to load comments:', data.error)
        setComments([])
      }
    } catch (error) {
      console.error('Error loading comments:', error)
      setComments([])
    }
  }

  // Thêm comment mới
  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || !currentUser) return

    // Đảm bảo userId là số
    const userId = parseInt(currentUser.id)
    if (!userId || isNaN(userId)) {
      alert('Lỗi: Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.')
      console.error('Invalid userId:', currentUser)
      return
    }

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          movieId: parseInt(movieId),
          content: newComment.trim()
        })
      })

      const data = await res.json()
      if (data.success) {
        // Reload comments from API
        await loadComments()
        setNewComment('')
      } else {
        alert('Lỗi: ' + (data.error || 'Không thể thêm bình luận'))
      }
    } catch (error) {
      console.error('Error adding comment:', error)
      alert('Lỗi: Không thể thêm bình luận. Vui lòng thử lại.')
    }
  }

  // Bắt đầu edit comment
  const handleStartEdit = (comment) => {
    setEditingId(comment.id)
    setEditContent(comment.content)
  }

  // Lưu comment đã edit
  const handleSaveEdit = async (commentId) => {
    if (!editContent.trim()) return

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: editContent.trim()
        })
      })

      const data = await res.json()
      if (data.success) {
        // Reload comments from API
        await loadComments()
        setEditingId(null)
        setEditContent('')
      } else {
        alert('Lỗi: ' + (data.error || 'Không thể cập nhật bình luận'))
      }
    } catch (error) {
      console.error('Error updating comment:', error)
      alert('Lỗi: Không thể cập nhật bình luận. Vui lòng thử lại.')
    }
  }

  // Hủy edit
  const handleCancelEdit = () => {
    setEditingId(null)
    setEditContent('')
  }

  // Xóa comment
  const handleDelete = async (commentId) => {
    if (!confirm('Bạn có chắc muốn xóa bình luận này?')) return

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE'
      })

      const data = await res.json()
      if (data.success) {
        // Reload comments from API
        await loadComments()
      } else {
        alert('Lỗi: ' + (data.error || 'Không thể xóa bình luận'))
      }
    } catch (error) {
      console.error('Error deleting comment:', error)
      alert('Lỗi: Không thể xóa bình luận. Vui lòng thử lại.')
    }
  }

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Vừa xong'
    if (minutes < 60) return `${minutes} phút trước`
    if (hours < 24) return `${hours} giờ trước`
    if (days < 7) return `${days} ngày trước`
    return date.toLocaleDateString('vi-VN')
  }

  return (
    <div className="px-4 md:px-6 py-6 border-t border-gray-200 dark:border-white/10">
      <h3 className="text-gray-900 dark:text-white text-2xl font-bold leading-tight mb-6">Comments</h3>

      {/* Form thêm comment */}
      {currentUser ? (
        <form onSubmit={handleAddComment} className="mb-6">
          <div className="flex gap-3">
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Viết bình luận..."
                className="w-full px-4 py-3 rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                rows="3"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors self-start"
            >
              Post
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/60 text-center">
          <p>Vui lòng <a href="/login" className="text-primary hover:underline">đăng nhập</a> để bình luận</p>
        </div>
      )}

      {/* Danh sách comments */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-600 dark:text-white/60 text-center py-8">Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
              {editingId === comment.id ? (
                // Edit mode
                <div className="space-y-3">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-white/10 border border-gray-200 dark:border-white/20 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    rows="3"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(comment.id)}
                      className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 bg-gray-200 dark:bg-white/10 text-gray-900 dark:text-white rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-white/20 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View mode
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                        {comment.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-gray-900 dark:text-white font-semibold">{comment.username}</p>
                        <p className="text-gray-600 dark:text-white/60 text-xs">{formatDate(comment.createdAt || comment.created_at)}</p>
                      </div>
                    </div>
                    {currentUser && (currentUser.id.toString() === comment.userId || currentUser.email === comment.userId || currentUser.username === comment.userId) && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStartEdit(comment)}
                          className="text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white text-sm transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(comment.id)}
                          className="text-gray-600 dark:text-white/60 hover:text-red-400 text-sm transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-800 dark:text-white/80 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                  {comment.updatedAt !== comment.createdAt && (
                    <p className="text-gray-500 dark:text-white/40 text-xs mt-2 italic">(Đã chỉnh sửa)</p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

