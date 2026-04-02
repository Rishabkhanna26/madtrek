"use client";
import { useState, useEffect } from "react";
import "./payment.css";

export default function BookingPopup({ pack, data, onClose = () => {} }) {
  const [today, setToday] = useState("");
  const [selectedPackage, setSelectedPackage] = useState("");

  // Safe package data stored in state
  const [packageData, setPackageData] = useState({
    price: data?.price ?? 0,
    title: data?.package ?? "",
  });

  useEffect(() => {
    const date = new Date();
    const formatted = date.toISOString().split("T")[0];
    setToday(formatted);
  }, []);

  const [showPopup, setShowPopup] = useState(true);
  const handleClose = () => {
    setShowPopup(false);
    onClose();
  };
  if (!showPopup) return null;

  const price = packageData.price;
  const adprice = data?.advance ?? 500;

  const [paymentType, setPaymentType] = useState("advance");
  const [adults, setAdults] = useState(1);

  const totalAmount = price * adults;
  const totalAdvance = adprice * adults;

  return (
    <div className="popup-overlay">
      <div className="popup-container">
        <button className="popup-close" onClick={handleClose}>
          ×
        </button>

        {/* LEFT */}
        <div className="left-container">
          <h2>Booking Details</h2>

          {pack && pack.length > 0 && (
            <>
              <h3>Select Package</h3>

              {pack.map((p) => {
                const details = p.description
                  ?.replace(/<br\s*\/?>/gi, "\n")
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);

                const isSelected = selectedPackage === p.ID;

                return (
                  <div key={p.ID} className="package_details trek_package_single">
                    <div className="title">
                      <label>
                        <input
                          type="radio"
                          name="package"
                          className="tour-package-single"
                          value={p.ID}
                          checked={isSelected}
                          onChange={() => {
                            setSelectedPackage(p.ID);

                            // 💚 SAFE STATE UPDATE (NO PROP MUTATION)
                            setPackageData({
                              price: p.price,
                              title: p.title,
                            });
                          }}
                        />
                        {p.title}
                      </label>

                      <div className="package_price">
                        <h3 className="price">₹{p.price}</h3>
                        <span>Per Adult</span>
                      </div>
                    </div>

                    {/* Show description when selected */}
                    {isSelected && (
                      <div className="package_description">
                        <ul>
                          {details.map((line, i) => (
                            <li key={i}>{line.replace(/^-/, "").trim()}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          <h4>Price</h4>
          <span>
            <h2>₹{price}</h2>
          </span>

          <h3>Date</h3>
          <input
            required
            className="guest-date"
            type="date"
            name="date"
            min={today}
            id="guest-date"
          />

          <h4>Guest</h4>
          <select
            className="guest-select"
            value={adults}
            onChange={(e) => setAdults(Number(e.target.value))}
          >
            {Array.from({ length: 50 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1} Adult
              </option>
            ))}
          </select>
        </div>

        {/* RIGHT */}
        <div className="right-container">
          <h2>Select Payment Option</h2>

          <div className="payment-options">
            <label>
              <input
                type="radio"
                name="paymentType"
                value="advance"
                checked={paymentType === "advance"}
                onChange={() => setPaymentType("advance")}
              />
              Advance Payment (₹{totalAdvance})
            </label>

            <label>
              <input
                type="radio"
                name="paymentType"
                value="full"
                checked={paymentType === "full"}
                onChange={() => setPaymentType("full")}
              />
              Full Payment (₹{totalAmount})
            </label>
          </div>

          {/* PRICE BREAKDOWN */}
          <div className="price-breakdown">
            <div className="price-item">
              <span className="name">Adult(s)</span>
              <span className="value">{adults}</span>
            </div>

            {paymentType === "advance" && (
              <div className="price-item">
                <span className="name">Remaining Payment</span>
                <span className="value">
                  <h2>₹{totalAmount - totalAdvance}</h2>
                </span>
              </div>
            )}

            <div className="price-item">
              <span className="name">Total Price</span>
              <span className="value">
                <h2>
                  ₹{paymentType === "advance" ? totalAdvance : totalAmount}
                </h2>
              </span>
            </div>
          </div>

          {/* CONFIRM BUTTON */}
          <div className="confirm-payment-wrapper">
            <button
              className="confirm-payment"
              type="button"
              onClick={() => {
                const dateValue =
                  document.querySelector(".guest-date")?.value;

                if (!dateValue) {
                  alert("Please select a date before booking.");
                  return;
                }

                const bookingData = {
                  trekName: data?.trekName || data?.name || "Trek",
                  productId: data?.id || "",
                  productLink: data?.link || "",

                  paymentType,
                  advanceAmount: totalAdvance,
                  remainingAmount:
                    paymentType === "advance"
                      ? totalAmount - totalAdvance
                      : 0,

                  totalAmount,
                  finalAmount:
                    paymentType === "advance"
                      ? totalAdvance
                      : totalAmount,

                  subtotal: totalAmount,
                  gst: totalAmount * 0.05,

                  adults,
                  bookingDate: dateValue,

                  package: packageData.title,
                  packageId: selectedPackage,
                  packagePrice: packageData.price,
                };

                localStorage.setItem(
                  "bookingData",
                  JSON.stringify(bookingData)
                );

                window.location.href =
                  "/product/trek-components/checkout";
              }}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
