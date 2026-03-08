import React from 'react';
import { ShoppingCart, X, Trash2, Clock } from 'lucide-react';

interface CartItem {
  id: string;
  service_name: string;
  price: number;
  estimated_duration: number; // minutes
}

interface CartSectionProps {
  items: CartItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

const CartSection: React.FC<CartSectionProps> = ({ items, onRemove, onClear }) => {
  if (items.length === 0) return null;

  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
  const totalDuration = items.reduce((sum, item) => sum + item.estimated_duration, 0);

  const formatDuration = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins} min`;
    if (mins === 0) return `${hrs}h`;
    return `${hrs}h ${mins}min`;
  };

  return (
    <div className="salon-card border-2 border-primary/30 bg-primary/5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-primary" />
          Your Cart ({items.length})
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-destructive hover:text-destructive/80 font-medium flex items-center gap-1 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All
        </button>
      </div>

      <div className="space-y-2 mb-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 rounded-xl bg-background border border-border"
          >
            <div className="flex-1">
              <p className="font-semibold text-foreground text-sm">{item.service_name}</p>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-xs text-primary font-bold">KSh {item.price}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDuration(item.estimated_duration)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-border pt-3 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-lg font-bold text-foreground">KSh {totalPrice}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Est. Duration</p>
          <p className="text-lg font-bold text-foreground flex items-center gap-1 justify-end">
            <Clock className="w-4 h-4 text-primary" />
            {formatDuration(totalDuration)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CartSection;
