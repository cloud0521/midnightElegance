import openingMonogram from '../assets/opening/gold-monogram.webp';
import brandLogo from '../assets/closing/dreamz-invites.webp';

export const midnight = {
  scripture: {
    lines: ['“I have found', 'the one whom', 'my soul loves.”'],
    citation: 'SONG OF SOLOMON 3:4',
    readingMs: 3800,
  },
  photos: { cover: 'bright-days' },
  location: 'Batangas, Philippines',
  opening: {
    monogram: openingMonogram,
    photoId: 'hand-in-hand',
  },
  closing: 'The evening will pass, but we’ll carry the memory of being together for the rest of our lives. Thank you for sharing this moment with us.',
  brand: {
    logo: brandLogo,
    name: 'Dreamz Invites',
    website: 'dreamzinvites.asia',
    url: 'https://dreamzinvites.asia/',
    signature: 'Crafted with love by Dreamz Invites, creating timeless digital wedding experiences.',
  },
  attireGuidance: [
    ['Women', 'Floor-length gowns or elegant midi dresses.'],
    ['Men', 'A tuxedo or dark suit with a dress shirt and tie.'],
  ],
  palette: [
    ['Midnight navy', '#101D35'], ['Royal blue', '#1D3557'],
    ['Silver blue', '#A7B5CC'], ['Champagne', '#C9AB72'],
  ],
  galleryVideo: null, // Optional { src, poster, captions }
};

