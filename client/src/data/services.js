import { BedDouble, GraduationCap, KeyRound, Wallet } from "lucide-react";

export const services = [
  {
    id: "college",
    title: "College counselling",
    text: "Explore courses, colleges and admission pathways with personal guidance.",
    to: "/counselling/college",
    icon: GraduationCap,
  },
  {
    id: "education_loan",
    title: "Education loan assistance",
    text: "Understand loan options and prepare for the application process.",
    to: "/counselling/education-loan",
    icon: Wallet,
  },
  {
    id: "hostel_pg",
    title: "Hostel & PG assistance",
    text: "Find a stay that works for your location, budget and daily needs.",
    to: "/counselling/hostel-pg",
    icon: BedDouble,
  },
  {
    id: "room_rental",
    title: "Room rental assistance",
    text: "Share what you need and plan your move with support.",
    to: "/counselling/rooms",
    icon: KeyRound,
  },
];
