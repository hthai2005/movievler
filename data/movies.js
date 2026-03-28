// Movie data chung cho tất cả các trang
export const allMoviesData = [
  // movie-*.jpg
  { id: 1, title: 'Inception', genres: ['Sci-Fi', 'Action'], year: 2010, image: '/pictures/movies/movie-1.jpg' },
  { id: 2, title: 'The Dark Knight', genres: ['Action', 'Crime'], year: 2008, image: '/pictures/movies/movie-2.jpg' },
  { id: 3, title: 'Shang Chi', genres: ['Action', 'Adventure'], year: 2021, image: '/pictures/movies/movie-3.jpg' },
  { id: 4, title: 'Blade Runner 2049', genres: ['Sci-Fi', 'Thriller'], year: 2017, image: '/pictures/movies/movie-4.jpg' },
  { id: 5, title: 'Dune', genres: ['Sci-Fi', 'Adventure'], year: 2021, image: '/pictures/movies/movie-5.jpg' },
  { id: 6, title: 'Joker', genres: ['Drama', 'Thriller'], year: 2019, image: '/pictures/movies/movie-6.jpg' },
  { id: 7, title: 'Dune', genres: ['Sci-Fi', 'Adventure'], year: 2021, image: '/pictures/movies/movie-7.jpg' },
  { id: 8, title: 'Blade Runner 2049', genres: ['Sci-Fi', 'Thriller'], year: 2017, image: '/pictures/movies/movie-8.jpg' },
  
  // popular-movie-*.jpg
  { id: 9, title: 'Spider-Man: No Way Home', genres: ['Action', 'Sci-Fi', 'Adventure'], year: 2021, image: '/pictures/movies/popular-movie-1.jpg' }, // Same as Spider-Man (id: 17) - use folder spiderman
  { id: 10, title: 'Parasite', genres: ['Thriller', 'Drama'], year: 2019, image: '/pictures/movies/popular-movie-2.jpg' },
  { id: 11, title: 'Loki', genres: ['Action', 'Sci-Fi', 'Adventure'], year: 2021, image: '/pictures/movies/popular-movie-3.jpg', type: 'TV Show' }, // Same as Loki (id: 20) - use folder Loki
  { id: 12, title: 'The Batman', genres: ['Action', 'Crime'], year: 2022, image: '/pictures/movies/popular-movie-4.jpg' },
  { id: 13, title: 'Everything Everywhere All at Once', genres: ['Action', 'Comedy'], year: 2022, image: '/pictures/movies/popular-movie-5.jpg' },
  { id: 14, title: 'Top Gun: Maverick', genres: ['Action', 'Drama'], year: 2022, image: '/pictures/movies/popular-movie-6.jpg' },
  { id: 15, title: 'Oppenheimer', genres: ['Drama', 'Biography'], year: 2023, image: '/pictures/movies/popular-movie-7.jpg' },
  { id: 16, title: 'The Creator', genres: ['Sci-Fi', 'Action'], year: 2023, image: '/pictures/movies/popular-movie-8.jpg' },
  
  // Subfolders
  // Note: Spider-Man (id: 17) và Loki (id: 20) đã được merge vào popular-movie-1 (id: 9) và popular-movie-3 (id: 11)
  { id: 18, title: 'Cruella', genres: ['Drama', 'Comedy'], year: 2021, image: '/pictures/movies/cruella/i17.jpg' },
  { id: 19, title: 'Jumanji', genres: ['Adventure', 'Comedy'], year: 2019, image: '/pictures/movies/movie-1.jpg' },
  // id: 21 (Shang Chi) đã được merge vào id: 3
  { id: 22, title: 'Sonic 3', genres: ['Action', 'Comedy'], year: 2020, image: '/pictures/movies/i24.jpg' },
  
  // i*.jpg - đặt tên theo số
  { id: 23, title: 'Movie I9', genres: ['Action'], year: 2023, image: '/pictures/movies/i9.jpg' },
  { id: 24, title: 'Movie I10', genres: ['Drama'], year: 2023, image: '/pictures/movies/i10.jpg' },
  { id: 25, title: 'Movie I11', genres: ['Action'], year: 2023, image: '/pictures/movies/i11.jpg' },
  { id: 26, title: 'Movie I12', genres: ['Thriller'], year: 2023, image: '/pictures/movies/i12.jpg' },
  { id: 27, title: 'Movie I13', genres: ['Sci-Fi'], year: 2023, image: '/pictures/movies/i13.jpg' },
  { id: 28, title: 'Movie I14', genres: ['Action'], year: 2023, image: '/pictures/movies/i14.jpg' },
  { id: 29, title: 'Movie I15', genres: ['Drama'], year: 2023, image: '/pictures/movies/i15.jpg' },
  { id: 30, title: 'Movie I16', genres: ['Action'], year: 2023, image: '/pictures/movies/i16.jpg' },
  { id: 31, title: 'Movie I17', genres: ['Drama'], year: 2023, image: '/pictures/movies/cruella/i17.jpg' },
  { id: 32, title: 'Movie I18', genres: ['Action'], year: 2023, image: '/pictures/movies/i18.jpg' },
  { id: 33, title: 'Movie I19', genres: ['Drama'], year: 2023, image: '/pictures/movies/i19.jpg' },
  { id: 34, title: 'The Boys', genres: ['Action', 'Drama'], year: 2019, image: '/pictures/movies/i20.jpg', type: 'TV Show' },
  { id: 35, title: 'Movie I21', genres: ['Sci-Fi'], year: 2023, image: '/pictures/movies/i21.jpg' },
  { id: 36, title: 'Movie I22', genres: ['Thriller'], year: 2023, image: '/pictures/movies/i22.jpg' },
  { id: 37, title: 'Movie I23', genres: ['Action'], year: 2023, image: '/pictures/movies/i23.jpg' },
  // id: 38 (Movie I24) đã bị xóa vì đã có Sonic (id: 22) dùng i24.jpg
  { id: 39, title: 'Movie I25', genres: ['Action'], year: 2023, image: '/pictures/movies/i25.jpg' },
  { id: 40, title: 'Solo Leveling', genres: ['Action', 'Fantasy', 'Adventure'], year: 2024, image: '/pictures/movies/i26.jpg', type: 'TV Show' },
  { id: 41, title: 'Movie I27', genres: ['Action'], year: 2023, image: '/pictures/movies/i27.jpg' },
  { id: 42, title: 'Jujutsu Kaisen Movie 0', genres: ['Action', 'Supernatural', 'Fantasy'], year: 2021, image: '/pictures/movies/i28.jpg' },
  { id: 43, title: 'The Big Bang Theory', genres: ['Comedy'], year: 2007, image: '/pictures/movies/bigbang/logo.png', type: 'TV Show' },
  { id: 44, title: 'Stranger Things', genres: ['Sci-Fi', 'Horror', 'Drama'], year: 2016, image: '/pictures/movies/strangerthings/logo.jpg', type: 'TV Show' },
  { id: 45, title: 'Mai', genres: ['Drama'], year: 2024, image: '/pictures/movies/i29.jpg' },
  { id: 46, title: 'Movie I30', genres: ['Action'], year: 2023, image: '/pictures/movies/i30.jpg' },
  { id: 47, title: 'Movie I31', genres: ['Sci-Fi'], year: 2023, image: '/pictures/movies/i31.jpg' },
  { id: 48, title: 'Movie I32', genres: ['Action'], year: 2023, image: '/pictures/movies/i32.jpg' },
]

// Helper function để lấy movie theo image path
export const getMovieByImage = (imagePath) => {
  return allMoviesData.find(movie => movie.image === imagePath)
}

// Helper function để lấy movie theo id
export const getMovieById = (id) => {
  // Find the first movie with matching ID (in case of duplicates, return the first one)
  // Note: Duplicate IDs should be fixed in the data
  return allMoviesData.find(movie => movie.id === id)
}

// Movie details với thông tin đầy đủ (cast, description, duration, rating, background)
export const getMovieDetails = (id) => {
  // Map id 9 và id 11 để dùng thông tin từ folder spiderman và Loki
  const movie = getMovieById(id)
  if (!movie) return null

  // Map actors từ folder actors
  const getActorsForMovie = (movieId, movieTitle) => {
    const actorFolders = {
      9: {  // Spider-Man: No Way Home (popular-movie-1) - use spiderman folder
        folder: 'spiderman', 
        prefix: 'sp',
        names: ['Tom Holland', 'Zendaya', 'Benedict Cumberbatch', 'Jacob Batalon', 'Marisa Tomei', 'Jon Favreau'] 
      },
      18: { 
        folder: 'cruella', 
        prefix: 'c',
        names: ['Emma Stone', 'Emma Thompson', 'Joel Fry', 'Paul Walter Hauser', 'Emily Beecham', 'Mark Strong'] 
      },
      19: { 
        folder: 'jumanji', 
        prefix: 'cast',
        names: ['Dwayne Johnson', 'Kevin Hart', 'Jack Black', 'Karen Gillan', 'Nick Jonas', 'Awkwafina'] 
      },
      11: {  // Loki (popular-movie-3) - use Loki folder
        folder: 'Loki', 
        prefix: 'lo',
        names: ['Tom Hiddleston', 'Sophia Di Martino', 'Jonathan Majors', 'Ke Huy Quan', 'Owen Wilson', 'Eugene Cordero'] 
      },
      3: {  // Shang Chi (thay thế Interstellar) - use shangchi folder
        folder: 'shangchi', 
        prefix: 'sh0',
        names: ['Simu Liu', 'Awkwafina', 'Tony Leung', 'Michelle Yeoh', 'Fala Chen', 'Meng\'er Zhang'] 
      },
      21: { 
        folder: 'shangchi', 
        prefix: 'sh0',
        names: ['Simu Liu', 'Awkwafina', 'Tony Leung', 'Michelle Yeoh', 'Fala Chen', 'Meng\'er Zhang'] 
      },
      22: { 
        folder: 'sonic', 
        prefix: 's',
        names: ['Ben Schwartz', 'Jim Carrey', 'James Marsden', 'Tika Sumpter', 'Natasha Rothwell', 'Adam Pally'] 
      },
      34: {  // The Boys - use theboys folder
        folder: 'theboys', 
        prefix: 'images (',
        suffix: ')',
        names: ['Karl Urban', 'Jack Quaid', 'Antony Starr', 'Erin Moriarty', 'Dominique McElligott', 'Jessie T. Usher'] 
      },
      43: {  // The Big Bang Theory - use bigbang folder
        folder: 'bigbang', 
        prefix: 'images (',
        suffix: ')',
        names: ['Jim Parsons', 'Johnny Galecki', 'Kaley Cuoco', 'Simon Helberg', 'Kunal Nayyar', 'Melissa Rauch', 'Mayim Bialik'] 
      },
      44: {  // Stranger Things - use strangerthings folder
        folder: 'strangerthings', 
        prefix: 'images (',
        suffix: ')',
        names: ['Millie Bobby Brown', 'Finn Wolfhard', 'Gaten Matarazzo', 'Caleb McLaughlin', 'Noah Schnapp', 'Sadie Sink', 'David Harbour', 'Winona Ryder'] 
      },
    }

    const actorData = actorFolders[movieId]
    if (!actorData) return []

    const actorImages = []
    
    // Tạo danh sách actors với images
    actorData.names.forEach((name, index) => {
      const imageNum = index + 1
      let imagePath
      
      if (actorData.folder === 'shangchi') {
        // shangchi có format đặc biệt: sh01.jpg, sh02.jpg, etc.
        imagePath = `/pictures/actors/${actorData.folder}/${actorData.prefix}${imageNum.toString().padStart(1, '0')}.${imageNum === 3 ? 'png' : 'jpg'}`
      } else if (actorData.folder === 'theboys' || actorData.folder === 'bigbang' || actorData.folder === 'strangerthings') {
        // theboys, bigbang, strangerthings có format: images (1).jpg, images (2).jpg, etc.
        imagePath = `/pictures/actors/${actorData.folder}/${actorData.prefix}${imageNum}${actorData.suffix || ''}.jpg`
      } else {
        // Các folder khác: sp01.jpg, c1.jpg, cast1.jpg, lo1.jpg, s1.jpg
        if (actorData.folder === 'cruella' || actorData.folder === 'sonic' || actorData.folder === 'Loki') {
          imagePath = `/pictures/actors/${actorData.folder}/${actorData.prefix}${imageNum}.jpg`
        } else {
          imagePath = `/pictures/actors/${actorData.folder}/${actorData.prefix}${imageNum.toString().padStart(2, '0')}.jpg`
        }
      }
      
      actorImages.push({ name, image: imagePath })
    })

    return actorImages
  }

  // Thông tin mặc định cho các movies
  const defaultDetails = {
    description: `Experience the epic journey of ${movie.title}, a captivating story that will keep you on the edge of your seat.`,
    duration: '2h 15m',
    rating: 'PG-13',
    background: movie.image, // Sử dụng poster làm background mặc định
    cast: getActorsForMovie(movie.id, movie.title)
  }

  // Thông tin chi tiết cho một số movies cụ thể
  const movieDetails = {
    5: {
      description: 'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.',
      duration: '2h 46m',
      rating: 'PG-13',
      background: movie.image,
      cast: [
        { name: 'Timothée Chalamet', image: '/pictures/actors/default/actor1.jpg' },
        { name: 'Zendaya', image: '/pictures/actors/default/actor2.jpg' },
        { name: 'Rebecca Ferguson', image: '/pictures/actors/default/actor3.jpg' },
        { name: 'Javier Bardem', image: '/pictures/actors/default/actor4.jpg' },
        { name: 'Josh Brolin', image: '/pictures/actors/default/actor5.jpg' },
        { name: 'Austin Butler', image: '/pictures/actors/default/actor6.jpg' }
      ]
    },
    9: {  // Spider-Man: No Way Home - use spiderman folder
      ...defaultDetails, 
      cast: getActorsForMovie(9, 'Spider-Man: No Way Home'),
      background: '/pictures/movies/spiderman/sp0.jpg', // Background từ folder spiderman
      image: '/pictures/movies/popular-movie-1.jpg' // Logo từ popular-movie-1
    },
    18: { 
      ...defaultDetails, 
      cast: getActorsForMovie(18, 'Cruella'),
      image: '/pictures/movies/cruella/i17.jpg', // Logo từ i17
      background: '/pictures/movies/cruella/i17.jpg' // Background cũng từ i17
    },
    19: { 
      ...defaultDetails, 
      cast: getActorsForMovie(19, 'Jumanji'),
      image: '/pictures/movies/movie-1.jpg', // Logo từ movie-1
      background: '/pictures/movies/jumanji/play-background.jpg' // Background từ folder jumanji
    },
    3: {  // Shang Chi (thay thế Interstellar)
      ...defaultDetails, 
      cast: getActorsForMovie(3, 'Shang Chi'),
      image: '/pictures/movies/movie-3.jpg', // Logo từ movie-3
      background: '/pictures/movies/shangchi/sh0.jpg' // Background từ folder shangchi
    },
    11: {  // Loki - use Loki folder
      ...defaultDetails, 
      cast: getActorsForMovie(11, 'Loki'),
      background: '/pictures/movies/Loki/loki.jpg', // Background từ folder Loki
      image: '/pictures/movies/popular-movie-3.jpg', // Logo từ popular-movie-3
      episodes: '12/12', // Tổng số tập
      seasons: 2 // Số mùa
    },
    21: { 
      ...defaultDetails, 
      cast: getActorsForMovie(21, 'Shang Chi'),
      image: '/pictures/movies/movie-3.jpg', // Logo từ movie-3
      background: '/pictures/movies/shangchi/sh0.jpg' // Background từ folder shangchi
    },
    22: { 
      ...defaultDetails, 
      cast: getActorsForMovie(22, 'Sonic 3'),
      image: '/pictures/movies/i24.jpg', // Logo từ i24
      background: '/pictures/movies/i24.jpg' // Background cũng từ i24
    },
    34: {  // The Boys
      ...defaultDetails, 
      cast: getActorsForMovie(34, 'The Boys'),
      image: '/pictures/movies/i20.jpg', // Logo từ i20
      background: '/pictures/movies/theboys/backgroundboys.jpg', // Background từ folder theboys
      episodes: '32/32', // Tổng số tập
      seasons: 4 // Số mùa
    },
    40: {  // Solo Leveling
      ...defaultDetails, 
      cast: [], // Chưa có actors
      image: '/pictures/movies/i26.jpg', // Logo từ i26
      background: '/pictures/movies/i26.jpg', // Background từ i26
      episodes: '12/12', // Tổng số tập
      seasons: 1 // Số mùa
    },
    42: {  // Jujutsu Kaisen Movie 0
      ...defaultDetails, 
      cast: [], // Chưa có actors
      image: '/pictures/movies/i28.jpg', // Logo từ i28
      background: '/pictures/movies/i28.jpg' // Background từ i28
    },
    43: {  // The Big Bang Theory
      ...defaultDetails, 
      cast: getActorsForMovie(43, 'The Big Bang Theory'),
      image: '/pictures/movies/bigbang/logo.png', // Logo từ bigbang folder
      background: '/pictures/movies/bigbang/background.png', // Background từ bigbang folder
      episodes: '279/279', // Tổng số tập
      seasons: 12 // Số mùa
    },
    44: {  // Stranger Things
      ...defaultDetails, 
      cast: getActorsForMovie(44, 'Stranger Things'),
      image: '/pictures/movies/strangerthings/logo.jpg', // Logo từ strangerthings folder
      background: '/pictures/movies/strangerthings/backgroundthings.png', // Background từ strangerthings folder
      episodes: '42/42', // Tổng số tập
      seasons: 5 // Số mùa
    },
    45: {  // Mai (moved from TV Series to Movies)
      ...defaultDetails, 
      cast: [], // Chưa có actors
      image: '/pictures/movies/i29.jpg', // Logo từ i29
      background: '/pictures/movies/i29.jpg', // Background từ i29
      // Removed episodes and seasons - now a movie
    }
  }

  // Merge movie details với default hoặc custom details
  const details = movieDetails[movie.id] || defaultDetails
  
  return {
    ...movie,
    ...details,
    // Đảm bảo image và background được override đúng
    image: details.image || movie.image,
    background: details.background || movie.image
  }
}

