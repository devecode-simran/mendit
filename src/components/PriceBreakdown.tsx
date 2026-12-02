export function PriceBreakdown({
  subtotal,
  deliveryFee,
  discount,
  total,
}: {
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
}) {
  return (
    <div className="space-y-3 text-sm">
      <div className="flex justify-between text-muted">
        <span>Item subtotal</span>
        <span className="font-semibold text-navy">₹{subtotal}</span>
      </div>
      <div className="flex justify-between text-muted">
        <span>Delivery fee</span>
        <span className={`font-semibold ${deliveryFee === 0 ? 'text-teal' : 'text-navy'}`}>
          {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
        </span>
      </div>
      <div className="flex justify-between text-muted">
        <span>Discount</span>
        <span className="font-semibold text-teal">− ₹{discount}</span>
      </div>
      <div className="border-t border-dashed border-slate-200 pt-3 flex justify-between text-base">
        <span className="font-bold text-navy">Total</span>
        <span className="font-extrabold text-navy">₹{total}</span>
      </div>
    </div>
  )
}
