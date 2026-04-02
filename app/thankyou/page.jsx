'use client';

import { useEffect, useState } from 'react';
import './thankyou.css';
import Link from 'next/link';

export default function ThankYouPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('finalOrderData');
      if (stored) {
        const parsed = JSON.parse(stored);
        setData(parsed);
      }
    } catch (e) {
      console.error('Error parsing finalOrderData', e);
    }
  }, []);

  // If page loads without data
  if (!data) {
    return (
      <div className="thankyou-bg">
        <div
          className="thankyou-container"
          style={{ padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '8px' }}
        >
          <h2>No recent payment found.</h2>
          <p style={{ marginTop: '8px' }}>
            It looks like there is no latest booking information.
          </p>
          <Link href="/" style={{ color: '#0E74FF', marginTop: '12px', display: 'inline-block' }}>
            Go back to home
          </Link>
        </div>
      </div>
    );
  }

  // Safe helpers
  const safeNumber = (value, fallback = 0) => {
    const n = Number(value);
    return Number.isNaN(n) ? fallback : n;
  };

  // 🔥 Ensure real DB Order ID is shown properly
  const orderId = data.orderId ? `#${data.orderId}` : 'N/A';

  const email = data.email || 'N/A';
  const name = data.name || 'N/A';
  const phone = data.phone || 'N/A';
  const trekName = data.trekName || 'Trek';
  const bookingDate = data.bookingDate || 'N/A';
  const adults = data.adults || 1;
  const totalPaid = safeNumber(data.totalPaid).toFixed(2);
  const totalAmount = safeNumber(data.totalAmount).toFixed(2);
  const gstPaid = safeNumber(data.gst).toFixed(2);
  const paymentMethod = data.paymentMethod || 'Razorpay';

  let displayDate = 'N/A';
  try {
    if (data.date) {
      const d = new Date(data.date);
      if (!isNaN(d.getTime())) {
        displayDate = d.toLocaleDateString('en-GB');
      }
    }
  } catch {
    displayDate = 'N/A';
  }

  return (
    <div className="thankyou-bg">
      <div className="thankyou-container">
        
        {/* Success Message */}
        <div
          className="thankyou-success"
          style={{
            border: '2px solid #0bc90bff',
            background: '#fff',
            padding: '16px',
            marginBottom: '24px',
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          Thank you! Your payment was successful. We will contact you soon.
        </div>

        {/* Order Summary */}
        <div
          className="thankyou-order-summary"
          style={{
            background: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 8px #eee',
            border: '1px solid #eee',
            padding: '24px',
            marginBottom: '24px',
          }}
        >
          <table className="thankyou-table" style={{ width: '100%', fontSize: '15px' }}>
            <tbody>
              <tr>
                <td>Order Number:</td>
                <td>{orderId}</td>
              </tr>
              <tr>
                <td>Date:</td>
                <td>{displayDate}</td>
              </tr>
              <tr>
                <td>Email:</td>
                <td>{email}</td>
              </tr>
              <tr>
                <td>Payment Method:</td>
                <td>{paymentMethod}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Order / Trek Details */}
        <div
          className="thankyou-order-details"
          style={{
            background: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 8px #eee',
            border: '1px solid #eee',
            padding: '24px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              borderLeft: '4px solid #e74c3c',
              padding: '8px 12px',
              fontWeight: 'bold',
              marginBottom: '16px',
            }}
          >
            Booking Details
          </div>

          <table style={{ width: '100%', fontSize: '15px' }}>
            <tbody>
              <tr>
                <td>Trek Name:</td>
                <td>{trekName}</td>
              </tr>

              <tr>
                <td>Booking Date:</td>
                <td>{bookingDate}</td>
              </tr>

              <tr>
                <td>Travellers:</td>
                <td>{adults}</td>
              </tr>

              <tr>
                <td>Total Amount:</td>
                <td>₹{totalAmount}</td>
              </tr>
              
              <tr>
                <td>Total Paid:</td>
                <td style={{ color: '#e74c3c', fontWeight: 'bold' }}>₹{totalPaid}</td>
              </tr>

              <tr>
                <td>GST Paid:</td>
                <td>₹{gstPaid}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Billing Section */}
        <div
          className="thankyou-billing-address"
          style={{
            background: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 8px #eee',
            border: '1px solid #eee',
            padding: '24px',
          }}
        >
          <div
            style={{
              borderLeft: '4px solid #e74c3c',
              padding: '8px 12px',
              fontWeight: 'bold',
              marginBottom: '16px',
            }}
          >
            Billing Information
          </div>

          <p>{name}</p>
          <p>{phone}</p>
          <p>{email}</p>
        </div>
      </div>
    </div>
  );
}
