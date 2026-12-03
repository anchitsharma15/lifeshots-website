const studio = {
  name: 'Lifeshots Photography',
  address: 'Showroom 94, Amayra Emporio, Kharar–Kurali Road, Sahibzada Ajit Singh Nagar, Punjab 140301',
  phone: '+91 94655 73973',
  email: 'lifeshots4u@gmail.com',
  website: 'lifeshots.in',
  instagram: '@lifeshots4u',
  branch: '68/3, Sathana Khas, Fatehpur, Kangra, Himachal Pradesh 176025',
  branchPhone: '+91 99140 67744'
};

const weddingDays = 'Haldi, Mehndi & wedding coverage';
const schedule = '40% to block the dates, 40% one month before, and 20% on delivery. Team travel and stay to be arranged by the client.';
const catalog = {
  wedding: {
    title: 'Wedding collection',
    items: [
      ['Classic', 90000, [weddingDays, 'Traditional and candid photography + video', '12 × 36 in album, 30 sheets, up to 150 photos', '3–5 min cinematic highlight and 30–60 sec reel', 'Three framed, laminated 12 × 18 in posters', 'Online gallery']],
      ['Signature', 125000, [weddingDays, 'Traditional and candid photography, video and drone', '12 × 36 in album, 35 sheets, up to 200 photos', 'Mini / parents album', '3–5 min 4K cinematic highlight and reel', 'Three framed, laminated 12 × 18 in posters and a table calendar', 'Face-recognition gallery and 10–15 same-day sneak peeks']],
      ['Royal', 185000, ['Signature coverage with upgrades', 'Two candid photographers and two videographers', '8–10 min cinematic film and reel', 'Couple and parents albums with premium box', 'One-location pre-wedding shoot', 'Optional live streaming or same-day edit']]
    ]
  },
  estimates: {
    title: 'Photography estimates',
    items: [
      ['Basic', 55000, [weddingDays, 'Traditional stills, video and full-HD footage', '12 × 36 in album, 25 sheets, up to 120 photos']],
      ['Standard', 75000, [weddingDays, 'Stills, video and candid photography at the wedding', '12 × 36 in album, 30 sheets, up to 150 photos', '3–5 min cinematic highlight and full-HD footage', 'Three framed, laminated 12 × 18 in posters']],
      ['Premium', 90000, [weddingDays, 'Stills, video, candid photography and drone', '12 × 36 in album, 35 sheets, up to 200 photos', '3–5 min cinematic highlight and full-HD footage', 'Three framed, laminated 12 × 18 in posters', 'Table calendar, 32 GB pen drive and face-recognition gallery']],
      ['Pre-wedding', 35000, ['Pre-wedding photography. Starting rate, subject to the agreed scope.']]
    ]
  },
  destination: {
    title: 'Destination wedding',
    items: [
      ['Destination wedding · two days', 320000, ['Welcome & Mehndi: one candid photographer, one cinematographer, one drone operator and assistants', 'Wedding: two candid photographers, one cinematographer, one drone operator and assistants', 'Full-resolution raw photos and 450+ edited photos', '15-minute cinematic film, 3-minute destination teaser and venue drone films', 'Three Instagram reels, one 35-sheet album and a QR-code guest gallery'], schedule],
      ['Same-day edit', 40000, ['A short film to show at the reception']],
      ['Post-wedding shoot', 45000, ['A shoot at the venue the morning after the wedding']]
    ]
  }
};

const packages = Object.values(catalog).flatMap(section => section.items).map(([name, rate, details, terms], index) => ({
  key: String(index), name, rate, details, terms
}));

const rateFor = name => packages.find(item => item.name === name).rate;
const documentTemplate = [
  ['Wedding photography & film package', rateFor('Classic'), 'Base package fee. Coverage and deliverables are listed below.'],
  ['Welcome event coverage'],
  ['Haldi coverage'],
  ['Mehndi coverage'],
  ['Wedding ceremony coverage'],
  ['Reception coverage'],
  ['Traditional photography'],
  ['Candid photography'],
  ['Videography', 0, 'Full-HD event footage'],
  ['Drone coverage', 0, 'Aerial filming of the venue and celebrations'],
  ['Full-resolution raw photographs'],
  ['Edited photographs'],
  ['Cinematic wedding film'],
  ['Cinematic highlight / teaser'],
  ['Instagram reel'],
  ['Wedding album', 0, '12 × 36 in album, 30 sheets'],
  ['Parents album'],
  ['Framed posters', 0, '12 × 18 in, framed and laminated', 3],
  ['Table calendar'],
  ['USB drive', 0, '32 GB'],
  ['Online gallery', 0, 'QR-code access and face recognition can be included'],
  ['Same-day photo sneak peek', 0, '10–15 edited previews'],
  ['Live streaming'],
  ['Pre-wedding shoot', rateFor('Pre-wedding')],
  ['Same-day edit', rateFor('Same-day edit')],
  ['Post-wedding shoot', rateFor('Post-wedding shoot')],
  ['Travel & accommodation']
].map(([name, rate = 0, details = '', quantity = 1]) => ({ name, rate, details, quantity }));

const quoteCovers = [
  { id: 'wedding', label: 'Wedding portrait', file: 'd5aedc82b98ad3d2.jpg', position: '24%', alt: 'A couple in wedding attire sharing a quiet moment' },
  { id: 'pre-wedding', label: 'Pre-wedding portrait', file: '88d291c0bc639451.jpg', position: '76%', alt: 'A couple posing in a shaded stone courtyard' },
  { id: 'destination', label: 'Destination wedding', file: 'd0d550f8c194cb7f.jpg', position: '75%', alt: 'A couple beneath the arches of an ornate terracotta venue' }
];
