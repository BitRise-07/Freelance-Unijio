import { BedDouble, GraduationCap, KeyRound, Wallet } from "lucide-react";

export const services = [
  {
    id: "college",
    title: "College guidance",
    text: "Compare courses, locations and admission options.",
    action: "Explore college options",
    to: "/counselling/college",
    icon: GraduationCap,
  },
  {
    id: "education_loan",
    title: "Education loan guidance",
    text: "Discuss funding options and application requirements.",
    action: "Discuss education funding",
    to: "/counselling/education-loan",
    icon: Wallet,
  },
  {
    id: "hostel_pg",
    title: "Hostel & PG guidance",
    text: "Share your preferred location and monthly budget.",
    action: "Find student accommodation",
    to: "/counselling/hostel-pg",
    icon: BedDouble,
  },
  {
    id: "room_rental",
    title: "Room rental guidance",
    text: "Tell us your preferred location and rent budget.",
    action: "Discuss room rental",
    to: "/counselling/rooms",
    icon: KeyRound,
  },
];
