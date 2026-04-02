"use client";

import React, { useEffect, useState, useMemo } from "react";
import LogoutButton from "./LogoutButton";
import "./myaccount.css";
import Link from "next/link";

export default function MyAccountPage() {
  // Top-level state
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("dashboard");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);

  // Fetch user info
  useEffect(() => {
    fetch("/api/user")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.display_name) setDisplayName(data.display_name);
        if (data && data.user_login) setUsername(data.user_login);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  // When an order is selected from the Orders table
  const handleOrderSelected = (order) => {
    if (!order) return;
    setOrderDetails(order);
    setSelectedOrder(order.id || null);
    setActiveSection("order-details");
  };

  const renderedSection = useMemo(() => {
    switch (activeSection) {
      case "orders":
        return <OrdersContent onOrderSelected={handleOrderSelected} />;
      case "order-details":
        return (
          <OrderDetailsSection
            order={orderDetails}
            onBack={() => setActiveSection("orders")}
          />
        );
      case "downloads":
        return <DownloadsContent />;
      case "addresses":
        return <AddressesContent />;
      case "details":
        return <AccountDetailsContent />;
      default:
        return (
          <DashboardContent
            loading={loading}
            displayName={displayName}
            username={username}
            onGoToDetails={() => setActiveSection("details")}
          />
        );
    }
  }, [activeSection, loading, displayName, username, orderDetails]);

  return (
    <div className="my-account-container">
      <div className="my-account-sidebar">
        <nav>
          <button
            onClick={() => setActiveSection("dashboard")}
            className={`nav-item ${activeSection === "dashboard" ? "active" : ""
              }`}
          >
            <span className="icon">📊</span>
            Dashboard
          </button>

          <button
            onClick={() => setActiveSection("orders")}
            className={`nav-item ${activeSection === "orders" ? "active" : ""}`}
          >
            <span className="icon">📦</span>
            Orders
          </button>

          <button
            onClick={() => setActiveSection("downloads")}
            className={`nav-item ${activeSection === "downloads" ? "active" : ""
              }`}
          >
            <span className="icon">⬇️</span>
            Downloads
          </button>

          <button
            onClick={() => setActiveSection("addresses")}
            className={`nav-item ${activeSection === "addresses" ? "active" : ""
              }`}
          >
            <span className="icon">📍</span>
            Addresses
          </button>

          <button
            onClick={() => setActiveSection("details")}
            className={`nav-item ${activeSection === "details" ? "active" : ""
              }`}
          >
            <span className="icon">👤</span>
            Account details
          </button>

          <LogoutButton />
        </nav>
      </div>

      <div className="my-account-content">{renderedSection}</div>
    </div>
  );
}

/* ---------------------------
   Dashboard content
   --------------------------- */

function DashboardContent({ loading, displayName, username, onGoToDetails }) {
  return (
    <>
      <div className="welcome-section">
        {loading ? (
          <h1>Loading...</h1>
        ) : (
          <h1>
            Hello {displayName || username} (not {displayName || username}? ){" "}
            <LogoutButton />
          </h1>
        )}
        <p>
          From your account dashboard you can view your recent orders, manage
          your shipping and billing addresses, and edit your password and
          account details.
        </p>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Account Details</h3>
          <div className="card-content">
            <p>Manage your account details and password</p>
            <button onClick={onGoToDetails} className="edit-link">
              Edit →
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------------------
   Orders content
   --------------------------- */

function OrdersContent({ onOrderSelected }) {
  return <OrdersTable onOrderSelected={onOrderSelected} />;
}

function OrdersTable({ onOrderSelected }) {
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const ordersPerPage = 10;

  useEffect(() => {
    setOrdersLoading(true);
    fetch("/api/user/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setOrdersError(data.error);
        else setOrders(data.orders || []);
      })
      .catch(() => setOrdersError("Failed to fetch orders"))
      .finally(() => setOrdersLoading(false));
  }, []);

  // Pay button click: store full order to localStorage and redirect
  const handlePayClick = async (orderId) => {
    try {
      const res = await fetch(`/api/user/orders/${orderId}`);
      const data = await res.json();
      const fullOrder = data.order || data;

      if (!fullOrder) {
        alert("Unable to load order details.");
        return;
      }

      localStorage.setItem("order_to_pay", JSON.stringify(fullOrder));
      window.location.href = "/my-account/order-pay";
    } catch (error) {
      console.error("Payment order fetch failed", error);
    }
  };

  // Open order details section
  const handleToggleDetails = async (orderId) => {
    setDetailsLoading(true);
    try {
      const res = await fetch(`/api/user/orders/${orderId}`);
      const data = await res.json();
      const order = data.order || data;

      if (order && Object.keys(order).length > 0) {
        onOrderSelected(order);
      }
    } catch (e) {
      console.error("Failed to fetch order details", e);
    } finally {
      setDetailsLoading(false);
    }
  };

  if (ordersLoading) {
    return (
      <div className="section-content">
        <p>Loading orders...</p>
      </div>
    );
  }

  if (ordersError) {
    return (
      <div className="section-content">
        <p style={{ color: "red" }}>{ordersError}</p>
      </div>
    );
  }

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(orders.length / ordersPerPage));
  const startIndex = (currentPage - 1) * ordersPerPage;
  const currentOrders = orders.slice(startIndex, startIndex + ordersPerPage);
  // console.log(currentOrders)
 return (
  <div className="section-content">
    <h2>Your Orders</h2>

    <div className="dashboard-card" style={{ overflowX: "auto" }}>
      <table
        className="orders-table"
        style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}
      >
        <thead>
          <tr style={{ background: "#f8f9fa" }}>
            <th style={{ padding: "18px 10px", textAlign: "left" }}>Order</th>
            <th style={{ padding: "18px 10px", textAlign: "left" }}>Date</th>
            <th style={{ padding: "18px 10px", textAlign: "left" }}>Status</th>
            <th style={{ padding: "18px 10px", textAlign: "left" }}>Total</th>
            <th style={{ padding: "18px 10px", textAlign: "left" }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {currentOrders.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: "center", padding: "2rem" }}>
                No orders found.
              </td>
            </tr>
          ) : (
            currentOrders.map((order) => (
              <React.Fragment key={order.id}>
                <tr style={{ borderBottom: "1px solid #eee" }}>
                  <td>
                    <span
                      style={{
                        color: "#e82b44",
                        fontWeight: 600,
                        textDecoration: "underline",
                        cursor: "pointer",
                      }}
                      onClick={() => handleToggleDetails(order.id)}
                    >
                      #{order.id}
                    </span>
                  </td>

                  <td>{order.date}</td>
                  <td>{order.status}</td>

                  <td>
                    <span style={{ fontWeight: 600 }}>₹{order.total}</span> for{" "}
                    {order.items} {order.items > 1 ? "People" : "Person"}
                  </td>

                  <td>
                    {(order.status === "Partial-Paid" ||
                      order.status === "Pending") && (
                      <button
                        className="edit-link"
                        style={{ marginRight: "0.5rem" }}
                        onClick={() => handlePayClick(order.id)}
                      >
                        Pay
                      </button>
                    )}

                    <button
                      className="edit-link"
                      onClick={() => handleToggleDetails(order.id)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              </React.Fragment>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.5rem",
            marginTop: "1rem",
            padding: "0.5rem",
          }}
        >
          <button
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="edit-link"
            style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            ← Previous
          </button>

          <span style={{ padding: "0.5rem" }}>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={currentPage === totalPages}
            className="edit-link"
            style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  </div>
);

}

/* ---------------------------
   Downloads & Addresses
   --------------------------- */

const DownloadsContent = () => (
  <div className="section-content">
    <h2>Your Downloads</h2>
    <div className="dashboard-card">
      <div className="card-content">
        <p>No downloads are available yet.</p>
      </div>
    </div>
  </div>
);

function AddressesContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch('/api/user')
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;
        if (data && !data.error) setUser(data);
      })
      .catch(() => {})
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  const billing = {
    firstName: user?.billing_first_name || (user?.meta && user.meta.billing_first_name) || '',
    lastName: user?.billing_last_name || (user?.meta && user.meta.billing_last_name) || '',
    phone: user?.billing_phone || (user?.meta && user.meta.billing_phone) || '',
    email: user?.billing_email || user?.user_email || (user?.meta && user.meta.billing_email) || '',
    address1: user?.billing_address_1 || (user?.meta && user.meta.billing_address_1) || '',
    address2: user?.billing_address_2 || (user?.meta && user.meta.billing_address_2) || '',
    city: user?.billing_city || (user?.meta && user.meta.billing_city) || '',
    postcode: user?.billing_postcode || (user?.meta && user.meta.billing_postcode) || '',
    country: user?.billing_country || (user?.meta && user.meta.billing_country) || '',
    state: user?.billing_state || (user?.meta && user.meta.billing_state) || '',
  };

  const shipping = {
    firstName: user?.shipping_first_name || (user?.meta && user.meta.shipping_first_name) || '',
    lastName: user?.shipping_last_name || (user?.meta && user.meta.shipping_last_name) || '',
    phone: user?.shipping_phone || (user?.meta && user.meta.shipping_phone) || '',
    email: user?.shipping_email || (user?.meta && user.meta.shipping_email) || '',
    address1: user?.shipping_address_1 || (user?.meta && user.meta.shipping_address_1) || '',
    address2: user?.shipping_address_2 || (user?.meta && user.meta.shipping_address_2) || '',
    city: user?.shipping_city || (user?.meta && user.meta.shipping_city) || '',
    postcode: user?.shipping_postcode || (user?.meta && user.meta.shipping_postcode) || '',
    country: user?.shipping_country || (user?.meta && user.meta.shipping_country) || '',
    state: user?.shipping_state || (user?.meta && user.meta.shipping_state) || '',
  };

  const formatAddress = (addr) => {
    const lines = [];
    const name = (addr.firstName || addr.lastName) ? `${addr.firstName} ${addr.lastName}`.trim() : '';
    if (name) lines.push(name);
    if (addr.address1) lines.push(addr.address1);
    if (addr.address2) lines.push(addr.address2);
    const cityLine = [addr.city, addr.state, addr.postcode].filter(Boolean).join(', ');
    if (cityLine) lines.push(cityLine);
    const countryLine = addr.country || '';
    if (countryLine) lines.push(countryLine);
    if (addr.phone) lines.push(`Phone: ${addr.phone}`);
    if (addr.email) lines.push(`Email: ${addr.email}`);
    return lines.length ? lines.map((l, i) => <div key={i}>{l}</div>) : <em>No address provided</em>;
  };

  return (
    <div className="section-content">
      <h2>Your Addresses</h2>
      <div className="dashboard-card addresses">
        <div className="addresses-grid">
          <div className="address-column">
            <h4>Billing address</h4>
            <div className="address-form">
              {loading ? <p>Loading...</p> : formatAddress(billing)}
            </div>
          </div>
          <div className="address-column">
            <h4>Shipping address</h4>
            <div className="address-form">
              {loading ? <p>Loading...</p> : formatAddress(shipping)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------
   Account details
   --------------------------- */

function AccountDetails() {
  const [user, setUser] = useState(null);
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    user_login: "",
    display_name: "",
    user_nicename: "",
    user_email: "",
  });

  const [editSuccess, setEditSuccess] = useState("");
  const [editError, setEditError] = useState("");
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoadingAccount(true);
    fetch("/api/user")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else {
          setUser(data);
          setEditForm({
            user_login: data.user_login || "",
            display_name: data.display_name || "",
            user_nicename: data.user_nicename || "",
            user_email: data.user_email || "",
          });
        }
      })
      .catch(() => setError("Failed to fetch user info"))
      .finally(() => setLoadingAccount(false));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError("");
    setEditSuccess("");

    try {
      const res = await fetch("/api/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const data = await res.json();

      if (data.success) {
        setEditSuccess("Details updated successfully");
        setEditMode(false);
        setUser({ ...user, ...editForm });
      } else {
        setEditError(data.error || "Failed to update details");
      }
    } catch {
      setEditError("Failed to update details");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setPwError("All fields are required");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setPwError("New passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const cookies = document.cookie.split("; ").reduce((acc, cookie) => {
        const [name, value] = cookie.split("=");
        acc[name] = value;
        return acc;
      }, {});

      const userId = cookies["user_id"];

      if (!userId) {
        setPwError("User not logged in or cookie missing");
        return;
      }

      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: userId,
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setPwSuccess("Password changed successfully");
        setForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        setPwError(data.error || "Failed to change password");
      }
    } catch {
      setPwError("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  if (loadingAccount) {
    return (
      <div className="section-content">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="section-content">
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="section-content">
      <h2>Account Details</h2>
      <div className="dashboard-card">
        <div className="card-content">
          {editMode ? (
            <form onSubmit={handleEditSubmit} className="edit-details-form">
              <h3>Edit Details</h3>

              <div>
                <label>Username (cannot be changed)</label>
                <br />
                <input
                  type="text"
                  name="user_login"
                  value={editForm.user_login}
                  disabled
                  style={{ backgroundColor: "#f3f4f6" }}
                />
              </div>

              <div>
                <label>Display Name</label>
                <br />
                <input
                  type="text"
                  name="display_name"
                  value={editForm.display_name}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div>
                <label>Nicename</label>
                <br />
                <input
                  type="text"
                  name="user_nicename"
                  value={editForm.user_nicename}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div>
                <label>Email</label>
                <br />
                <input
                  type="email"
                  name="user_email"
                  value={editForm.user_email}
                  onChange={handleEditChange}
                  required
                />
              </div>

              {editError && (
                <div style={{ color: "red", marginTop: "1rem" }}>
                  {editError}
                </div>
              )}

              {editSuccess && (
                <div style={{ color: "green", marginTop: "1rem" }}>
                  {editSuccess}
                </div>
              )}

              <button
                type="submit"
                className="browse-button"
                style={{ marginTop: "1rem" }}
              >
                Save Changes
              </button>

              <button
                type="button"
                className="edit-link"
                style={{ marginLeft: "1rem" }}
                onClick={() => setEditMode(false)}
              >
                Cancel
              </button>
            </form>
          ) : (
            <>
              <div className="user-details">
                <div>
                  <strong>Username:</strong> {user?.user_login}
                </div>
                <div>
                  <strong>Display Name:</strong> {user?.display_name}
                </div>
                <div>
                  <strong>Nicename:</strong> {user?.user_nicename}
                </div>
                <div>
                  <strong>Email:</strong> {user?.user_email}
                </div>
              </div>

              <button
                className="edit-link"
                style={{ marginTop: "1rem" }}
                onClick={() => setEditMode(true)}
              >
                Edit Details
              </button>

              {editSuccess && (
                <div style={{ color: "green", marginTop: "1rem" }}>
                  {editSuccess}
                </div>
              )}
            </>
          )}

          <hr style={{ margin: "1.5rem 0" }} />

          <form onSubmit={handlePasswordChange} className="password-form">
            <h3>Change Password</h3>

            <div>
              <label>Current Password</label>
              <br />
              <input
                type="password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>New Password</label>
              <br />
              <input
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Confirm New Password</label>
              <br />
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            {pwError && (
              <div style={{ color: "red", marginTop: "1rem" }}>{pwError}</div>
            )}

            {pwSuccess && (
              <div style={{ color: "green", marginTop: "1rem" }}>
                {pwSuccess}
              </div>
            )}

            <button className="browse-button" disabled={loading}>
              {loading ? <span className="loader"></span> : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const AccountDetailsContent = () => <AccountDetails />;

/* ---------------------------
   Order details section
   --------------------------- */

function OrderDetailsSection({ order, onBack }) {
  if (!order || Object.keys(order).length === 0) {
    return (
      <div className="order-container">
        <p className="no-order">No order details found.</p>
        <button className="back-button" onClick={onBack}>
          ← Back to Orders
        </button>
      </div>
    );
  }

  const items = order.items || [];
  const isFullyPaid = !!order.fullyPaid;

  const subtotal = Number(order.total || 0);
  const taxAmount = Number(order.taxAmount || 0);
  const finalPaidAmount = Number(order.finalPaidAmount || subtotal + taxAmount);
  const remainingPayment = Number(order.remainingPayment || 0);
  const advancePayment = Number(order.advancePayment || 0);
  // Try to fetch user meta (billing info saved on the user) to use as fallback
  const [userBillingMeta, setUserBillingMeta] = useState(null);
  useEffect(() => {
    let mounted = true;
    fetch('/api/user')
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;
        setUserBillingMeta(data || null);
      })
      .catch(() => {})
    return () => {
      mounted = false;
    };
  }, []);

  // Compose billing data preferring order.billing, then order.* billing fields, then user meta
  const billing = {
    firstName:
      order.billing?.firstName || order.billing_first_name || (userBillingMeta && (userBillingMeta.billing_first_name || (userBillingMeta.meta && userBillingMeta.meta.billing_first_name))) || '',
    lastName:
      order.billing?.lastName || order.billing_last_name || (userBillingMeta && (userBillingMeta.billing_last_name || (userBillingMeta.meta && userBillingMeta.meta.billing_last_name))) || '',
    phone:
      order.billing?.phone || order.billing_phone || (userBillingMeta && (userBillingMeta.billing_phone || (userBillingMeta.meta && userBillingMeta.meta.billing_phone))) || '',
    email:
      order.billing?.email || order.billing_email || (userBillingMeta && (userBillingMeta.billing_email || userBillingMeta.user_email || (userBillingMeta.meta && userBillingMeta.meta.billing_email))) || '',
    address:
      order.billing?.address || order.billing_address_1 || (userBillingMeta && (userBillingMeta.billing_address_1 || (userBillingMeta.meta && userBillingMeta.meta.billing_address_1))) || '',
  };

  return (
    <div className="order-container space-y">
      <button className="back-button mb" onClick={onBack}>
        ← Back to Orders
      </button>

      <div className="order-summary">
        <p>
          Order #{order.id} was placed on{" "}
          <strong>
            {new Date(order.date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </strong>{" "}
          and is currently <strong>{order.status}</strong>
        </p>

        <h2 className="order-title">Order Details</h2>
      </div>

      {items.length > 0 && (
        <div className="order-items">
          <table className="items-table">
            <thead>
              <tr>
                <th colSpan="2">Product</th>
                <th>Price</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, i) => (
                <React.Fragment key={i}>
                  <tr>
                    <td colSpan="2">
                      <strong>
                        {item.name} x {item.qty || item.quantity}
                      </strong>

                      <div style={{ fontSize: "0.95em", color: "#555" }}>
                        {item.bookingDate && (
                          <div>Booking Date: {item.bookingDate}</div>
                        )}

                        {item.package && <div>Package: {item.package}</div>}

                        {item.paymentType && (
                          <div>Payment Type: {item.paymentType}</div>
                        )}

                        {advancePayment > 0 && (
                          <div>Advance Payment: ₹{advancePayment.toLocaleString()}</div>
                        )}

                        {!isFullyPaid && remainingPayment > 0 && (
                          <div>Remaining Payment: ₹{remainingPayment.toLocaleString()}</div>
                        )}

                        {isFullyPaid && (
                          <>


                            <div style={{ marginTop: "6px", fontWeight: "bold" }}>
                              Summary:
                            </div>

                            <div>
                              Total Paid: ₹
                              {finalPaidAmount.toLocaleString("en-IN")}
                            </div>

                            <div>Remaining: ₹0</div>
                            <div
                              style={{
                                color: "green",
                                fontWeight: "bold",
                                marginTop: "4px",
                              }}
                            >
                              Payment Status: Paid
                            </div>
                          </>
                        )}
                      </div>
                    </td>

                    {/* SHOW ITEM PRICE */}
                    <td>₹{Number(item.total).toLocaleString()}</td>
                  </tr>

                  {/* Subtotal */}
                  <tr style={{ fontWeight: "bold", color: "#6d6d6d" }}>
                    <td colSpan="2">Subtotal</td>
                    <td>₹{subtotal.toLocaleString("en-IN")}</td>
                  </tr>

                  {/* TAX */}
                  <tr style={{ fontWeight: "bold", color: "#6d6d6d" }}>
                    <td colSpan="2">5% GST</td>
                    <td>₹{taxAmount.toLocaleString("en-IN")}</td>
                  </tr>

                  {/* PAYMENT METHOD */}
                  <tr style={{ fontWeight: "bold", color: "#6d6d6d" }}>
                    <td colSpan="2">Payment Method</td>
                    <td>{order.paymentMethod || "N/A"}</td>
                  </tr>

                  {/* FINAL TOTAL — FIXED */}
                  <tr style={{ fontWeight: "bold", color: "#6d6d6d" }}>
                    <td colSpan="2">Total</td>
                    <td>
                      ₹
                      {(
                        isFullyPaid
                          ? finalPaidAmount
                          : order.paymentType === "deposit"
                            ? advancePayment
                            : subtotal + taxAmount
                      ).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {/* BILLING SECTION */}
          <div className="billing-info">
            <h3 className="section-title">Billing address</h3>

            <p>
              {(billing.firstName || billing.lastName) ? (
                <>
                  {billing.firstName} {billing.lastName}
                  <br />
                </>
              ) : null}

              {billing.phone ? (
                <>
                  {billing.phone}
                  <br />
                </>
              ) : null}

              {billing.email ? (
                <>
                  {billing.email}
                  <br />
                </>
              ) : null}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

