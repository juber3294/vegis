import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppSelector } from '../hooks/redux';
import { useProductsQuery } from '../hooks/useCatalog';
import { orderTotals } from '../utils/cart';

const checkoutSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  address: z.string().min(8),
  slot: z.string(),
  payment: z.enum(['cod', 'upi', 'card']),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const cart = useAppSelector((state) => state.cart);
  const { data: productList } = useProductsQuery({ pageSize: 100 });
  const totals = orderTotals(cart.items, productList?.data ?? [], cart.coupon);
  const { register, handleSubmit, formState } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { slot: 'Today 6 PM - 8 PM', payment: 'cod' },
  });

  return (
    <section className="checkout-page">
      <form className="checkout-form" onSubmit={handleSubmit(() => alert('Order placed successfully'))}>
        <h1>Checkout</h1>
        <label>Full name<input {...register('name')} /></label>
        <label>Phone<input {...register('phone')} /></label>
        <label>Address<textarea {...register('address')} /></label>
        <label>Delivery Slot<select {...register('slot')}><option>Today 6 PM - 8 PM</option><option>Tomorrow 8 AM - 10 AM</option><option>Tomorrow 5 PM - 7 PM</option></select></label>
        <div className="payment-options">
          <label><input type="radio" value="cod" {...register('payment')} /> COD</label>
          <label><input type="radio" value="upi" {...register('payment')} /> UPI</label>
          <label><input type="radio" value="card" {...register('payment')} /> Card</label>
        </div>
        {Object.keys(formState.errors).length > 0 && <p className="form-error">Please complete address and contact details.</p>}
        <button className="primary-button wide">Place Order</button>
      </form>
      <aside className="summary-box">
        <h2>Summary</h2>
        <div><span>Items</span><strong>{cart.items.reduce((sum, item) => sum + item.quantity, 0)}</strong></div>
        <div><span>Subtotal</span><strong>₹{totals.subtotal}</strong></div>
        <div><span>Delivery</span><strong>₹{totals.delivery}</strong></div>
        <div className="total"><span>Total</span><strong>₹{totals.total}</strong></div>
      </aside>
    </section>
  );
}
