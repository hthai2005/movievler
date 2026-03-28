import Head from 'next/head'
import styles from '../styles/Layout.module.css'

export default function Layout({ children, title = 'Movie Website' }) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <link rel="icon" href="/pictures/fav-icon.png" />
      </Head>
      <div className={styles.container}>
        {/* 
          COPY-PASTE HEADER/NAVBAR CODE VÀO ĐÂY
        */}
        <header className={styles.header}>
          {/* Header content */}
        </header>
        
        <main className={styles.main}>
          {children}
        </main>
        
        {/* 
          COPY-PASTE FOOTER CODE VÀO ĐÂY
        */}
        <footer className={styles.footer}>
          {/* Footer content */}
        </footer>
      </div>
    </>
  )
}

