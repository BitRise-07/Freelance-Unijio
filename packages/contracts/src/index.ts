import { z } from "zod";

const indianMobile = z
  .string()
  .trim()
  .regex(/^(?:(?:\+|00)91[ -]?)?[6-9][0-9]{9}$/, "Enter an Indian mobile number, with optional +91.");
const requiredText = (max: number) => z.string().trim().min(1, "This field is required.").max(max, "This field is too long.");
const requiredDate = z.string().trim().min(1, "This field is required.").refine(value => {
  if (!value) return true;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "Enter a valid date.");
const chooseOptionError = () => ({ message: "Please choose an option." });

const contact = {
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  contactNumber: indianMobile,
  whatsappNumber: indianMobile,
  sameWhatsapp: z.boolean().default(false),
  preferredContactMethod: z.enum(["phone", "whatsapp", "email"], { errorMap: chooseOptionError }),
  message: z.string().trim().max(1200).optional().default("")
};

const college = z.object({
  serviceType: z.literal("college"),
  ...contact,
  preferredCourse: requiredText(100),
  degreeLevel: z.enum(["Diploma", "Undergraduate", "Postgraduate", "Doctoral"], { errorMap: chooseOptionError }),
  specialization: z.string().max(100).optional().default(""),
  preferredState: requiredText(80),
  preferredCity: z.string().max(80).optional().default(""),
  annualBudget: z.enum(["Under Rs 1 lakh", "Rs 1-3 lakh", "Rs 3-6 lakh", "Rs 6-10 lakh", "Above Rs 10 lakh"], { errorMap: chooseOptionError }),
  collegePreference: z.enum(["government", "private", "either"], { errorMap: chooseOptionError }),
  currentQualification: z.enum(["Class 10", "Class 12", "Diploma", "Bachelor's degree", "Other"], { errorMap: chooseOptionError }),
  passingYear: z.string().trim().min(1, "This field is required.").max(10).refine(value => !value || /^\d{4}(?:-\d{2,4})?$/.test(value), "Enter a year like 2027 or 2027-28."),
  score: requiredText(40),
  entranceExam: z.string().max(80).optional().default(""),
  entranceScore: z.string().max(80).optional().default("")
});

const educationLoan = z.object({
  serviceType: z.literal("education_loan"),
  ...contact,
  loanAmount: z.enum(["Below Rs 5 lakh", "Rs 5-10 lakh", "Rs 10-20 lakh", "Rs 20-40 lakh", "Above Rs 40 lakh"], { errorMap: chooseOptionError }),
  studyDestination: z.enum(["India", "Abroad"], { errorMap: chooseOptionError }),
  loanType: z.string().max(100).optional().default(""),
  collateralPreference: z.enum(["With collateral", "Without collateral", "Not sure"], { errorMap: chooseOptionError }),
  loanTimeline: z.enum(["Within 1 month", "1-3 months", "3-6 months", "More than 6 months"], { errorMap: chooseOptionError }),
  courseName: requiredText(120),
  collegeName: requiredText(120),
  collegeLocation: requiredText(120),
  admissionStatus: z.enum(["Planning to apply", "Applied", "Admission confirmed"], { errorMap: chooseOptionError }),
  courseDuration: requiredText(40)
});

const hostelPg = z.object({
  serviceType: z.literal("hostel_pg"),
  ...contact,
  preferredCity: requiredText(80),
  locality: z.string().max(100).optional().default(""),
  accommodationType: z.enum(["Hostel", "PG", "Co-living"], { errorMap: chooseOptionError }),
  genderPreference: z.enum(["Boys", "Girls", "Co-ed"], { errorMap: chooseOptionError }),
  monthlyBudget: z.enum(["Below Rs 5,000", "Rs 5,000-10,000", "Rs 10,000-20,000", "Above Rs 20,000"], { errorMap: chooseOptionError }),
  roomSharing: z.enum(["Single", "Double", "Triple", "Shared"], { errorMap: chooseOptionError }),
  foodPreference: z.enum(["Vegetarian", "Non-vegetarian", "No preference"], { errorMap: chooseOptionError }),
  wifi: z.boolean().default(false),
  ac: z.boolean().default(false),
  laundry: z.boolean().default(false),
  attachedBathroom: z.boolean().default(false),
  moveInDate: requiredDate,
  stayDuration: requiredText(80)
});

const roomRental = z.object({
  serviceType: z.literal("room_rental"),
  ...contact,
  preferredCity: requiredText(80),
  locality: z.string().max(100).optional().default(""),
  rentBudget: z.enum(["Below Rs 10,000", "Rs 10,000-20,000", "Rs 20,000-35,000", "Above Rs 35,000"], { errorMap: chooseOptionError }),
  propertyType: z.enum(["Room", "Flat", "Apartment"], { errorMap: chooseOptionError }),
  furnishing: z.enum(["Furnished", "Semi-furnished", "Unfurnished"], { errorMap: chooseOptionError }),
  occupants: z.string().trim().regex(/^[1-9]\d{0,1}$/, "Enter 1 to 99 occupants."),
  amenities: z.string().max(300).optional().default(""),
  parking: z.boolean().default(false),
  ac: z.boolean().default(false),
  moveInDate: requiredDate,
  rentalDuration: requiredText(80)
});

const general = z.object({ serviceType: z.literal("general"), ...contact, topic: requiredText(120), message: requiredText(1200) });

export const enquirySchema = z.discriminatedUnion("serviceType", [college, educationLoan, hostelPg, roomRental, general]);
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1).max(200) });
export const statusSchema = z.object({ status: z.enum(["new", "pending", "contacted", "resolved"]) });
export const assignSchema = z.object({ counsellorId: z.string().trim() });
export const noteSchema = z.object({ text: z.string().trim().min(1).max(2000) });
export const followUpSchema = z.object({ followUpAt: z.string().datetime().nullable() });
export const staffSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), role: z.enum(["admin", "counsellor"]).default("counsellor") });
export type EnquiryInput = z.infer<typeof enquirySchema>;
