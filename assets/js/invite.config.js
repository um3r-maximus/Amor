/* ─────────────────────────────────────────────────────────────
   ★  EDIT THIS FILE ONLY  ★
   Every detail shown on the invitation comes from here.
   Values in [square brackets] are placeholders. Replace them before sharing.
   ───────────────────────────────────────────────────────────── */
window.INVITE = {
  bride: "Ramsha",
  groom: "Umer",

  // Hosts: the bride's family, who are sending this invitation
  hosts: "Mr. & Mrs. Muhammad Rafiq",
  hostsFamily: "Mr. & Mrs. Muhammad Rafiq and family",

  // Shown under the groom's name
  groomParent: { relation: "son of", rank: "Group Captain", name: "Masood Hussain" },

  barat: {
    // ISO date-time WITH the Pakistan offset (+05:00). Example: "2026-12-26T19:00:00+05:00"
    start: "2027-01-01T19:00:00+05:00",
    // Used only for the calendar entry (roughly when the event ends)
    end: "2027-01-01T22:00:00+05:00",
    timeZone: "Asia/Karachi",
    timeNote: "",                 // shown after the time when showEndTime is false, e.g. "onwards"
    showEndTime: true,            // shows "7:00 PM – 10:00 PM"
  },

  venue: {
    name: "Signature Marquee",
    city: "Koral Chowk, Islamabad",
    // Map pin for the embedded map under the Barat card
    lat: 33.6034722,
    lng: 73.1354145,
    // Paste the Google Maps share link here. If it's left empty, "Directions" searches for the venue name + city.
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Signature%20Marquee%20Koral%20Chowk%20Islamabad&query_place_id=ChIJBw1E_3_s3zgR1CHRcgqJxtQ",
  },

  // Phone numbers shown near the end of the invitation (and on the downloadable card)
  contacts: ["0332 555 8204", "0336 555 8204"],

  music: {
    // Streams through YouTube's official embedded player.
    // To use your own MP3 instead, set youtubeId: "" and put the file at the src path.
    youtubeId: "rHawlolgIvs",       // "Blue – Yung Kai (Wedding Entrance Ver.)", piano by James Wong
    startAt: 0,                     // seconds into the track to begin
    src: "assets/audio/barat.mp3",
    volume: 0.6,
  },

  // Default greeting on the doors. A link like  …/?to=Khala%20Nasreen  shows
  // "An invitation for Khala Nasreen & family" instead.
  defaultGuest: "our beloved family & friends",
};
