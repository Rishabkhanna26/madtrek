'use client';

import { useEffect, useState } from 'react';
import './order.css';
import Link from 'next/link';

export default function OrderPay() {

  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('order_to_pay');
    if (stored) {
      const parsed = JSON.parse(stored);
      setOrderData(parsed);
    }

    // Load Razorpay script
    const script = document.createElement('script');
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const handlePayment = async () => {
    if (!orderData) return alert("No order data found.");

    const item = (orderData.items || orderData.line_items)[0];

    // ---- Calculate Payable Amount ----
    const subtotal = Number(item.remainingPayment || 0);
    const gstAmount = Number((subtotal * 0.05).toFixed(2));
    const totalAmount = subtotal + gstAmount;

    // ---- Create Razorpay Order ----
    const orderRes = await fetch('/api/razorpay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: totalAmount }),
    });

    const razorOrder = await orderRes.json();

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: razorOrder.amount,
      currency: razorOrder.currency,
      name: "MadTrek Booking",
      description: "Remaining Trek Payment",
      order_id: razorOrder.id,
      method: {
        upi: true
      },

      upi: {
        flow: "intent"
      },

      handler: async function (response) {

        // ---- Verify payment on backend ----
        const verifyRes = await fetch('/api/razorpay/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: orderData.id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
            amount: totalAmount
          }),
        });

        const verifyJson = await verifyRes.json();

        if (!verifyJson.success) {
          return alert("Payment verification failed. Contact support.");
        }

        // ---- Prepare Final Data ----
        const finalData = {
          orderId: orderData.id,
          name: orderData.billing?.first_name || "User",
          email: orderData.billing?.email || "",
          phone: orderData.billing?.phone || "",

          // FIXED ↓↓↓
          totalPaid: subtotal + gstAmount,
          gst: gstAmount,
          totalAmount: subtotal,

          paymentMethod: "Razorpay",
          paymentType: item.paymentType || "full",

          trekName: item.name || orderData.trekName || "Trek",
          bookingDate: item.bookingDate || orderData.bookingDate || "N/A",
          adults: item.qty || item.quantity || 1,

          date: new Date().toISOString(),
        };


        // ---- Save & Redirect ----
        localStorage.removeItem("order_to_pay");
        localStorage.setItem("finalOrderData", JSON.stringify(finalData));

        window.location.href = "/thankyou";
      },

      prefill: {
        name: orderData.billing?.first_name,
        email: orderData.billing?.email,
        contact: orderData.billing?.phone,
      },

      theme: { color: "#0E74FF" },
    };

    new window.Razorpay(options).open();
  };

  if (!orderData) return <p>Loading order details...</p>;

  const item = (orderData.items || orderData.line_items)[0];
  const subtotal = Number(item.remainingPayment || 0);
  const gstAmount = Number((subtotal * 0.05).toFixed(2));
  const totalPayable = subtotal + gstAmount;

  return (
    <div className="checkout-table-container">

      <h2>Order Summary</h2>

      <table className="checkout-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Total</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <ul>
                <li>{item.name}</li>
                <li><strong>Booking Date:</strong> {item.bookingDate || "N/A"}</li>
                <li><strong>Payment Type:</strong> {item.paymentType}</li>
                <li><strong>Total Amount:</strong> ₹{item.total}</li>
                <li><strong>Advance Paid:</strong> ₹{item.advancePayment || 0}</li>
                <li><strong>Remaining to Pay:</strong> ₹{subtotal}</li>
                <li><strong>Payable Now:</strong> ₹{totalPayable.toFixed(2)}</li>
              </ul>
            </td>

            <td>{item.quantity || item.qty}</td>
            <td>₹{item.total}</td>
          </tr>

          <tr>
            <td>
              <ul>
                <li><strong>Subtotal:</strong> ₹{subtotal}</li>
                <li><strong>GST (5%):</strong> ₹{gstAmount}</li>
                <li><strong>Total Payable:</strong> ₹{totalPayable.toFixed(2)}</li>
                <li><strong>Payment Method:</strong> Razorpay Online</li>
              </ul>
            </td>

            <td>-</td>
            <td><strong>₹{totalPayable.toFixed(2)}</strong></td>
          </tr>

          <tr>
            <td>
              <div className="card">
                <div className="payment-options">
                  <input type="radio" checked readOnly />
                  <label>Credit Card / Debit Card / NetBanking</label>
                </div>

                <p className="payment-info">
                  Pay securely via Razorpay.<br />
                  Your personal data will be used to process your order.<br />
                  <Link href="#">Privacy Policy</Link>
                </p>
              </div>
            </td>

            <td>-</td>
            <td>-</td>
          </tr>
        </tbody>
      </table>

      <button
        type="button"
        className="place-order"
        onClick={handlePayment}
      >
        Pay Now
      </button>
    </div>
  );
}
