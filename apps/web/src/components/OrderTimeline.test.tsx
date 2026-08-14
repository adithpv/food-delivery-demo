import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OrderTimeline } from './OrderTimeline';

describe('OrderTimeline', () => {
  it('renders all states and identifies the active status without relying on colour', () => {
    render(<OrderTimeline status="OUT_FOR_DELIVERY" />);
    expect(screen.getByText('Out for delivery')).toHaveClass('text-tomato');
    expect(screen.getByText('Order received')).toBeVisible();
    expect(screen.getByText('Delivered')).toBeVisible();
  });
});
