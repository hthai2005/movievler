import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const router = useRouter()

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password
        }),
      })

      const result = await response.json()

      if (result.success) {
        // Lưu user vào localStorage với đầy đủ thông tin
        localStorage.setItem('user', JSON.stringify(result.data))
        // Dispatch custom event to update header
        window.dispatchEvent(new Event('authChange'))
        // Redirect to home page
        router.push('/')
      } else {
        setError(result.error || 'Đăng nhập thất bại')
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Có lỗi xảy ra khi đăng nhập. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Login - MovieVler</title>
        <meta name="description" content="Login to your MovieVler account" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display">
        <Header />
        
        <main className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-md space-y-8">
            <div>
              <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Login to your account</h2>
              <p className="mt-2 text-center text-sm text-gray-600 dark:text-white/70">
                Don't have an account?{' '}
                <Link href="/register" className="font-medium text-primary hover:text-primary/90">
                  Register here
                </Link>
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="mt-8 space-y-6" method="POST">
              {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-800 dark:text-red-200">
                  {error}
                </div>
              )}
              
              <div className="rounded-md shadow-sm -space-y-px flex flex-col gap-4">
                <div>
                  <label className="sr-only" htmlFor="email-address">Email address or username</label>
                  <input
                    autoComplete="email"
                    className="relative block w-full appearance-none rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 px-3 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white/40 focus:z-10 focus:border-primary focus:outline-none focus:ring-primary sm:text-sm"
                    id="email-address"
                    name="email"
                    placeholder="Email address or username"
                    required
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="sr-only" htmlFor="password">Password</label>
                  <input
                    autoComplete="current-password"
                    className="relative block w-full appearance-none rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 px-3 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white/40 focus:z-10 focus:border-primary focus:outline-none focus:ring-primary sm:text-sm"
                    id="password"
                    name="password"
                    placeholder="Password"
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-end">
                <div className="text-sm">
                  <Link href="#" className="font-medium text-primary hover:text-primary/90">
                    Forgot your password?
                  </Link>
                </div>
              </div>
              
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative flex w-full justify-center rounded-lg border border-transparent bg-primary py-3 px-4 text-sm font-semibold text-white hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Đang đăng nhập...' : 'Login'}
                </button>
              </div>
            </form>
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  )
}

