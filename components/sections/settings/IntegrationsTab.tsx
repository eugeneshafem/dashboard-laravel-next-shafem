import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { patchItem } from '@/lib/list';
import type { Service } from '@/types/settings';
import type { SettingsTabProps } from './SettingsEditor';

type ServiceCardProps = {
  service: Service;
  /** The service is on and its keys are saved. */
  isConnected: boolean;
  onChange: (values: Partial<Service>) => void;
  errors: SettingsTabProps['errors'];
};

function ServiceCard({ service, isConnected, onChange, errors }: ServiceCardProps) {
  const { id, name, isOn, fields } = service;
  const errorOf = (key: string) => errors[`service:${id}:${key}`];
  const hasError = fields.some(({ key }) => errorOf(key));
  const badge = hasError ? (
    <Badge tone="error">Помилка</Badge>
  ) : isConnected ? (
    <Badge tone="accent">Підключено</Badge>
  ) : (
    <Badge tone="quiet">Не підключено</Badge>
  );
  return (
    <Card
      isTight
      title={
        <span className="flex items-center gap-2.5 max-lg:justify-between">
          {name}
          {badge}
        </span>
      }
      aside={<Toggle ariaLabel={`Підключити ${name}`} isOn={isOn} onChange={(next) => onChange({ isOn: next })} />}
      className="service"
    >
      <div className="grid gap-x-3.5 gap-y-3 xl:grid-cols-2 max-lg:gap-y-3.5">
        {fields.map(({ key, label, value, placeholder, isSecret, isHalf }) => (
          <TextField
            key={key}
            label={label}
            type={isSecret && value ? 'password' : 'text'}
            // The browser must not offer to save these keys as passwords
            autoComplete="off"
            data-1p-ignore
            value={value}
            placeholder={placeholder}
            error={errorOf(key)}
            onChange={(event) =>
              onChange({
                fields: fields.map((field) => (field.key === key ? { ...field, value: event.target.value } : field)),
              })
            }
            inputClassName="text-ellipsis"
            className={isHalf ? undefined : 'xl:col-span-2'}
          />
        ))}
      </div>
    </Card>
  );
}

/** «Інтеграції»: services with their keys. */
export function IntegrationsTab({ form, saved, change, errors }: SettingsTabProps) {
  const { services } = form;
  const half = Math.ceil(services.length / 2);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2 max-lg:gap-3.5">
      {[services.slice(0, half), services.slice(half)].map((column, index) => (
        <div key={index} className="flex min-w-0 flex-col gap-5 max-lg:gap-3.5">
          {column.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              isConnected={service.isOn && saved.services.some(({ id, isOn }) => id === service.id && isOn)}
              onChange={(values) => change({ services: patchItem(services, service.id, values) })}
              errors={errors}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
