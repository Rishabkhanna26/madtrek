'use client';

import { useState, useEffect } from 'react';
import './checkout.css';
import Link from 'next/link';

export default function Checkout({ data }) {
  const applyCoupon = async () => {
    setCouponMessage('');
    setDiscount(0);

    if (!couponCode.trim()) {
      setCouponMessage('Please enter a coupon code');
      return;
    }

    try {
      const res = await fetch('/api/coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coupon_code: couponCode.trim() }),
      });

      const data = await res.json();

      if (!data.success) {
        setCouponMessage('Invalid or expired coupon');
        return;
      }

      const c = data.coupon;

      const payable =
        bookingData.paymentType === 'advance'
          ? Number(bookingData.advanceAmount || 0)
          : Number(bookingData.finalAmount || bookingData.totalAmount || 0);

      let discountAmount = 0;

      if (c.type === 'percent') {
        discountAmount = Math.round((payable * Number(c.amount || 0)) / 100);
      } else if (c.type === 'fixed_cart') {
        discountAmount = Number(c.amount || 0);
      } else if (c.type === 'fixed_product') {
        discountAmount = Number(c.amount || 0) * Number(bookingData.adults || 1);
      }

      if (discountAmount > payable) discountAmount = payable;

      setDiscount(discountAmount);
      setCouponMessage('Coupon applied successfully!');

      const updatedBooking = {
        ...bookingData,
        discount: discountAmount,
        coupon: couponCode.trim(),
        finalAmountAfterDiscount: Math.max(payable - discountAmount, 0)
      };

      localStorage.setItem('bookingData', JSON.stringify(updatedBooking));
      setBookingData(updatedBooking);

    } catch (err) {
      console.error('Coupon apply error:', err);
      setCouponMessage('Error applying coupon');
    }
  };

  // ---- Added errors state ----
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });

  const [bookingData, setBookingData] = useState(null);

  // Coupon States
  const [showCoupon, setShowCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');

  // Load booking data + Razorpay script
  useEffect(() => {
    const data = localStorage.getItem('bookingData');
    if (data) {
      const parsed = JSON.parse(data);
      setBookingData(parsed);

      if (parsed.billing) {
        setFormData({
          name: parsed.billing.name || '',
          phone: parsed.billing.phone || '',
          email: parsed.billing.email || ''
        });
      }

      if (parsed.discount) setDiscount(Number(parsed.discount));
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // 🔥 Live Validation on Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    let newErrors = { ...errors };

    if (name === "name") {
      if (!value.trim()) newErrors.name = "Full name is required.";
      else if (value.length < 3) newErrors.name = "Name must be at least 3 characters.";
      else delete newErrors.name;
    }

    if (name === "phone") {
      if (!/^[0-9]{10}$/.test(value)) newErrors.phone = "Phone number must be 10 digits.";
      else delete newErrors.phone;
    }

    if (name === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) newErrors.email = "Enter a valid email address.";
      else delete newErrors.email;
    }

    setErrors(newErrors);

    if (bookingData) {
      const updatedBooking = {
        ...bookingData,
        billing: {
          name: updated.name,
          phone: updated.phone,
          email: updated.email
        },
      };

      setBookingData(updatedBooking);
      localStorage.setItem('bookingData', JSON.stringify(updatedBooking));
    }
  };

  // 🔐 Final validation before payment (No alerts, just block)
  const validateFields = () => {
    return Object.keys(errors).length === 0 &&
      formData.name.trim() &&
      /^[0-9]{10}$/.test(formData.phone) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!validateFields()) {
      return setErrors((prev) => ({ ...prev })); // triggers showing errors
    }

    if (!bookingData) return alert('No booking data found.');

    const res = await loadRazorpayScript();
    if (!res) return alert('Razorpay SDK failed to load');

    const paymentType = bookingData.paymentType || 'full';
    const adults = Number(bookingData.adults) || 1;

    const payableBeforeDiscount =
      paymentType === 'advance'
        ? Number(bookingData.advanceAmount || 0)
        : Number(bookingData.finalAmount || bookingData.totalAmount || 0);

    const discountApplied = Number(bookingData?.discount || discount || 0);
    const baseAmount = Math.max(payableBeforeDiscount - discountApplied, 0);

    const gstAmount = Math.round((baseAmount * 0.05) * 100) / 100;
    const totalAmount = Math.round((baseAmount + gstAmount) * 100) / 100;

    const orderData = await fetch('/api/razorpay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: totalAmount }),
    });

    const order = await orderData.json();

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'MadTrek Booking',
      description: `Trek booking for ${adults} adult(s)`,
      order_id: order.id,

      handler: async function (response) {
        const paidNow = (order.amount || 0) / 100;

        const remaining =
          paymentType === 'advance'
            ? Math.max(0, Number(bookingData.totalAmount) - Number(bookingData.advanceAmount))
            : 0;

        const backendRes = await fetch('/api/save-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...bookingData,
            billingFirstName: formData.name.split(" ")[0],
            billingLastName: formData.name.split(" ").slice(1).join(" "),
            billingEmail: formData.email,
            billingPhone: formData.phone,

            paidAmount: paidNow,
            remainingAmount: remaining,
            paymentMethod: 'razorpay',
            discount: discountApplied,
            gst: gstAmount,
            razorpay_payment_id: response.razorpay_payment_id,
            status: 'success',
          }),
        });

        const backendResult = await backendRes.json();

        localStorage.removeItem('finalOrderData');

        const finalData = {
          orderId: backendResult.orderId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          totalPaid: paidNow,
          gst: gstAmount,
          totalAmount: bookingData.totalAmount,
          paymentMethod: "Razorpay",
          trekName: bookingData.trekName,
          bookingDate: bookingData.bookingDate,
          adults: bookingData.adults,
          paymentType: bookingData.paymentType,
          date: new Date().toISOString(),
        };

        localStorage.setItem('finalOrderData', JSON.stringify(finalData));

        window.location.href = '/thankyou';
      },

      prefill: {
        name: formData.name,
        email: formData.email,
        contact: formData.phone,
      },

      theme: { color: '#0E74FF' },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  return (
    <>
      <form className="checkout-form" onSubmit={(e) => e.preventDefault()}>
        <div className="main-container">

          {/* ---------------- Billing Section ---------------- */}
          <div className="left-container">
            <h3>Billing details</h3>
            <div className="card">

              <div className="input-group">
                <label htmlFor="name">Full Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  className={errors.name ? "error" : ""}
                />
                {errors.name && <p className="error-msg">{errors.name}</p>}
              </div>

              <div className="input-group">
                <label htmlFor="phone">Phone:</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone"
                  required
                  pattern="[0-9]{10}"
                  maxLength="10"
                  className={errors.phone ? "error" : ""}
                />
                {errors.phone && <p className="error-msg">{errors.phone}</p>}
              </div>

              <div className="input-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className={errors.email ? "error" : ""}
                />
                {errors.email && <p className="error-msg">{errors.email}</p>}
              </div>

            </div>

            {/* ---- Booking Summary (unchanged) ---- */}
            {bookingData && (
              <div className="booking-summary">
                <h3>Your Booking</h3>
                <div className="card">
                  <table className="order-summary">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          {bookingData.trekName} × {bookingData.adults} Adult{bookingData.adults > 1 ? 's' : ''}<br />
                          {/* Product ID: {bookingData.productId || 'N/A'} <br /> */}
                          {/* Product Link: {bookingData.productLink
                            ? <Link href={bookingData.productLink} target="_blank">{bookingData.productLink}</Link>
                            : 'N/A'} <br /> */}
                          Payment Type: {bookingData.paymentType === 'advance' ? 'Advance' : 'Full'}<br />
                          Booking date: {bookingData.bookingDate}<br />
                        </td>
                        <td>₹{bookingData.paymentType === 'advance'
                          ? bookingData.advanceAmount
                          : bookingData.finalAmount}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="coupon" style={{ marginTop: '12px' }}>
                    Have a coupon?
                    <span
                      onClick={() => setShowCoupon(true)}
                      style={{ color: "#0E74FF", cursor: "pointer", marginLeft: "6px" }}
                    >
                      Click here to enter your code
                    </span>
                  </div>

                  {showCoupon && (
                    <div className="coupon-input-box" style={{ marginTop: '8px' }}>
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        style={{ padding: '8px', marginRight: '8px' }}
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="apply-btn"
                        style={{ padding: '8px 12px' }}
                      >
                        Apply
                      </button>
                      {couponMessage && (
                        <p
                          style={{
                            color: couponMessage.includes('success') ? 'green' : 'red',
                            marginTop: '8px'
                          }}
                        >
                          {couponMessage}
                        </p>
                      )}
                    </div>
                  )}

                </div>
              </div>
            )}
          </div>

          {/* ---------------- Payment Section ---------------- */}
          <div className="right-container">
            <h3>Payment</h3>
            <div className="card">
              <div className="payment-options">
                <input type="radio" checked readOnly />
                <label>Credit Card/Debit Card/NetBanking</label>
              </div>

              <p className="payment-info">
                Pay securely by Credit or Debit card or Internet Banking through Razorpay.
                <br />Your personal data will be used to process your order.
              </p>

              <button
                type="button"
                className="place-order"
                onClick={handlePayment}
              >
                Place order
              </button>
            </div>
          </div>

        </div>
      </form>
    </>
  );
}
