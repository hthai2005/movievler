import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { useTheme } from '../contexts/ThemeContext'

export default function Header({ onSearch, searchValue }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const router = useRouter()
  const currentPath = router.pathname
  const searchTimeoutRef = useRef(null)
  const inputRef = useRef(null)
  const { theme, toggleTheme } = useTheme()

  const [user, setUser] = useState(null)

  // Kiểm tra trạng thái đăng nhập từ localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData)
          setUser(parsedUser)
          setIsLoggedIn(true)
        } catch (e) {
          setIsLoggedIn(false)
        }
      } else {
        setIsLoggedIn(false)
        setUser(null)
      }
      
      // Listen for storage changes (when login/logout happens)
      const handleStorageChange = () => {
        const userData = localStorage.getItem('user')
        if (userData) {
          try {
            const parsedUser = JSON.parse(userData)
            setUser(parsedUser)
            setIsLoggedIn(true)
          } catch (e) {
            setIsLoggedIn(false)
            setUser(null)
          }
        } else {
          setIsLoggedIn(false)
          setUser(null)
        }
      }
      
      window.addEventListener('storage', handleStorageChange)
      // Also listen for custom event for same-tab updates
      window.addEventListener('authChange', handleStorageChange)
      
      return () => {
        window.removeEventListener('storage', handleStorageChange)
        window.removeEventListener('authChange', handleStorageChange)
      }
    }
  }, [])

  // Kiểm tra xem user có phải admin không
  const isAdmin = user && (user.username === 'admin' || user.email === 'admin@movievler.com')

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user')
      setIsLoggedIn(false)
      setUser(null)
      // Dispatch custom event to update other components
      window.dispatchEvent(new Event('authChange'))
      router.push('/')
    }
  }

  // Sync với searchValue từ parent nếu có
  useEffect(() => {
    if (searchValue !== undefined) {
      setSearchQuery(searchValue)
    }
  }, [searchValue])

  // Hàm kiểm tra trang hiện tại để highlight
  const isActive = (path) => {
    if (path === '/') {
      return currentPath === '/'
    }
    return currentPath.startsWith(path)
  }

  // Xử lý search với debounce và không redirect khi đang ở trang khác explore
  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchQuery(value)
    
    // Clear timeout cũ
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    // Nếu có callback từ parent (đang ở explore), gọi nó ngay
    if (onSearch) {
      onSearch(value)
    } else {
      // Nếu không có callback và đang ở trang khác explore
      // Chỉ redirect khi có text và sau khi debounce
      if (value.trim()) {
        searchTimeoutRef.current = setTimeout(() => {
          // Chỉ redirect nếu vẫn còn text và không đang ở explore
          if (value.trim() && currentPath !== '/explore') {
            router.push(`/explore?search=${encodeURIComponent(value.trim())}`)
          }
        }, 500) // Debounce 500ms
      }
    }
  }

  // Cleanup timeout khi unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  return (
    <header className="relative flex items-center justify-between whitespace-nowrap border-b border-solid border-white/10 dark:border-white/10 border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-20 py-3 sticky top-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-sm">
      {/* Logo ở góc trái */}
      <div className="flex items-center gap-4 text-gray-900 dark:text-white flex-shrink-0">
        <div className="size-6 text-primary">
          <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 6H42L36 24L42 42H6L12 24L6 6Z" fill="currentColor"></path>
          </svg>
        </div>
        <Link href="/">
          <h2 className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] cursor-pointer">
            MovieVler
          </h2>
        </Link>
      </div>
      
      {/* Navigation và Search ở giữa */}
      <div className="flex-1 flex items-center justify-center gap-4 md:gap-6 mx-2 md:mx-4">
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6">
          <Link 
            href="/trending" 
            className={`flex items-center gap-1.5 lg:gap-2 transition-colors ${
              isActive('/trending') 
                ? 'text-gray-900 dark:text-white' 
                : 'text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg lg:text-xl">trending_up</span>
            <span className="text-xs lg:text-sm font-medium hidden lg:inline">Trending</span>
          </Link>
          <Link 
            href="/explore" 
            className={`flex items-center gap-1.5 lg:gap-2 transition-colors ${
              isActive('/explore') 
                ? 'text-gray-900 dark:text-white' 
                : 'text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg lg:text-xl">explore</span>
            <span className="text-xs lg:text-sm font-medium hidden lg:inline">Explore</span>
          </Link>
          <Link 
            href="/movies" 
            className={`flex items-center gap-1.5 lg:gap-2 transition-colors ${
              isActive('/movies') 
                ? 'text-gray-900 dark:text-white' 
                : 'text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg lg:text-xl">movie</span>
            <span className="text-xs lg:text-sm font-medium hidden lg:inline">Movies</span>
          </Link>
          <Link 
            href="/tv-series" 
            className={`flex items-center gap-1.5 lg:gap-2 transition-colors ${
              isActive('/tv-series') 
                ? 'text-gray-900 dark:text-white' 
                : 'text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg lg:text-xl">tv</span>
            <span className="text-xs lg:text-sm font-medium hidden lg:inline">TV Series</span>
          </Link>
          <Link 
            href="/favourite" 
            className={`flex items-center gap-1.5 lg:gap-2 transition-colors ${
              isActive('/favourite') 
                ? 'text-gray-900 dark:text-white' 
                : 'text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg lg:text-xl">favorite</span>
            <span className="text-xs lg:text-sm font-medium hidden lg:inline">Favourite</span>
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex md:hidden h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
        >
          <span className="material-symbols-outlined text-xl">
            {isMobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
        
        {/* Search Bar */}
        <label className="relative hidden sm:flex flex-col min-w-32 md:min-w-40 !h-10 max-w-64">
          <div className="flex w-full flex-1 items-stretch rounded-lg h-full bg-gray-100 dark:bg-white/10">
            <span className="material-symbols-outlined text-gray-500 dark:text-white/60 flex items-center justify-center pl-3 md:pl-4 pr-2 text-lg md:text-xl">search</span>
            <input
              ref={inputRef}
              className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-transparent focus:border-none h-full placeholder:text-gray-500 dark:placeholder:text-white/60 px-2 pr-3 md:pr-4 text-xs md:text-sm font-normal leading-normal"
              placeholder="Search"
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={(e) => {
                // Khi nhấn Enter, redirect ngay lập tức
                if (e.key === 'Enter' && searchQuery.trim() && currentPath !== '/explore') {
                  e.preventDefault()
                  if (searchTimeoutRef.current) {
                    clearTimeout(searchTimeoutRef.current)
                  }
                  router.push(`/explore?search=${encodeURIComponent(searchQuery.trim())}`)
                }
              }}
            />
          </div>
        </label>
        
        {/* Mobile Search Button */}
        <button 
          onClick={() => inputRef.current?.focus()}
          className="flex sm:hidden h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
        >
          <span className="material-symbols-outlined text-xl">search</span>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-background-dark border-b border-gray-200 dark:border-white/10 shadow-lg z-50 md:hidden">
          <nav className="flex flex-col p-4 gap-2">
            <Link 
              href="/trending" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive('/trending') 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined">trending_up</span>
              <span className="text-sm font-medium">Trending</span>
            </Link>
            <Link 
              href="/explore" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive('/explore') 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined">explore</span>
              <span className="text-sm font-medium">Explore</span>
            </Link>
            <Link 
              href="/movies" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive('/movies') 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined">movie</span>
              <span className="text-sm font-medium">Movies</span>
            </Link>
            <Link 
              href="/tv-series" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive('/tv-series') 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined">tv</span>
              <span className="text-sm font-medium">TV Series</span>
            </Link>
            <Link 
              href="/favourite" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive('/favourite') 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              <span className="material-symbols-outlined">favorite</span>
              <span className="text-sm font-medium">Favourite</span>
            </Link>
          </nav>
        </div>
      )}
      
      {/* Nút đăng nhập/đăng ký hoặc avatar ở góc phải */}
      <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="flex h-9 md:h-10 w-9 md:w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <span className="material-symbols-outlined text-lg md:text-xl">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
        
        {isLoggedIn ? (
          <div className="relative group">
            <Link href="/profile">
              <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-9 md:size-10 cursor-pointer border-2 border-gray-200 dark:border-white/20" 
                   data-alt="User profile picture" 
                   style={{ backgroundImage: user?.avatar ? `url("${user.avatar}")` : 'url("/pictures/user.jpg")' }}>
              </div>
            </Link>
            <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white dark:bg-background-dark border border-gray-200 dark:border-white/10 shadow-lg z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <Link
                href="/profile"
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                Profile
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="block w-full text-left px-4 py-2 text-sm text-primary hover:bg-gray-100 dark:hover:bg-white/10 transition-colors font-semibold"
                >
                  <span className="material-symbols-outlined text-base align-middle mr-2">admin_panel_settings</span>
                  Admin Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-1.5 md:gap-2">
            <Link href="/register">
              <button className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-semibold text-gray-700 dark:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap">
                Register
              </button>
            </Link>
            <Link href="/login">
              <button className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-semibold bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap">
                Login
              </button>
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

