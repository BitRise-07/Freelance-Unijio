/*
  Same blue / slate theme as the About page.
  Inputs use text-base (16px) on phones so iOS does not zoom in on focus,
  and sm:text-sm on larger screens. All tap targets are at least 48px tall.
*/
const control =
  "block w-full min-h-[48px] rounded-lg border border-[#dce8f7] bg-white px-3.5 py-3 text-base text-[#112b58] placeholder:text-slate-400 transition-colors focus:border-[#1267e8] focus:outline-none focus:ring-2 focus:ring-[#1267e8]/20 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/20 sm:text-sm";

export default function FormField({ field, register, error }) {
  const errorId = `${field.name}-error`;
  const describedBy = error ? errorId : undefined;
  const ariaInvalid = Boolean(error);

  if (field.type === "checkbox") {
    return (
      <div>
        <label
          htmlFor={field.name}
          className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-lg border border-[#dce8f7] bg-white px-3.5 py-3 text-sm font-medium text-[#112b58] has-[:checked]:border-[#1267e8] has-[:checked]:bg-[#eaf3ff]"
        >
          <input
            {...register(field.name)}
            id={field.name}
            type="checkbox"
            className="size-5 shrink-0 accent-[#1267e8]"
            aria-invalid={ariaInvalid}
            aria-describedby={describedBy}
          />
          {field.label}
        </label>
        {error && (
          <small id={errorId} className="mt-1 block text-xs text-rose-600">
            {error.message}
          </small>
        )}
      </div>
    );
  }

  const controlProps = {
    id: field.name,
    "aria-invalid": ariaInvalid,
    "aria-describedby": describedBy,
    ...register(field.name),
  };

  return (
    <div>
      <label
        htmlFor={field.name}
        className="mb-1.5 block text-sm font-semibold text-[#112b58]"
      >
        {field.label}
        {field.required && <span className="text-rose-600"> *</span>}
      </label>
      {field.type === "select" ? (
        <select {...controlProps} className={control}>
          <option value="">Choose an option</option>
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
      ) : field.type === "textarea" ? (
        <textarea {...controlProps} rows={4} className={`${control} resize-y`} />
      ) : (
        <input {...controlProps} type={field.type || "text"} className={control} />
      )}
      {error && (
        <small id={errorId} className="mt-1 block text-xs text-rose-600">
          {error.message}
        </small>
      )}
    </div>
  );
}
