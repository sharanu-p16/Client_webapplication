import React from "react";

/**
 * Editorial button / anchor CTA with curved bottom-up liquid fill on hover.
 * Sized to Claude Warm Parchment rounded-md (8px) geometry.
 */
export default function FillButton({
  children,
  variant = "primary",
  href,
  type = "button",
  className = "",
  disabled = false,
  ...rest
}) {
  const isPrimary = variant === "primary";

  const baseStyles =
    "relative inline-flex items-center justify-center overflow-hidden rounded-md group font-sans font-medium text-sm cursor-pointer transition-[color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1] disabled:opacity-50 disabled:pointer-events-none";

  const variantStyles = isPrimary
    ? "bg-[#cb6441] text-white hover:shadow-[0_6px_18px_rgba(61,56,38,0.2)]"
    : "bg-[#e7e4dd] text-[#3d3826] border border-[#d9d8d0] hover:border-[#cb6441] hover:text-white";

  const fillColor = isPrimary ? "bg-[#3d3826]" : "bg-[#cb6441]";
  const combinedClassName = `${baseStyles} ${variantStyles} ${className}`.trim();

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-[-20%] top-full h-[220%] rounded-[50%] ${fillColor} transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-[68%] group-focus-visible:-translate-y-[68%]`}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={combinedClassName} {...rest}>
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={combinedClassName}
      {...rest}
    >
      {innerContent}
    </button>
  );
}
