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

const weddingDays = ['Wedding events', 'Haldi, Mehndi & wedding coverage'];
const schedule = '40% to block the dates, 40% one month before, and 20% on delivery. Team travel and stay to be arranged by the client.';
const catalog = {
  wedding: {
    title: 'Wedding collection',
    items: [
      ['Classic', 90000, [weddingDays, ['Photography & video', 'Traditional and candid photography + video'], ['Wedding album', '12 × 36 in album, 30 sheets, up to 150 photos'], ['Highlight & reel', '3–5 min cinematic highlight and 30–60 sec reel'], ['Framed posters', 'Three framed, laminated 12 × 18 in posters'], ['Online gallery', 'Shareable online gallery for the selected photos']]],
      ['Signature', 125000, [weddingDays, ['Photography, video & drone', 'Traditional and candid photography, video and drone'], ['Wedding album', '12 × 36 in album, 35 sheets, up to 200 photos'], ['Parents album', 'Mini / parents album'], ['4K highlight & reel', '3–5 min 4K cinematic highlight and reel'], ['Posters & calendar', 'Three framed, laminated 12 × 18 in posters and a table calendar'], ['Gallery & previews', 'Face-recognition gallery and 10–15 same-day sneak peeks']]],
      ['Royal', 185000, [['Signature coverage', 'Includes Signature coverage with the Royal upgrades below'], ['Photography & video team', 'Two candid photographers and two videographers'], ['Wedding film & reel', '8–10 min cinematic film and reel'], ['Couple & parents albums', 'Couple and parents albums with premium box'], ['Pre-wedding shoot', 'One-location pre-wedding shoot'], ['Optional live coverage', 'Optional live streaming or same-day edit']]]
    ]
  },
  estimates: {
    title: 'Photography estimates',
    items: [
      ['Basic', 55000, [weddingDays, ['Photography & full-HD video', 'Traditional stills, video and full-HD footage'], ['Wedding album', '12 × 36 in album, 25 sheets, up to 120 photos']]],
      ['Standard', 75000, [weddingDays, ['Photography & video', 'Stills, video and candid photography at the wedding'], ['Wedding album', '12 × 36 in album, 30 sheets, up to 150 photos'], ['Highlight & full-HD video', '3–5 min cinematic highlight and full-HD footage'], ['Framed posters', 'Three framed, laminated 12 × 18 in posters']]],
      ['Premium', 90000, [weddingDays, ['Photography, video & drone', 'Stills, video, candid photography and drone'], ['Wedding album', '12 × 36 in album, 35 sheets, up to 200 photos'], ['Highlight & full-HD video', '3–5 min cinematic highlight and full-HD footage'], ['Framed posters', 'Three framed, laminated 12 × 18 in posters'], ['Calendar, USB & gallery', 'Table calendar, 32 GB pen drive and face-recognition gallery']]],
      ['Pre-wedding', 35000, [['Pre-wedding coverage', 'Pre-wedding photography. Starting rate, subject to the agreed scope.']]]
    ]
  },
  destination: {
    title: 'Destination wedding',
    items: [
      ['Destination wedding · two days', 320000, [['Welcome & Mehndi coverage', 'Welcome & Mehndi: one candid photographer, one cinematographer, one drone operator and assistants'], ['Wedding ceremony coverage', 'Wedding: two candid photographers, one cinematographer, one drone operator and assistants'], ['Raw & edited photographs', 'Full-resolution raw photos and 450+ edited photos'], ['Wedding film, teaser & drone footage', '15-minute cinematic film, 3-minute destination teaser and venue drone films'], ['Reels, album & guest gallery', 'Three Instagram reels, one 35-sheet album and a QR-code guest gallery']], schedule],
      ['Same-day edit', 40000, [['Reception film', 'A short film to show at the reception']]],
      ['Post-wedding shoot', 45000, [['Post-wedding portraits', 'A shoot at the venue the morning after the wedding']]]
    ]
  }
};

const packages = Object.values(catalog).flatMap(section => section.items).map(([name, rate, details, terms], index) => ({
  key: String(index), name, rate, details, terms
}));

const rateFor = name => packages.find(item => item.name === name).rate;
const documentTemplate = [
  ['Wedding photography & film package', 'Base package fee for the selected coverage and deliverables below.', rateFor('Classic')],
  ['Welcome event coverage', 'Photography of guest arrivals, greetings, group portraits and key moments at the welcome event.'],
  ['Haldi coverage', 'Coverage of the Haldi rituals, family participation, candid moments and portraits.'],
  ['Mehndi coverage', 'Coverage of the Mehndi ceremony, including henna details, portraits, family and candid moments.'],
  ['Wedding ceremony coverage', 'Coverage of the wedding rituals, couple portraits, family groups and key ceremony moments.'],
  ['Reception coverage', 'Coverage of the couple’s entrance, speeches, performances, dancing and guest portraits during the reception.'],
  ['Traditional photography', 'Posed couple and family portraits, group photos and formal coverage of the main rituals.'],
  ['Candid photography', 'Unposed photographs of the couple, family and guests throughout the selected events.'],
  ['Videography', 'Full-HD event footage covering the key moments of the selected functions.'],
  ['Drone coverage', 'Aerial footage of the venue and celebrations, subject to venue permissions and flying conditions.'],
  ['Full-resolution raw photographs', 'Digital delivery of the unedited, full-resolution photographs from the covered events.'],
  ['Edited photographs', 'A curated selection of edited, high-resolution photographs from the covered events.'],
  ['Cinematic wedding film', 'An edited film that tells the story of the covered events using key moments, ceremony audio and music.'],
  ['Cinematic highlight / teaser', 'A short edit of the key moments, typically 3–5 minutes.'],
  ['Instagram reel', 'One vertical 30–60 second edit for Instagram.'],
  ['Wedding album', 'One 12 × 36 in wedding album with 30 sheets and up to 150 selected photos.'],
  ['Parents album', 'One companion album with selected photographs for the parents.'],
  ['Framed posters', 'Each 12 × 18 in photograph is printed, laminated and framed.', 0, 3],
  ['Table calendar', 'One printed tabletop calendar featuring selected wedding photographs.'],
  ['USB drive', 'One 32 GB USB drive for the agreed digital files.'],
  ['Online gallery', 'A shareable gallery for the selected photographs. QR-code access and face recognition can be included.'],
  ['Same-day photo sneak peek', 'A same-day preview of 10–15 edited photographs.'],
  ['Live streaming', 'Live coverage of the selected event for remote guests, subject to a suitable venue connection.'],
  ['Pre-wedding shoot', 'Couple portraits at one agreed location before the wedding. The rate is a starting price.', rateFor('Pre-wedding')],
  ['Same-day edit', 'A short film edited on the wedding day for screening at the reception.', rateFor('Same-day edit')],
  ['Post-wedding shoot', 'A couple portrait session at the venue the morning after the wedding.', rateFor('Post-wedding shoot')],
  ['Travel & accommodation', 'Travel and stay for the photography team, as agreed with the client.']
].map(([name, details, rate = 0, quantity = 1]) => ({ name, rate, details, quantity }));

const quoteCovers = [
  { id: 'wedding', label: 'Wedding portrait', file: 'd5aedc82b98ad3d2.jpg', position: '24%', alt: 'A couple in wedding attire sharing a quiet moment' },
  { id: 'pre-wedding', label: 'Pre-wedding portrait', file: '88d291c0bc639451.jpg', position: '76%', alt: 'A couple posing in a shaded stone courtyard' },
  { id: 'destination', label: 'Destination wedding', file: 'd0d550f8c194cb7f.jpg', position: '75%', alt: 'A couple beneath the arches of an ornate terracotta venue' }
];
