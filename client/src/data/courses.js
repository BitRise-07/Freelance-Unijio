import {
  Atom,
  BookOpen,
  BriefcaseBusiness,
  Monitor,
  Palette,
  Scale,
  Settings,
  ShoppingCart,
  Stethoscope,
} from "lucide-react";
import engineeringImage from "../assets/course-engineering.jpg";
import managementImage from "../assets/course-management.jpg";
import computerImage from "../assets/course-computer.jpg";
import artsImage from "../assets/course-arts.jpg";
import scienceImage from "../assets/course-science.jpg";
import commerceImage from "../assets/course-commerce.jpg";
import generalImage from "../assets/course-general.jpg";
import healthImage from "../assets/course-health.jpg";
import lawImage from "../assets/course-law.jpg";

export const courseCategories = [
  {
    title: "Engineering",
    courses: ["B.Tech", "B.E."],
    icon: Settings,
    image: engineeringImage,
    alt: "Student working with engineering equipment",
  },
  {
    title: "Management",
    courses: ["BBA", "MBA"],
    icon: BriefcaseBusiness,
    image: managementImage,
    alt: "Students collaborating around a table",
  },
  {
    title: "Computer Applications",
    courses: ["BCA", "MCA"],
    icon: Monitor,
    image: computerImage,
    alt: "Student learning with a laptop",
  },
  {
    title: "Arts & Humanities",
    courses: ["BA", "MA"],
    icon: Palette,
    image: artsImage,
    alt: "Creative work and art supplies on a desk",
  },
  {
    title: "Science",
    courses: ["B.Sc.", "M.Sc."],
    icon: Atom,
    image: scienceImage,
    alt: "Scientist working in a laboratory",
  },
  {
    title: "Commerce",
    courses: ["B.Com", "M.Com"],
    icon: ShoppingCart,
    image: commerceImage,
    alt: "Analytics displayed on a computer screen",
  },
  {
    title: "Others",
    courses: ["B.Voc", "Diploma"],
    icon: BookOpen,
    image: generalImage,
    alt: "Students walking on a university campus",
  },
  {
    title: "Paramedical",
    courses: ["BPT", "B.Sc. Nursing"],
    icon: Stethoscope,
    image: healthImage,
    alt: "Healthcare professionals learning together",
  },
  {
    title: "Law",
    courses: ["BA LLB", "LLB"],
    icon: Scale,
    image: lawImage,
    alt: "Law books and a judge's gavel",
  },
];
