import { GraduationCap, Mail, Phone, UserRound } from "lucide-react";

const control =
  "block w-full min-h-[48px] rounded-lg border border-[#dce8f7] bg-white px-3.5 py-3 text-base text-[#112b58] placeholder:text-slate-400 transition-colors focus:border-[#1267e8] focus:outline-none focus:ring-2 focus:ring-[#1267e8]/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20 sm:text-sm";

const heroIcons = {
  fullName: UserRound,
  contactNumber: Phone,
  email: Mail,
  preferredCourse: GraduationCap,
};

const heroPlaceholders = {
  fullName: "Name",
  contactNumber: "Contact No.",
  email: "Email address",
  preferredCourse: "Course Preferred",
};

export default function FormField({ field, register, error, variant = "default" }) {
  const errorId = field.name + "-error";
  const describedBy = error ? errorId : undefined;
  const ariaInvalid = Boolean(error);
  const hero = variant === "hero";
  const Icon = heroIcons[field.name];

  const controlProps = {
    id: field.name,
    "aria-invalid": ariaInvalid,
    "aria-describedby": describedBy,
    "aria-required": field.required,
    required: field.required,
    ...register(field.name),
  };

  return (
    <div className={hero ? "hero-enquiry-field" : ""}>
      <label
        htmlFor={field.name}
        className={hero ? "sr-only" : "mb-1.5 block text-sm font-semibold text-[#112b58]"}
      >
        {field.label}
        {field.required && !hero && <span className="text-rose-600"> *</span>}
      </label>
      {hero && Icon && <Icon className="hero-enquiry-field__icon" size={20} aria-hidden="true" />}
      {field.type === "select" ? (
        <select
          {...controlProps}
          className={hero ? "hero-enquiry-field__control hero-enquiry-field__control--select" : control}
        >
          <option value="">{hero ? heroPlaceholders[field.name] : "Choose an option"}</option>
          {field.options?.map((option) => {
            const value = typeof option === "string" ? option : option.value;
            const label = typeof option === "string" ? option : option.label;
            return (
              <option key={value} value={value}>
                {label}
              </option>
            );
          })}
        </select>
      ) : (
        <input
          {...controlProps}
          type={field.type || "text"}
          autoComplete={
            field.name === "fullName"
              ? "name"
              : field.name === "contactNumber"
                ? "tel"
                : field.name === "email"
                  ? "email"
                  : undefined
          }
          placeholder={hero ? heroPlaceholders[field.name] : undefined}
          className={hero ? "hero-enquiry-field__control" : control}
        />
      )}
      {error && (
        <small
          id={errorId}
          className={hero ? "hero-enquiry-field__error" : "mt-1 block text-xs text-rose-600"}
        >
          {error.message}
        </small>
      )}
    </div>
  );
}
