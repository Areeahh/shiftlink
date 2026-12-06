import {
  Utensils,
  CreditCard,
  Package,
  Bike,
  ChefHat,
  ShoppingBag,
  Sparkles,
  Keyboard,
} from 'lucide-react';

const ICONS = { Utensils, CreditCard, Package, Bike, ChefHat, ShoppingBag, Sparkles, Keyboard };

export default function CategoryIcon({ name, size = 20 }) {
  const Icon = ICONS[name] || Sparkles;
  return <Icon size={size} />;
}
