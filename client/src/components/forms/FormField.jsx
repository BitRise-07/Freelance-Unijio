export default function FormField({ field, register, error }) {
  const errorId = `${field.name}-error`;
  const describedBy = error ? errorId : undefined;
  const ariaInvalid = Boolean(error);

  if (field.type === "checkbox") {
    return (
      <div>
        <label
          htmlFor={field.name}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-medium"
        >
          <input
            {...register(field.name)}
            id={field.name}
            type="checkbox"
            className="size-4 accent-blue-700"
            aria-invalid={ariaInvalid}
            aria-describedby={describedBy}
          />
          {field.label}
        </label>
        {error && (
          <small id={errorId} className="field-error mt-1 block">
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
    <div className="field">
      <label htmlFor={field.name}>
        {field.label}
        {field.required ? " *" : ""}
      </label>
      {field.type === "select" ? (
        <select {...controlProps}>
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
        <textarea {...controlProps} />
      ) : (
        <input {...controlProps} type={field.type || "text"} />
      )}
      {error && (
        <small id={errorId} className="field-error">
          {error.message}
        </small>
      )}
    </div>
  );
}
