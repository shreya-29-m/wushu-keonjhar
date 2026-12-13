import { IMAGES } from './mediaUrls';

export const GALLERY_ALBUMS = [
  {
    id: 'championships',
    title: 'District Championships',
    counts: '3 Photos · 2 Videos',
    cover: IMAGES.championship,
    items: [
      { type: 'photo', title: 'Opening Ceremony March-Past', caption: '17th District Championship · Keonjhar', image: IMAGES.championship },
      { type: 'video', title: 'Changquan Gold Routine', caption: 'South Asian Championship · 02:18', duration: '02:18', image: IMAGES.videoTaolu },
      { type: 'photo', title: 'Taolu Arena Finals', caption: 'Keonjhar Indoor Stadium', image: IMAGES.dojoInterior },
      { type: 'video', title: '65kg Sanda Leitai Finals', caption: 'State Sanda Camp · 03:42', duration: '03:42', image: IMAGES.sanda },
      { type: 'photo', title: 'Medalists Podium Ceremony', caption: 'District Championship Awards', image: IMAGES.medalistFemale },
    ],
  },
  {
    id: 'camps',
    title: 'Training & Camps',
    counts: '2 Photos · 2 Videos',
    cover: IMAGES.camp,
    items: [
      { type: 'photo', title: 'Winter Taolu Conditioning', caption: '140+ athletes in Keonjhar', image: IMAGES.camp },
      { type: 'video', title: 'Winter Camp Recap', caption: 'Keonjhar Stadium · 01:55', duration: '01:55', image: IMAGES.camp },
      { type: 'photo', title: 'Barbil Sanda Sparring', caption: 'Protective gear conditioning', image: IMAGES.sanda },
      { type: 'video', title: 'Morning Stance Drills', caption: 'Kalinga Nagar · 01:30', duration: '01:30', image: IMAGES.dojoInterior },
    ],
  },
  {
    id: 'dojos',
    title: 'Dojos & Weapons',
    counts: '3 Photos · 1 Video',
    cover: IMAGES.weapons,
    items: [
      { type: 'photo', title: 'Traditional Wushu Weapons', caption: 'Staffs, broadswords & spears', image: IMAGES.weapons },
      { type: 'photo', title: 'Kalinga Nagar Central Dojo', caption: 'New IWUF shock-absorbing mats', image: IMAGES.dojoInterior },
      { type: 'photo', title: 'Barbil Sports Complex', caption: 'Sanda & conditioning hall', image: IMAGES.barbil },
      { type: 'video', title: 'Weapon Form Basics', caption: 'Beginner demo · 02:05', duration: '02:05', image: IMAGES.weapons },
    ],
  },
  {
    id: 'squad',
    title: 'State Squad & Podiums',
    counts: '2 Photos · 1 Video',
    cover: IMAGES.squad,
    items: [
      { type: 'photo', title: 'Keonjhar State Squad 2026', caption: '24 selected athletes', image: IMAGES.squad },
      { type: 'photo', title: 'National Medalist Showcase', caption: 'Senior Nationals podium', image: IMAGES.medalistMale },
      { type: 'video', title: 'State Squad Send-Off', caption: 'Keonjhar Town · 01:40', duration: '01:40', image: IMAGES.squad },
    ],
  },
];
