import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MenuItem } from '../types/api';

export interface CartLine {
  item: MenuItem;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  total: number;
  add: (item: MenuItem) => void;
  increase: (id: string) => void;
  decrease: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount: lines.reduce((count, line) => count + line.quantity, 0),
      total: lines.reduce(
        (total, line) => total + Number(line.item.price) * line.quantity,
        0,
      ),
      add: (item) =>
        setLines((current) => {
          const existing = current.find((line) => line.item.id === item.id);
          return existing
            ? current.map((line) =>
                line.item.id === item.id
                  ? { ...line, quantity: Math.min(20, line.quantity + 1) }
                  : line,
              )
            : [...current, { item, quantity: 1 }];
        }),
      increase: (id) =>
        setLines((current) =>
          current.map((line) =>
            line.item.id === id
              ? { ...line, quantity: Math.min(20, line.quantity + 1) }
              : line,
          ),
        ),
      decrease: (id) =>
        setLines((current) =>
          current.flatMap((line) =>
            line.item.id !== id
              ? [line]
              : line.quantity > 1
                ? [{ ...line, quantity: line.quantity - 1 }]
                : [],
          ),
        ),
      remove: (id) =>
        setLines((current) => current.filter((line) => line.item.id !== id)),
      clear: () => setLines([]),
    }),
    [lines],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
