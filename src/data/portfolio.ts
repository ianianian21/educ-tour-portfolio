type CertificateData = {
  title: string;
  description: string;
  thumbnail: string;
  file: string;
  type: "image" | "pdf";
  alt: string;
};

const certificates: CertificateData[] = [
  {
    title: "Educational Trip Certificate",
    description: "Participation certificate",
    thumbnail: "/images/certificates/certificate-01.jpg",
    file: "/images/certificates/certificate-01.jpg",
    type: "image",
    alt: "Educational trip certificate of completion"
  }
];

export const portfolio = {
  trip: {
    name: "Ian Peteros",
    school: "Holy Cross of Davao College",
    program: "BSIT",
    title: "Educational Trip Portfolio",
    tagline: "A day away from the classroom. A new perspective on what comes next.",
    location: "Jairosoft Inc. & PLDT Vitro",
    date: "November 25, 2026",
    purpose:
      "This one-day educational tour brought classroom ideas into the real world. We visited a range of learning environments, met people working in the field, and came home with a clearer picture of how our studies connect to life beyond campus.",
    year: "2026",
    aboutLabel: "Beyond the classroom",
    closingLine: "Curiosity takes you places."
  },
  photos: [
    { src: "/images/trip/photo-01.jpg", alt: "Arriving at the first destination", caption: "A new place to learn", tag: "The arrival" },
    { src: "/images/trip/photo-02.jpg", alt: "A behind-the-scenes look at a technology workspace", caption: "Inside the industry", tag: "The visit" },
    { src: "/images/trip/photo-03.jpg", alt: "Students listening during a guided tour", caption: "Listening closely", tag: "The details" },
    { src: "/images/trip/photo-04.jpg", alt: "Arriving at the second destination", caption: "Another place to explore", tag: "The second destination" },
    { src: "/images/trip/photo-05.jpg", alt: "A view from the trip", caption: "A different point of view", tag: "The view" },
    { src: "/images/trip/photo-06.jpg", alt: "A student taking a selfie beside the PLDT Vitro sign", caption: "One to remember", tag: "The moments" }
  ],
  certificates,
  journal: [
    {
      time: "08:00 AM",
      period: "Morning",
      title: "The day begins",
      text: "We set off early, ready to trade our usual lecture seats for a first-hand look at the places and people behind our field of study."
    },
    {
      time: "9:20 AM",
      period: "First stop",
      title: "Seeing the work up close",
      text: "The morning visit made familiar concepts feel tangible. Hearing how a real team approaches its work helped connect our coursework to practical decisions."
    },
    {
      time: "02:00 PM",
      period: "Afternoon",
      title: "Questions, conversations, and notes",
      text: "After lunch, we continued exploring, asked questions, and compared observations with classmates. The conversations often taught us as much as the tour itself."
    },
    {
      time: "06:00 PM",
      period: "Reflection",
      title: "A full day, a wider view",
      text: "On the way back, I thought about how much there is to learn outside a classroom—and how I can bring that curiosity into the next part of my studies."
    }
  ],
  handwrittenNotes: [
    { src: "/images/reflection/handwritten-01.jpg", alt: "First page of handwritten trip notes", caption: "Notes from the Jairosoft Inc." },
    { src: "/images/reflection/handwritten-02.jpg", alt: "Second page of handwritten trip notes", caption: "Notes from PLDT Vitro" }
  ],
  learnings: [
    {
      number: "01",
      title: "Theory has a real-world shape.",
      text: "Concepts from class become clearer when you can see how people apply them to real work."
    },
    {
      number: "02",
      title: "Good questions open doors.",
      text: "Listening closely and asking thoughtful questions can reveal perspectives you would otherwise miss."
    },
    {
      number: "03",
      title: "Learning is a team effort.",
      text: "Sharing observations with classmates made the experience richer and the lessons easier to remember."
    }
  ]
} as const;

export type TripPhoto = (typeof portfolio.photos)[number];
export type Certificate = (typeof portfolio.certificates)[number];
