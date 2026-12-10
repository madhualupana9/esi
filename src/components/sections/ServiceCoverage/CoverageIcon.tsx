import { Building2, MapPin, Phone, Users } from "lucide-react";

const icons = {
  building: Building2,
  "map-pin": MapPin,
  users: Users,
  phone: Phone,
} as const;

export function CoverageIcon({ name, size = 21 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
