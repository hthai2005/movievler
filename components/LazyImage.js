import { useState } from 'react'

export default function LazyImage({ src, alt, className = '', style = {}, aspectRatio = '2/3' }) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  return (
    <div 
      className={`relative bg-center bg-no-repeat bg-cover ${className}`}
      style={{
        ...style,
        backgroundImage: imageLoaded && !imageError ? `url("${src}")` : 'none',
        backgroundColor: imageLoaded && !imageError ? 'transparent' : '#1a1a1a',
        aspectRatio: aspectRatio
      }}
    >
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-white/5 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin"></div>
        </div>
      )}
      {imageError && (
        <div className="absolute inset-0 bg-white/5 flex items-center justify-center">
          <span className="material-symbols-outlined text-white/40">image_not_supported</span>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none"
        loading="lazy"
        onLoad={() => setImageLoaded(true)}
        onError={() => {
          setImageError(true)
          setImageLoaded(true)
        }}
      />
    </div>
  )
}



















