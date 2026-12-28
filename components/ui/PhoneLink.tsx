/** Phone number: a tap starts a call. */
export function PhoneLink({ phone }: { phone: string }) {
  return (
    <a
      href={`tel:${phone.replace(/[^\d+]/g, '')}`}
      className="phone-link relative whitespace-nowrap transition-colors before:absolute before:-inset-x-1 before:-inset-y-2 hover:text-accent-text"
    >
      {phone}
    </a>
  );
}
