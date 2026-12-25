import {
  Building2,
  Code2,
  Globe,
  Layers,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  User,
  Zap,
} from 'lucide-react';
import type { ServiceIconName } from '../data/siteData';

export function ServiceIcon({ name, className }: { name: ServiceIconName; className?: string }) {
  switch (name) {
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'building':
      return <Building2 className={className} aria-hidden="true" />;
    case 'shopping-bag':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'user':
      return <User className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'refresh-cw':
      return <RefreshCw className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
