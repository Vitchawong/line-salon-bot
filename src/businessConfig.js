// Edit this file to customize the bot for a specific business.
// Nothing in server.js or bookingFlow.js needs to change for a rebrand —
// this is the one file a freelancer swaps out per client.

module.exports = {
  businessName: "Bloom & Co. Salon",
  welcomeMessage:
    "Welcome to Bloom & Co. Salon 💇 I can help you book an appointment, check prices, or find our hours. What would you like to do?",

  hours: "Tue–Sun, 10:00–19:00. Closed Mondays.",
  location: "88 Sukhumvit Soi 24, Bangkok — 3 min walk from BTS Phrom Phong.",
  phone: "02-123-4567",

  services: [
    {
      id: "haircut",
      label: "Haircut",
      price: "450 THB",
      durationMin: 45,
      tag: "Popular",
      image:
        "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aGFpcmN1dHxlbnwwfHwwfHx8MA%3D%3D",
    },
    {
      id: "color",
      label: "Hair Color",
      price: "1,200 THB",
      durationMin: 120,
      tag: "New",
      image: "https://images.unsplash.com/photo-1617391654484-2894196c2cc9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aGFpciUyMGR5ZXxlbnwwfHwwfHx8MA%3D%3D",
    },
    {
      id: "treatment",
      label: "Keratin Treatment",
      price: "1,800 THB",
      durationMin: 90,
      tag: "Premium",
      image: "https://placehold.co/600x400.png/5C6E4E/F7F3EA?text=Keratin",
    },
    {
      id: "manicure",
      label: "Manicure",
      price: "350 THB",
      durationMin: 40,
      tag: "Classic",
      image: "https://placehold.co/600x400.png/C08A3E/2B1D14?text=Manicure",
    },
  ],

  // Time slots offered during the booking flow. In a production build this
  // would be generated from a real calendar/availability system instead.
  availableTimes: ["10:30", "12:00", "14:00", "15:30", "17:00"],
};