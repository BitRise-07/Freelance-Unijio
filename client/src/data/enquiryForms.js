const f = (name, label, type = "text", options = [], required = true) => ({
  name,
  label,
  type,
  options,
  required,
});
export const contactFields = [
  f("fullName", "Full name"),
  f("email", "Email address", "email"),
  f("contactNumber", "Contact number", "tel"),
  f(
    "sameWhatsapp",
    "WhatsApp number is the same as contact number",
    "checkbox",
  ),
  f("whatsappNumber", "WhatsApp number", "tel"),
  f("preferredContactMethod", "Preferred contact method", "select", [
    { value: "phone", label: "Phone" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "email", label: "Email" },
  ]),
  f("message", "Additional message (optional)", "textarea", [], false),
];
export const formConfig = {
  college: {
    title: "College counselling",
    description: "Share your preferred course and college type.",
    steps: [
      [
        f("preferredCourse", "Course you’re interested in", "select", [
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
        ]),
        f("collegePreference", "College preference", "select", [
          { value: "government", label: "Government" },
          { value: "private", label: "Private" },
          { value: "either", label: "No preference" },
        ]),
      ],
      [
        f("preferredCollege", "Preferred college (optional)", "text", [], false),
        f("preferredState", "Preferred state (optional)", "text", [], false),
        f("preferredCity", "Preferred city (optional)", "text", [], false),
      ],
    ],
  },
  education_loan: {
    title: "Education loan assistance",
    description: "Share your funding needs and study plans.",
    steps: [
      [
        f("loanAmount", "Required loan amount range", "select", [
          "Below Rs 5 lakh",
          "Rs 5-10 lakh",
          "Rs 10-20 lakh",
          "Rs 20-40 lakh",
          "Above Rs 40 lakh",
        ]),
        f("studyDestination", "Study destination", "select", [
          "India",
          "Abroad",
        ]),
        f("loanType", "Preferred loan type (optional)", "text", [], false),
        f("collateralPreference", "Collateral preference", "select", [
          "With collateral",
          "Without collateral",
          "Not sure",
        ]),
        f("loanTimeline", "Loan requirement timeline", "select", [
          "Within 1 month",
          "1-3 months",
          "3-6 months",
          "More than 6 months",
        ]),
      ],
      [
        f("courseName", "Course name"),
        f("collegeName", "College or university name"),
        f("collegeLocation", "College location"),
        f("admissionStatus", "Admission status", "select", [
          "Planning to apply",
          "Applied",
          "Admission confirmed",
        ]),
        f("courseDuration", "Course duration"),
      ],
    ],
  },
  hostel_pg: {
    title: "Hostel & PG assistance",
    description: "Tell us where and when you need accommodation.",
    steps: [
      [
        f("preferredCity", "Preferred city"),
        f("locality", "Preferred locality (optional)", "text", [], false),
        f("accommodationType", "Accommodation type", "select", [
          "Hostel",
          "PG",
          "Co-living",
        ]),
        f("genderPreference", "Gender preference", "select", [
          "Boys",
          "Girls",
          "Co-ed",
        ]),
        f("monthlyBudget", "Monthly budget", "select", [
          "Below Rs 5,000",
          "Rs 5,000-10,000",
          "Rs 10,000-20,000",
          "Above Rs 20,000",
        ]),
        f("roomSharing", "Room sharing preference", "select", [
          "Single",
          "Double",
          "Triple",
          "Shared",
        ]),
      ],
      [
        f("foodPreference", "Food preference", "select", [
          "Vegetarian",
          "Non-vegetarian",
          "No preference",
        ]),
        f("wifi", "Wi-Fi required", "checkbox"),
        f("ac", "AC required", "checkbox"),
        f("laundry", "Laundry required", "checkbox"),
        f("attachedBathroom", "Attached bathroom preferred", "checkbox"),
        f("moveInDate", "Expected move-in date", "date"),
        f("stayDuration", "Duration of stay"),
      ],
    ],
  },
  room_rental: {
    title: "Room rental assistance",
    description: "Share your location and rental preferences.",
    steps: [
      [
        f("preferredCity", "Preferred city"),
        f("locality", "Preferred locality (optional)", "text", [], false),
        f("rentBudget", "Monthly rent budget", "select", [
          "Below Rs 10,000",
          "Rs 10,000-20,000",
          "Rs 20,000-35,000",
          "Above Rs 35,000",
        ]),
        f("propertyType", "Property type", "select", [
          "Room",
          "Flat",
          "Apartment",
        ]),
        f("furnishing", "Furnishing", "select", [
          "Furnished",
          "Semi-furnished",
          "Unfurnished",
        ]),
        f("occupants", "Number of occupants", "number"),
      ],
      [
        f("amenities", "Preferred amenities (optional)", "text", [], false),
        f("parking", "Parking required", "checkbox"),
        f("ac", "AC required", "checkbox"),
        f("moveInDate", "Preferred move-in date", "date"),
        f("rentalDuration", "Rental duration"),
      ],
    ],
  },
  general: {
    title: "General enquiry",
    description: "Share your question and choose how the team can contact you.",
    steps: [
      [
        f("topic", "What can we help with?"),
        f("message", "Your message", "textarea"),
      ],
    ],
  },
};
