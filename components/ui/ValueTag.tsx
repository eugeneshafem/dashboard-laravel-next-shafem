/** White tag in a table: a value of an option, a category of a filter. */
export function ValueTag({ children, color }: { children: string; color?: string }) {
  return (
    <span className="value-tag inline-flex h-[25px] shrink-0 items-center gap-[7px] whitespace-nowrap rounded-6 border border-line-field bg-white px-2.5 text-12 font-medium max-lg:h-[27px] max-lg:px-2 max-lg:font-semibold">
      {color && <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />}
      {children}
    </span>
  );
}
