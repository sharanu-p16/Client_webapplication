// siteConfig.js
// Centralized studio content, branding, navigation, and configuration for Arun Films.

export const siteConfig = {
  studio: {
    name: "Arun Films",
    subName: "FILM & PHOTOGRAPHY",
    tagline: "Wedding cinema, brand films, and timeless stills crafted in Karnataka.",
    location: "Hubballi–Dharwad, Karnataka",
    availability: "Booking 2026 / 2027 Season",
    email: "oneclickproduction13@gmail.com",
    phone: "+91 6360329031",
    phoneHref: "tel:+916360329031",
    secondaryPhone: "+91 9538200416",
    secondaryPhoneHref: "tel:+919538200416",
    whatsappNumber: "916360329031",
    whatsappUrl: "https://wa.me/916360329031",
    instagram: "@_arunfilms_",
    instagramUrl: "https://www.instagram.com/_arunfilms_/",
    yearFounded: "2018",
    responseTime: "Replies within 24 hours",
  },

  nav: {
    links: [
      { label: "Selected Work", href: "#work" },
      { label: "Services", href: "#services" },
      { label: "Process", href: "#process" },
      { label: "About", href: "#about" },
    ],
    cta: {
      label: "Book a Shoot",
      href: "#booking",
    },
  },

  hero: {
    eyebrow: "HUBBALLI–DHARWAD · FILM & PHOTOGRAPHY",
    titleLine1: "Stories Framed",
    titleLine2: "With Soul.",
    description:
      "Wedding films, commercial reels, and timeless stills crafted in Hubballi–Dharwad.",
    primaryCta: {
      label: "Play Showreel",
      icon: "play",
    },
    secondaryCta: {
      label: "Book a Shoot",
      href: "#booking",
      icon: "arrow-right",
    },
    bgVideo: "/media/showreel.mp4",
    bgPoster: "/media/showreel_cover.jpeg",

    showreel: {
      title: "Arun Films — Studio Showreel",
      duration: "00:31",
      aspectRatio: "16/9",
      videoUrl: "/media/showreel.mp4",
      poster: "/media/showreel_cover.jpeg",
      description: "Selected wedding cinema, commercial reels, and stills from Hubballi–Dharwad, Karnataka.",
    },

    stats: [],
  },

  services: [
    {
      id: "weddings",
      title: "Wedding Cinema",
      description: "Intimate wedding films crafted with natural light and unhurried storytelling.",
      shootTypeKey: "wedding",
    },
    {
      id: "commercial",
      title: "Commercial & Brand Films",
      description: "Focused brand films and campaign reels built for lasting visual impact.",
      shootTypeKey: "commercial",
    },
    {
      id: "editorial",
      title: "Editorial Portraits",
      description: "Thoughtful portrait sessions with honest natural light and clean framing.",
      shootTypeKey: "portrait",
    },
    {
      id: "events",
      title: "Event Coverage",
      description: "Candid motion and photography across cultural gatherings and milestone celebrations.",
      shootTypeKey: "event",
    },
  ],

  processSteps: [
    {
      number: "01",
      title: "Discovery",
      description: "Aligning on your story, locations, and shooting timeline.",
    },
    {
      number: "02",
      title: "Direction",
      description: "Visual treatments, lighting plans, and uncluttered shot lists.",
    },
    {
      number: "03",
      title: "Production",
      description: "Calm on-location filming on 4K cinema and stills rigs.",
    },
    {
      number: "04",
      title: "Delivery",
      description: "Color-graded films and curated galleries delivered privately online.",
    },
  ],

  about: {
    heading: "Visual storytelling rooted in Karnataka.",
    image: "/media/Arun.jpeg",
    founderName: "Arun Films",
    bio: "Arun Films is an independent cinema and photography studio in Hubballi–Dharwad, Karnataka. Blending cinema lenses with honest documentary restraint, we capture weddings, brands, and portraits built to endure.",
    stats: [
      { value: "120+", label: "Films & Essays" },
      { value: "Hubballi–Dharwad", label: "Karnataka Studio" },
      { value: "4K Cinema", label: "Motion & Stills" },
    ],
  },

  booking: {
    web3formsAccessKey: "",
    title: "Let's Film Your Story.",
    subtitle: "Available across Hubballi–Dharwad, Karnataka & beyond.",
    shootTypes: [
      { id: "wedding", label: "Wedding" },
      { id: "commercial", label: "Commercial" },
      { id: "editorial", label: "Editorial" },
      { id: "event", label: "Event" },
      { id: "portrait", label: "Portrait" },
    ],
  },

  socialLinks: [
    { label: "Instagram", href: "https://www.instagram.com/_arunfilms_/" },
    { label: "WhatsApp", href: "https://wa.me/916360329031" },
    { label: "Email", href: "mailto:oneclickproduction13@gmail.com" },
  ],
};
