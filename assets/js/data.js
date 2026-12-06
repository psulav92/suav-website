/*
  SUAV DIGITAL: all editable content lives in this file.
  Placeholders in [SQUARE_BRACKETS] are shown on the site until real content is supplied.
*/
window.SUAV = {
  config: {
    // Supplied profile, shortened from the shared link (tracking parameters removed).
    instagram: "https://www.instagram.com/suavdigital/",
    location: "Pokhara, Nepal",
    // Footer contact number. Clicking it opens a WhatsApp chat with this number.
    whatsapp: "+977 986-9376228",
    projectsPerPage: 9,
    // Videos orbiting the 3D SUAV on the landing page. Set to true to bring them back.
    heroVideos: true,
    // Landing hero style. "follow": two headline lines whose letters turn towards the cursor (no videos).
    // "orbit": the SUAV wordmark with four videos orbiting it. Switch back any time by changing this one word.
    heroMode: "follow",
    heroLine1: "SUAV",
    heroLine2: "DIGITAL"
  },

  // Client logos shown in the scrolling strip on the landing page (backgrounds removed).
  // Ted X and Bella Chyabba are left out until their logos are supplied: add a line with name and logo.
  clients: [
    { name: "Honda",                       logo: "assets/img/clients/honda.png" },
    { name: "Triumph",                     logo: "assets/img/clients/triumph.png" },
    { name: "Bajaj",                       logo: "assets/img/clients/bajaj.png" },
    { name: "Xtreme Energy Drink",         logo: "assets/img/clients/xtreme.png" },
    { name: "Rupakot Resort",              logo: "assets/img/clients/rupakot.png" },
    { name: "Pokhara Paper Product",       logo: "assets/img/clients/ppp.png" },
    { name: "Suikhet River Valley Resort", logo: "assets/img/clients/srvr.png" },
    { name: "Avya Club",                   logo: "assets/img/clients/avya.png" }
  ],

  // Four service groups, taken from the supplied services graphic.
  // "blurb" lines are draft wording for approval. The lists are as supplied.
  services: [
    { id: "service-social", title: "Social Media Strategy",
      blurb: "We plan what your business posts, manage your accounts and build your audience.",
      items: ["Content planning", "Social media strategy", "Account management", "Audience engagement", "Creator outreach"] },
    { id: "service-content", title: "Content Production",
      blurb: "Photography and video, shot on location and edited for your channels.",
      items: ["Professional photography", "Video and reel production", "Product shoots", "On-location shoots", "Video editing"] },
    { id: "service-marketing", title: "Digital Marketing",
      blurb: "Paid campaigns aimed at the right people, managed and tracked so you can see what works.",
      items: ["Paid ad campaigns", "Campaign management", "Audience targeting", "Lead generation", "Performance tracking"] },
    { id: "service-branding", title: "Branding & Design",
      blurb: "A consistent look across your logo, social posts and marketing materials.",
      items: ["Brand identity design", "Social media creatives", "Marketing collaterals", "Brand guidelines", "Social media rebrands"] }
  ],

  // Names and titles exactly as supplied.
  // "pos" sets which part of the photo stays in frame when it is cropped.
  team: [
    { name: "Arnav Poudel", title: "Founder",          photo: "assets/img/team/arnav.jpg",  pos: "50% 22%" },
    { name: "Aditi Thapa",  title: "Lead Presenter",   photo: "assets/img/team/aditi.jpg",  pos: "50% 30%" },
    { name: "Prince Rawal", title: "Editor / Videographer",     photo: "assets/img/team/prince.jpg", pos: "50% 35%" },
    { name: "Sulav Poudel", title: "Creative Head",    photo: "assets/img/team/sulav.jpg",  pos: "50% 28%" }
  ],

  /*
    Portfolio videos. Order here is the order on the site.
    src    : video file
    t      : second of the video used as the still preview (a real frame, no poster artwork)
    ratio  : tile shape (width / height). Optional, default 2 / 3
    category: optional. Add it to any project and a filter bar appears automatically.
    Audio: keep the sound track in the file. Previews use it when the browser allows, full screen always can.
  */
  projects: [
    { src: "assets/video/triumph-showroom.mp4", t: 16 },
    { src: "assets/video/honda-dashain-offer.mp4", t: 3 },
    { src: "assets/video/bajaj-avenger.mp4", t: 16 },
    { src: "assets/video/triumph-riding-jacket.mp4", t: 6 },
    { src: "assets/video/suikhet-team-question.mp4", t: 17 },
    { src: "assets/video/bajaj-chetak.mp4", t: 16 },
    { src: "assets/video/triumph-riding-jacket-offer.mp4", t: 22 },
    { src: "assets/video/suav-digital.mp4", t: 14 },
    { src: "assets/video/suikhet-day-two.mp4", t: 26 },
    { src: "assets/video/chetak-final.mp4", t: 15 },
    { src: "assets/video/triumph-episode-4.mp4", t: 17 },
    { src: "assets/video/bike-sound.mp4", t: 12 },
    { src: "assets/video/video-correct.mp4", t: 32 },
    { src: "assets/video/video-ios-clip.mp4", t: 11 }
  ],

  // Three videos in the About page grid. They all play together (silent) and open full screen with sound on click.
  bento: [
    { src: "assets/video/triumph-riding-jacket.mp4",       t: 6,  pos: "50% 38%" },
    { src: "assets/video/honda-dashain-offer.mp4",         t: 3,  pos: "50% 40%" },
    { src: "assets/video/suikhet-team-question.mp4",       t: 17, pos: "50% 62%" }
  ],

  // Videos orbiting the 3D SUAV wordmark on the landing page. ring: which orbit, a: starting angle in degrees.
  hero: [
    { src: "assets/video/honda-dashain-offer.mp4",   t: 3,  ring: 0, a: 0 },
    { src: "assets/video/bajaj-chetak.mp4",          t: 16, ring: 0, a: 90 },
    { src: "assets/video/triumph-episode-4.mp4",     t: 17, ring: 0, a: 180 },
    { src: "assets/video/suav-digital.mp4",          t: 14, ring: 0, a: 270 }
  ],

  // Expanding video panels: hover (or tap) a video and it grows while the others narrow. Click opens it full screen with sound.
  // About page, top: three videos.
  aboutPanels: [
    { src: "assets/video/rupakot-1.mp4", t: 9 },
    { src: "assets/video/xtreme-1.mp4",  t: 12 },
    { src: "assets/video/rupakot-2.mp4", t: 30 }
  ],
  // Portfolio page, top: four videos.
  portfolioPanels: [
    { src: "assets/video/xtreme-1.mp4",  t: 12 },
    { src: "assets/video/rupakot-1.mp4", t: 9 },
    { src: "assets/video/xtreme-2.mp4",  t: 5 },
    { src: "assets/video/rupakot-2.mp4", t: 30 }
  ]
};
