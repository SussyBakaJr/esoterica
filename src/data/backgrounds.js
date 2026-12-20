
const backgrounds = [
  '/backgrounds/home_castle_bg.jpg',
  '/backgrounds/home_deer_bg.jpg',
  '/backgrounds/home_face_bg.jpg',
  '/backgrounds/home_girlfree_bg.jpg',
  '/backgrounds/home_kiss_bg.jpg',
  '/backgrounds/home_dance_bg.jpg',
]

// Random backgrounds for Home and About
export function getRandomBackground() {
  return backgrounds[
    Math.floor(Math.random() * backgrounds.length)
  ]
}

// Random background pools for individual collections
export const collectionBackgrounds = {
  reading: [
    '/backgrounds/home_manhwa_bg.jpg',
    '/backgrounds/home_manhwa2_bg.jpg',
    '/backgrounds/home_manhwa3_bg.jpg',
    '/backgrounds/home_manhwa4_bg.jpg',
    '/backgrounds/reading1_bg.jpg',
    '/backgrounds/reading2_bg.jpg',
  ],

  watching: [
    '/backgrounds/pokemon_bg.jpg',
    '/backgrounds/shinchan_bg.jpg',
    '/backgrounds/watching1_bg.jpg',
    '/backgrounds/watching2_bg.jpg',
    '/backgrounds/watching3_bg.jpg',
    '/backgrounds/watching4_bg.jpg',
    '/backgrounds/watching5_bg.jpg',
    '/backgrounds/watching6_bg.jpg',
  ],

  listening: [
    '/backgrounds/aespa_bg.jpg',
    '/backgrounds/bts_bg.jpg',
    '/backgrounds/dua_bg.jpg',
    '/backgrounds/gidle_bg.jpg',
    '/backgrounds/ive_bg.jpg',
    '/backgrounds/kara_bg.jpg',
    '/backgrounds/sabrina_bg.jpg',
    '/backgrounds/seventeen_bg.jpg',
    '/backgrounds/straykids_bg.jpg',
    '/backgrounds/sunidhi_bg.jpg',
    '/backgrounds/t-ara_bg.jpg',
    '/backgrounds/tws_bg.jpg',
  ],

  gaming: [
    '/backgrounds/roblox1_bg.jpg',
    '/backgrounds/roblox2_bg.jpg',
    '/backgrounds/genshin_bg.jpg',
    '/backgrounds/wuwa_bg.jpg',
    
  ],

  hobbies: [
    '/backgrounds/gardening_bg.jpg',
  ],

  miscellaneous: [],
}

// Pick a random image from a particular collection
export function getRandomCollectionBackground(category) {
  const images = collectionBackgrounds[category] || []

  if (images.length === 0) {
    return null
  }

  return images[
    Math.floor(Math.random() * images.length)
  ]
}
