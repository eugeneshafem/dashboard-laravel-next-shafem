import { Badge, type BadgeTone } from './Badge';

/** State of a record: bigger on a phone. */
export function StateBadge({ state }: { state: { label: string; tone: BadgeTone } }) {
  return (
    <Badge tone={state.tone} className="max-lg:h-[23px] max-lg:text-12.5">
      {state.label}
    </Badge>
  );
}
