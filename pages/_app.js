import '../styles/globals.css'
import { ThemeProvider } from '../contexts/ThemeContext'

export default function App({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <div className="font-display bg-background-light dark:bg-background-dark">
        <Component {...pageProps} />
      </div>
    </ThemeProvider>
  )
}

