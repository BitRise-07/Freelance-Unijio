const f = (name, label, type = "text", options = []) => ({
  name,
  label,
  type,
  options,
  required: true,
});

export const courseOptions = [
  "B.Tech",
  "B.E.",
  "BBA",
  "MBA",
  "BCA",
  "MCA",
  "BA",
  "MA",
  "B.Sc.",
  "M.Sc.",
  "B.Com",
  "M.Com",
  "B.Voc",
  "Diploma",
  "BPT",
  "B.Sc. Nursing",
  "BA LLB",
  "LLB",
  "Other",
];

export const enquiryFields = [
  f("fullName", "Name"),
  f("contactNumber", "Contact number", "tel"),
  f("email", "Email address", "email"),
  f("preferredCourse", "Course preferred", "select", courseOptions),
];

const accommodationFields = [
  f("fullName", "Name"),
  f("contactNumber", "Contact number", "tel"),
  f("email", "Email address", "email"),
  f("preferredCity", "Location"),
];

export const serviceEnquiryFields = {
  hostel_pg: [
    ...accommodationFields,
    f("monthlyBudget", "Budget", "select", [
      "Below Rs 5,000",
      "Rs 5,000-10,000",
      "Rs 10,000-20,000",
      "Above Rs 20,000",
    ]),
  ],
  room_rental: [
    ...accommodationFields,
    f("rentBudget", "Budget", "select", [
      "Below Rs 10,000",
      "Rs 10,000-20,000",
      "Rs 20,000-35,000",
      "Above Rs 35,000",
    ]),
  ],
};

export const formConfig = {
  college: {
    title: "College counselling",
    description: "Enter your name, contact number, email, and preferred course.",
  },
  education_loan: {
    title: "Education loan assistance",
    description: "Enter your name, contact number, email, and preferred course.",
  },
  hostel_pg: {
    title: "Hostel & PG assistance",
    description: "Enter your name, contact number, email, location, and budget.",
  },
  room_rental: {
    title: "Room rental assistance",
    description: "Enter your name, contact number, email, location, and budget.",
  },
  general: {
    title: "General enquiry",
    description: "Enter your name, contact number, email, and preferred course.",
  },
};
