/* ─────────────────────────────────────────────────────────────
   ★  EDIT THIS FILE ONLY  ★
   Every detail shown on the invitation comes from here.
   Values in [square brackets] are placeholders. Replace them before sharing.
   ───────────────────────────────────────────────────────────── */
window.INVITE = {
  bride: "Ramsha",
  groom: "Umer",

  // Hosts: the bride's family, who are sending this invitation
  hosts: "Mr. & Mrs. Rafiq",
  hostsFamily: "Mr. & Mrs. Rafiq and family",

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
    // Paste the Google Maps share link here. If it's left empty, "Directions" searches for the venue name + city.
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Signature%20Marquee%20Koral%20Chowk%20Islamabad&query_place_id=ChIJBw1E_3_s3zgR1CHRcgqJxtQ",
  },

  rsvp: {
    // WhatsApp number in international format, digits only (no +, no spaces). Example: "923001234567"
    whatsapp: "920000000000",
    // Optional "Kindly reply by" line. Leave empty to hide it.
    replyBy: "",
  },

  music: {
    // Streams through YouTube's official embedded player.
    // To use your own MP3 instead, set youtubeId: "" and put the file at the src path.
    youtubeId: "rHawlolgIvs",       // "Blue – Yung Kai (Wedding Entrance Ver.)", piano by James Wong
    startAt: 0,                     // seconds into the track to begin
    credit: "Blue · Yung Kai — piano by James Wong",
    src: "assets/audio/barat.mp3",
    volume: 0.6,
  },

  // Default greeting on the doors. A link like  …/?to=Khala%20Nasreen  shows
  // "An invitation for Khala Nasreen & family" instead.
  defaultGuest: "our beloved family & friends",
};
