import Link from 'next/link'

export default function Hero() {
  return (
    <div className="px-4 py-5">
      <div 
        className="relative w-full bg-center bg-no-repeat bg-cover flex flex-col justify-end overflow-hidden rounded-xl min-h-[400px]" 
        data-alt="Promotional banner for Spider-Man"
        style={{ backgroundImage: 'url("/pictures/movies/spiderman/sp0.jpg")' }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-background-dark/20 to-transparent"></div>
        <div className="relative z-10 p-8 text-white">
          <h1 className="text-4xl font-bold">Spider-Man</h1>
          <p className="max-w-2xl mt-2 text-white/80">
            Follow the amazing journey of Peter Parker as he balances his life as a high school student with his responsibilities as the web-slinging superhero Spider-Man.
          </p>
          <Link href="/movie/9">
            <button className="mt-4 px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors">
              Watch Now
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}

