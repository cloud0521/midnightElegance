import type { WeddingExperience } from '../types/wedding';

// Demo photographs used by the gallery.
import photo01 from '../assets/sample-wedding/underline/a1.webp';
import photo01Small from '../assets/sample-wedding/underline/a1-704.webp';
import photo02 from '../assets/sample-wedding/a2.webp';
import photo02Small from '../assets/sample-wedding/a2-704.webp';
import photo03 from '../assets/sample-wedding/a3.webp';
import photo03Small from '../assets/sample-wedding/a3-704.webp';
import photo04 from '../assets/sample-wedding/a4.webp';
import photo04Small from '../assets/sample-wedding/a4-704.webp';
import photo05 from '../assets/sample-wedding/a5.webp';
import photo05Small from '../assets/sample-wedding/a5-704.webp';
import photo06 from '../assets/sample-wedding/a6.webp';
import photo06Small from '../assets/sample-wedding/a6-704.webp';
import photo07 from '../assets/sample-wedding/a7.webp';
import photo07Small from '../assets/sample-wedding/a7-704.webp';
import photo08 from '../assets/sample-wedding/a8.webp';
import photo08Small from '../assets/sample-wedding/a8-704.webp';
import photo09 from '../assets/sample-wedding/a9.webp';
import photo09Small from '../assets/sample-wedding/a9-704.webp';
import photo10 from '../assets/sample-wedding/a10.webp';
import photo10Small from '../assets/sample-wedding/a10-704.webp';
import photo11 from '../assets/sample-wedding/a11.webp';
import photo11Small from '../assets/sample-wedding/a11-704.webp';
import heroNoBorder from '../assets/sample-wedding/bordered.webp';

const sampleThumbnails = import.meta.glob<string>('../assets/gallery/thumb-*.webp', {
  eager: true, query: '?url', import: 'default',
});

const galleryPhoto = (id: string, src: string, small: string, caption: string, alt: string, width = 1264) => ({
  id, src, srcSet: `${small} 704w, ${src} ${width}w`, caption, alt, aspectMode: 'landscape' as const,
  thumbnailSrc: sampleThumbnails[`../assets/gallery/thumb-${id}.webp`],
});

export const sampleWedding: WeddingExperience = {
  // ============================================================
  // COUPLE IDENTITY
  // Names, initials, accessible monogram text, and the backend slug.
  // Keep the slug aligned with VITE_WEDDING_SLUG and Supabase.
  // ============================================================
  identity: {
    slug: 'midnight-elegance',
    coupleNames: 'Eve & Ray',
    shortNames: 'E & R',
    weddingDate: '2027-12-18T15:30:00+08:00',
  },

  // ============================================================
  // BRANDING
  // Studio credit shown at the end of the invitation.
  // ============================================================
  branding: {
    signature: 'Crafted with love by DreamZ, creating timeless digital wedding experiences.',
  },

  // ============================================================
  // OPENING EXPERIENCE
  // Invitation wording and optional background music.
  // ============================================================
  opening: {
    musicSrc: `${import.meta.env.BASE_URL}bg-music.mp3?v=20260815`,
    familyLine: 'Together with their families',
    revealLine: 'December 18, 2027',
  },

  // ============================================================
  // ASSETS
  // Assets consumed by the active invitation template.
  // ============================================================
  assets: {
    heroNoBorder, // Main cover portrait.
  },

  // ============================================================
  // EDITABLE INVITATION COPY
  // All narrative copy displayed by the template lives here.
  // Remove the optional story or promise object to hide that section safely.
  // ============================================================
  copy: {
    coverKicker: 'Together with their families',
    story: {
      chapters: [
        {
          id: 'how-we-met',
          title: 'How We Met',
          description: 'Eve and Ray first met over coffee in Makati, where a quick introduction stretched into hours of conversation.',
          photoId: 'our-story',
          photoAlt: 'Eve and Ray walking hand in hand',
        },
        {
          id: 'our-journey',
          title: 'Our Journey',
          description: 'Through Sunday drives, family dinners, and every ordinary day in between, they found a love that felt steady, joyful, and unmistakably like home.',
          photoId: 'looking-ahead',
          photoPosition: '62% center',
          photoAlt: 'Eve and Ray walking together beneath a tree',
        },
        {
          id: 'forever',
          title: 'Forever With You',
          description: '“In you, I found both my greatest adventure and my safest place.”',
          photoId: 'almost-forever',
          photoAlt: 'Eve and Ray smiling at each other on a bench',
        },
      ],
    },
    promise: {
      text: 'With grateful hearts, we invite you to witness the day we begin our forever.',
    },
    attireNote: 'Please avoid wearing white',
    guestGuide: {
      eyebrow: 'Guest guide',
      title: 'A few thoughtful notes',
      intro: 'Helpful information for the wedding day.',
    },
    closingLine: 'And so our forever begins.',
  },

  // ============================================================
  // CEREMONY, RECEPTION, AND ATTIRE
  // Date, time, venue, address, map action, and dress guidance.
  // Leave mapUrl blank until a verified location link is available.
  // ============================================================
  schedule: {
    ceremony: {
      dateTime: '2027-12-18T15:30:00+08:00',
      timeLabel: '3:30 PM',
      venue: 'Chapel on the Hill',
      address: 'Don Bosco Batulao, Batulao Road, Nasugbu, Batangas',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chapel+on+the+Hill+Don+Bosco+Batulao',
    },
    reception: {
      dateTime: '2027-12-18T17:30:00+08:00',
      timeLabel: '5:30 PM',
      venue: 'Splendido Taal Country Club',
      address: 'Tagaytay–Nasugbu Highway, Laurel, Batangas',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Splendido+Taal+Country+Club',
    },
    dressCode: {
      name: 'Black Tie Optional',
      description: 'We invite you to dress in timeless evening elegance.',
    },
  },

  // ============================================================
  // GALLERY
  // Replace the imported photos above. Captions are optional and may be removed.
  // ============================================================
  gallery: [
    galleryPhoto('our-story', photo01, photo01Small, 'Where We Began', 'Eve and Ray portrait'),
    galleryPhoto('together', photo02, photo02Small, 'Our Kind of Quiet', 'Eve and Ray together'),
    galleryPhoto('favorite-moment', photo03, photo03Small, 'A Favorite Afternoon', 'Eve and Ray sharing a favorite moment'),
    galleryPhoto('hand-in-hand', photo04, photo04Small, 'Side by Side', 'Eve and Ray sitting together and laughing'),
    galleryPhoto('every-season', photo05, photo05Small, 'Through Every Season', 'Eve and Ray beside the water'),
    galleryPhoto('close-together', photo06, photo06Small, 'Home Is You', 'Eve and Ray beneath the trees'),
    galleryPhoto('joy', photo07, photo07Small, 'The Easiest Yes', 'Eve and Ray laughing together'),
    galleryPhoto('looking-ahead', photo08, photo08Small, 'Looking to Forever', 'Eve and Ray looking toward the horizon'),
    galleryPhoto('laughter', photo09, photo09Small, 'Always More Laughter', 'Eve and Ray sharing a light moment', 1408),
    galleryPhoto('bright-days', photo10, photo10Small, 'Golden Days', 'Eve and Ray smiling together'),
    galleryPhoto('almost-forever', photo11, photo11Small, 'Almost Forever', 'Eve and Ray embracing'),
  ],

  // ============================================================
  // ENTOURAGE
  // Optional wedding-party data. Remove the array or leave it empty when unused.
  // ============================================================
  entourage: [
    { id: 'bride-father', name: 'Eduardo M. Santos', role: 'Parents of the Bride' },
    { id: 'bride-mother', name: 'Lorna P. Santos', role: 'Parents of the Bride' },
    { id: 'groom-father', name: 'Ricardo D. Reyes', role: 'Parents of the Groom' },
    { id: 'groom-mother', name: 'Marianne S. Reyes', role: 'Parents of the Groom' },
    { id: 'principal-01a', name: 'Antonio B. Dela Cruz', role: 'Principal Sponsors' },
    { id: 'principal-01b', name: 'Victoria B. Dela Cruz', role: 'Principal Sponsors' },
    { id: 'principal-02a', name: 'Benjamin C. Valdez', role: 'Principal Sponsors' },
    { id: 'principal-02b', name: 'Catherine C. Valdez', role: 'Principal Sponsors' },
    { id: 'principal-03a', name: 'Daniel R. Mercado', role: 'Principal Sponsors' },
    { id: 'principal-03b', name: 'Josephine R. Mercado', role: 'Principal Sponsors' },
    { id: 'principal-04a', name: 'Francis L. Aquino', role: 'Principal Sponsors' },
    { id: 'principal-04b', name: 'Melissa L. Aquino', role: 'Principal Sponsors' },
    { id: 'principal-05a', name: 'Raymond P. Garcia', role: 'Principal Sponsors' },
    { id: 'principal-05b', name: 'Andrea P. Garcia', role: 'Principal Sponsors' },
    { id: 'principal-06a', name: 'Christopher T. Lim', role: 'Principal Sponsors' },
    { id: 'principal-06b', name: 'Joanna T. Lim', role: 'Principal Sponsors' },
    { id: 'secondary-01a', name: 'Paolo S. Bautista', role: 'Secondary Sponsors' },
    { id: 'secondary-01b', name: 'Trisha S. Bautista', role: 'Secondary Sponsors' },
    { id: 'secondary-02a', name: 'Julius M. Herrera', role: 'Secondary Sponsors' },
    { id: 'secondary-02b', name: 'Nicole M. Herrera', role: 'Secondary Sponsors' },
    { id: 'secondary-03a', name: 'Adrian P. Manalo', role: 'Secondary Sponsors' },
    { id: 'secondary-03b', name: 'Bernadette P. Manalo', role: 'Secondary Sponsors' },
    { id: 'secondary-04a', name: 'Eugene K. Tan', role: 'Secondary Sponsors' },
    { id: 'secondary-04b', name: 'Celina K. Tan', role: 'Secondary Sponsors' },
    { id: 'secondary-05a', name: 'Mark D. Villanueva', role: 'Secondary Sponsors' },
    { id: 'secondary-05b', name: 'Kayla D. Villanueva', role: 'Secondary Sponsors' },
    { id: 'secondary-06a', name: 'Carlo N. Ramos', role: 'Secondary Sponsors' },
    { id: 'secondary-06b', name: 'Bea N. Ramos', role: 'Secondary Sponsors' },
    { id: 'maid-of-honor', name: 'Sofia Reyes', role: 'Maid of Honor' },
    { id: 'best-man', name: 'Miguel Santos', role: 'Best Man' },
    { id: 'bridesmaid-01', name: 'Sophia Anne Dela Cruz', role: 'Bridesmaids' },
    { id: 'bridesmaid-02', name: 'Nicole Frances Valdez', role: 'Bridesmaids' },
    { id: 'bridesmaid-03', name: 'Hannah Louise Mercado', role: 'Bridesmaids' },
    { id: 'bridesmaid-04', name: 'Patricia Mae Aquino', role: 'Bridesmaids' },
    { id: 'bridesmaid-05', name: 'Chloe Isabel Lim', role: 'Bridesmaids' },
    { id: 'groomsman-01', name: 'Miguel Antonio Bautista', role: 'Groomsmen' },
    { id: 'groomsman-02', name: 'Justin Patrick Herrera', role: 'Groomsmen' },
    { id: 'groomsman-03', name: 'John Paul Manalo', role: 'Groomsmen' },
    { id: 'groomsman-04', name: 'Matthew Kyle Tan', role: 'Groomsmen' },
    { id: 'groomsman-05', name: 'Sean Nathan Ramos', role: 'Groomsmen' },
    { id: 'flower-girl', name: 'Amelia Rose Santos', role: 'Flower Girl' },
    { id: 'ring-bearer', name: 'Lucas Miguel Reyes', role: 'Ring Bearer' },
  ],

  // ============================================================
  // GIFTS
  // Optional gift guidance. Remove the array or leave it empty to hide the section.
  // ============================================================
  gifts: [{
    id: 'gift-note',
    title: 'With Love and Gratitude',
    description: 'Your presence and prayers are the greatest gifts we could receive.',
    details: 'Should you wish to honor us with a gift, your thoughtful gesture would be warmly appreciated. For those who prefer to give in another way, a monetary gift toward the life we are building together would be cherished with heartfelt gratitude.',
  }],

  // ============================================================
  // RSVP
  // Guest-facing wording, policy flags, form options, and confirmations.
  // Backend validation and seat permissions must still be enforced in Supabase.
  // ============================================================
  rsvp: {
    deadline: '2027-11-18T23:59:59+08:00',
    allowPlusOne: false,
    allowChildren: false,
    defaultReservedSeats: 1,
    allowGuestMessage: true,
    intro: 'Kindly respond on or before November 18, 2027. We would be honored to celebrate with you.',
    policyTitle: 'A note about your invitation',
    policyText: 'We have lovingly reserved one seat in your name. As much as we adore your little ones, our celebration will be an adults-only occasion.',
    nameLabel: 'Your full name',
    namePlaceholder: 'How should we welcome you?',
    attendanceLabel: 'Will you join us?',
    seatsLabel: 'Reserved seats',
    messageLabel: 'A message for Eve ♡ Ray',
    messagePlaceholder: 'Leave a note for the happy couple.',
    submitLabel: 'Send my response',
    questions: [
      { id: 'attendance', label: 'Attendance', type: 'select', required: true, options: [{ label: 'Joyfully accept', value: 'yes' }, { label: 'Regretfully decline', value: 'no' }] },
      { id: 'guest-count', label: 'Reserved seats', type: 'select', required: true, options: [{ label: 'One reserved seat', value: '1' }] },
      { id: 'message', label: 'Message', type: 'textarea' },
    ],
    confirmation: {
      accepted: 'Your response has been received. We cannot wait to celebrate with you in December.',
      declined: 'Thank you for letting us know. We will hold you close in our hearts on the wedding day.',
    },
  },

  // ============================================================
  // GUEST GUIDE / FAQ
  // Optional practical information. Remove the array or leave it empty when unused.
  // ============================================================
  faqs: [
    { id: 'arrival', question: 'When should I arrive?', answer: 'Please arrive by 3:00 PM so everyone is comfortably seated before the ceremony begins at 3:30 PM.' },
    { id: 'plus-one', question: 'May I bring a plus-one?', answer: 'Because our celebration is intimate, we can only accommodate the guest named on this invitation.' },
    { id: 'children', question: 'May we bring children?', answer: 'We love your little ones, but our ceremony and reception will be an adults-only celebration.' },
    { id: 'parking', question: 'Is parking available?', answer: 'Complimentary parking is available at both venues. Ushers will be ready to guide you when you arrive.' },
    { id: 'photos', question: 'May we take photos?', answer: 'We invite you to be fully present during our unplugged ceremony. At the reception, please take and share as many memories as you like.' },
  ],
};


