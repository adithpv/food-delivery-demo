import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { cloneElement, type ReactElement } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { createOrder } from '../api/orders';
import { useCart } from '../cart/cart-context';
import { OrderSummary } from '../components/OrderSummary';

const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(100),
  address: z
    .string()
    .trim()
    .min(10, 'Please enter a complete delivery address')
    .max(500),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Please enter a valid phone number'),
});
type CheckoutFields = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const form = useForm<CheckoutFields>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: '', address: '', phone: '' },
  });
  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      sessionStorage.setItem('lastOrderId', order.id);
      cart.clear();
      navigate(`/orders/${order.id}/confirmation`, { state: { order } });
    },
  });
  if (!cart.lines.length && !mutation.isSuccess)
    return <Navigate to="/cart" replace />;

  const submit = form.handleSubmit((customer) =>
    mutation.mutate({
      items: cart.lines.map(({ item, quantity }) => ({
        menuItemId: item.id,
        quantity,
      })),
      customer,
    }),
  );
  return (
    <section className="page py-12 lg:py-16">
      <p className="eyebrow">Checkout</p>
      <h1 className="mt-2 font-display text-5xl">Where should we bring it?</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form
          className="card p-6 sm:p-8"
          onSubmit={(event) => void submit(event)}
          noValidate
        >
          <h2 className="font-display text-2xl">Delivery details</h2>
          <p className="mt-1 text-sm text-ink/55">
            We’ll only use these details to deliver this order.
          </p>
          <div className="mt-7 space-y-5">
            <Field
              label="Full name"
              error={form.formState.errors.name?.message}
            >
              <input autoComplete="name" {...form.register('name')} />
            </Field>
            <Field
              label="Delivery address"
              error={form.formState.errors.address?.message}
            >
              <textarea
                rows={4}
                autoComplete="street-address"
                {...form.register('address')}
              />
            </Field>
            <Field
              label="Phone number"
              hint="Include country code, e.g. +91"
              error={form.formState.errors.phone?.message}
            >
              <input
                type="tel"
                autoComplete="tel"
                {...form.register('phone')}
              />
            </Field>
          </div>
          {mutation.isError && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              We couldn’t place your order. Nothing was charged—please review
              your details and try again.
            </div>
          )}
          <button
            disabled={mutation.isPending}
            className="button-primary mt-7 w-full py-4"
            type="submit"
          >
            {mutation.isPending ? 'Sending to the kitchen…' : 'Place order'}
          </button>
        </form>
        <OrderSummary />
      </div>
    </section>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactElement<{
    id?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    className?: string;
  }>;
}) {
  const id = label.toLowerCase().replaceAll(' ', '-');
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="block">
      <label className="mb-2 block text-sm font-bold" htmlFor={id}>
        {label}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy,
        className: 'input',
      })}
      {error ? (
        <span id={`${id}-error`} className="mt-1.5 block text-sm text-red-700">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="mt-1.5 block text-xs text-ink/45">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
