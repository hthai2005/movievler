import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="mt-12 py-6 border-t border-gray-200 dark:border-white/10 px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600 dark:text-white/60">© 2024 MovieVler. All rights reserved.</p>
        <nav className="flex gap-4">
          <Link href="/about" className="text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white transition-colors">
            About Us
          </Link>
          <Link href="/contact" className="text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white transition-colors">
            Contact
          </Link>
          <Link href="/privacy" className="text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white transition-colors">
            Privacy Policy
          </Link>
        </nav>
      </div>
    </footer>
  )
}

