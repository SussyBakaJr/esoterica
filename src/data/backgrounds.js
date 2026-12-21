
const homeBackgrounds = [
  '/backgrounds/home_castle_bg.jpg',
  '/backgrounds/home_deer_bg.jpg',
  '/backgrounds/home_face_bg.jpg',
  '/backgrounds/home_girlfree_bg.jpg',
  '/backgrounds/home_kiss_bg.jpg',
  '/backgrounds/home_dance_bg.jpg',
]

const aboutBackgrounds = [
  '/backgrounds/about1_bg.jpg',
  '/backgrounds/about2_bg.jpg',
  '/backgrounds/about3_bg.jpg',
]

export function getRandomHomeBackground() {
  return homeBackgrounds[
    Math.floor(Math.random() * homeBackgrounds.length)
  ]
}

export function getRandomAboutBackground() {
  return aboutBackgrounds[
    Math.floor(Math.random() * aboutBackgrounds.length)
  ]
}

// Main section backgrounds
export const sectionBackgrounds = {
  discoveries: [
    '/backgrounds/discovery1_bg.jpg',
    '/backgrounds/discovery2_bg.jpg',
    '/backgrounds/discovery3_bg.jpg',
  ],

  knowledge: [
    '/backgrounds/knowledge1_bg.jpg',
    '/backgrounds/knowledge2_bg.jpg',
    '/backgrounds/science1_bg.jpg',
    '/backgrounds/science2_bg.jpg',
    '/backgrounds/tech1_bg.jpg',
    '/backgrounds/tech2_bg.jpg',
    '/backgrounds/biology1_bg.jpg',
    '/backgrounds/biology2_bg.jpg',
    '/backgrounds/biology3_bg.jpg',
  ],
}

// Random background for a main section
export function getRandomSectionBackground(section) {
  const images = sectionBackgrounds[section] || []

  if (images.length === 0) return null

  return images[
    Math.floor(Math.random() * images.length)
  ]
}

// Individual Collections category backgrounds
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

  miscellaneous: [
    '/backgrounds/mis1_bg.jpg',
    '/backgrounds/mis2_bg.jpg',
  ],
}

// Random background for an individual Collections category
export function getRandomCollectionBackground(category) {
  const images = collectionBackgrounds[category] || []

  if (images.length === 0) return null

  return images[
    Math.floor(Math.random() * images.length)
  ]
}
