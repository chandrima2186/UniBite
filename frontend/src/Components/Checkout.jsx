
import { useState, useEffect } from "react";
import "./../Styles/Checkout.css";

function Checkout({ cartItems, token, onBack, onOrderComplete }) {
  const [formData, setFormData] = useState({
    role: "Student",
    name: "",
    institutionId: "",
    phone: "",
    location: "Classroom",
    locationDetails: "",
    pickupTime: "",
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [savedOrderId, setSavedOrderId] = useState(null);
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [orderStatus, setOrderStatus] = useState("pending");
  const [trackingError, setTrackingError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrorMessage("");
  };

  // PLACE ORDER
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting || cartItems.length === 0) return;

    if (!token) {
      setErrorMessage(
        "Your login session is missing. Please log in again."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customer_name: formData.name.trim(),
            institution_id: formData.institutionId.trim(),
            role: formData.role.toLowerCase(),
            phone: formData.phone.trim(),
            location: formData.location,
            location_details: formData.locationDetails.trim(),
            pickup_time: formData.pickupTime,
            items: cartItems.map((item) => ({
              food_id: Number(item.id),
              quantity: Number(item.quantity),
            })),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not place your order.");
      }

      setSavedOrderId(data.orderId);
      setOrderNumber(`CB-${data.orderId}`);
      setConfirmedTotal(Number(data.totalPrice));
      setOrderStatus("pending");
      setOrderPlaced(true);
    } catch (error) {
      console.error("Checkout error:", error);

      setErrorMessage(
        error.message === "Failed to fetch"
          ? "Cannot connect to the backend. Make sure your backend server is running on port 5000."
          : error.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // LIVE ORDER TRACKING
  useEffect(() => {
    if (!orderPlaced || !savedOrderId || !token) return;

    let intervalId;

    const fetchOrderStatus = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/orders/${savedOrderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not fetch order status."
          );
        }

        const currentStatus = data.order.status;

        setOrderStatus(currentStatus);
        setTrackingError("");

        if (
          currentStatus === "completed" ||
          currentStatus === "cancelled"
        ) {
          clearInterval(intervalId);
        }
      } catch (error) {
        console.error("Tracking error:", error);
        setTrackingError(error.message);
      }
    };

    fetchOrderStatus();
    intervalId = setInterval(fetchOrderStatus, 5000);

    return () => clearInterval(intervalId);
  }, [orderPlaced, savedOrderId, token]);

  // ORDER STATUS LABEL
  const getStatusLabel = (status) => {
    const statusLabels = {
      pending: "Order Received",
      preparing: "Preparing Your Food",
      ready: "Ready for Pickup",
      completed: "Order Completed",
      cancelled: "Order Cancelled",
    };

    return statusLabels[status] || status;
  };

  // ORDER CONFIRMATION PAGE
  if (orderPlaced) {
    return (
      <section className="checkout-section">
        <div className="checkout-card checkout-success">
          <div className="success-icon">✓</div>

          <p className="checkout-eyebrow">UNIBITE</p>
          <h2>Order Confirmation</h2>

          <p className="success-message">
            Thank you, {formData.name}! Your order has
            been saved successfully.
          </p>

          <div className="confirmation-details">
            <h3>Order Details</h3>

            <p><strong>Order ID:</strong> {orderNumber}</p>
            <p><strong>Role:</strong> {formData.role}</p>
            <p><strong>Phone:</strong> {formData.phone}</p>
            <p><strong>Location:</strong> {formData.location}</p>

            {formData.locationDetails && (
              <p>
                <strong>Location details:</strong>{" "}
                {formData.locationDetails}
              </p>
            )}

            <p>
              <strong>Pickup time:</strong> {formData.pickupTime}
            </p>

            <p className="confirmation-total">
              <strong>Total:</strong> ৳{confirmedTotal.toFixed(2)}
            </p>
          </div>

          <div className="tracking-card">
            <div className="tracking-heading">
              <span className="tracking-icon">↗</span>
              <div>
                <h3>Live Order Tracking</h3>
                <p>Stay updated on your food preparation.</p>
              </div>
            </div>

            <p className="tracking-label">CURRENT STATUS</p>

            <span className={`tracking-status status-${orderStatus}`}>
              <span className="status-dot"></span>
              {getStatusLabel(orderStatus)}
            </span>

            {orderStatus !== "completed" &&
              orderStatus !== "cancelled" && (
                <p className="tracking-hint">
                  <span className="tracking-pulse"></span>
                  Status automatically updates every 5 seconds.
                </p>
              )}

            {orderStatus === "completed" && (
              <p className="tracking-success">
                Your order has been completed. Thank you!
              </p>
            )}

            {orderStatus === "cancelled" && (
              <p className="tracking-cancelled">
                Your order has been cancelled.
              </p>
            )}

            {trackingError && (
              <p className="tracking-error" role="alert">
                Tracking update failed: {trackingError}
              </p>
            )}
          </div>

          <p className="checkout-note confirmation-note">
            Your order has been saved to the UniBite database.
          </p>

          <button
            type="button"
            className="checkout-primary-button"
            onClick={onOrderComplete}
          >
            Back to Menu <span>→</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-section" id="checkout">
      <div className="checkout-heading">
        <p className="checkout-eyebrow">UNIBITE · CHECKOUT</p>
        <h2>Complete Your Order</h2>
        <p>
          Just a few details before your favorite food is ready.
        </p>
      </div>

      <div className="checkout-layout">
        <form
          className="checkout-card checkout-form"
          onSubmit={handleSubmit}
        >
          <div className="checkout-card-heading">
            <span className="checkout-heading-icon">01</span>
            <div>
              <h3>Your Information</h3>
              <p>Tell us a little about yourself.</p>
            </div>
          </div>

          <div className="checkout-field">
            <label htmlFor="role">I am a *</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
            </select>
          </div>

          <div className="checkout-field">
            <label htmlFor="name">{formData.role} Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder={`Enter your ${formData.role.toLowerCase()} name`}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="institutionId">
              {formData.role === "Student"
                ? "Student ID *"
                : "Teacher / Employee ID *"}
            </label>
            <input
              id="institutionId"
              name="institutionId"
              type="text"
              placeholder={
                formData.role === "Student"
                  ? "Enter student ID"
                  : "Enter teacher or employee ID"
              }
              value={formData.institutionId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="phone">Phone Number *</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-section-divider"></div>

          <div className="checkout-card-heading">
            <span className="checkout-heading-icon">02</span>
            <div>
              <h3>Campus Location</h3>
              <p>Where should we find you?</p>
            </div>
          </div>

          <div className="checkout-field">
            <label htmlFor="location">Where are you currently? *</label>
            <select
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            >
              <option value="Classroom">Classroom</option>
              <option value="Library">Library</option>
              <option value="Teacher's Room">Teacher's Room</option>
              <option value="Canteen">Canteen</option>
              <option value="Other">Other campus location</option>
            </select>
          </div>

          <div className="checkout-field">
            <label htmlFor="locationDetails">
              Room / Building / Floor Details
              {formData.location === "Other" ? " *" : ""}
            </label>
            <input
              id="locationDetails"
              name="locationDetails"
              type="text"
              placeholder="e.g. Building A, Room 305"
              value={formData.locationDetails}
              onChange={handleChange}
              required={formData.location === "Other"}
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="pickupTime">Pickup Time *</label>
            <select
              id="pickupTime"
              name="pickupTime"
              value={formData.pickupTime}
              onChange={handleChange}
              required
            >
              <option value="">Choose pickup time</option>
              <option value="12:00 PM">12:00 PM</option>
              <option value="12:30 PM">12:30 PM</option>
              <option value="1:00 PM">1:00 PM</option>
              <option value="1:30 PM">1:30 PM</option>
              <option value="2:00 PM">2:00 PM</option>
              <option value="2:30 PM">2:30 PM</option>
              <option value="3:00 PM">3:00 PM</option>
            </select>

            <small>
              These are sample times; we can adjust them
              to your canteen's actual schedule.
            </small>
          </div>

          {errorMessage && (
            <p className="checkout-error" role="alert">
              <span>!</span>
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="checkout-primary-button"
            disabled={isSubmitting || cartItems.length === 0}
          >
            {isSubmitting
              ? "Placing Order..."
              : `Place Order · ৳${totalPrice}`}
            {!isSubmitting && <span>→</span>}
          </button>
        </form>

        <aside className="checkout-card order-summary-card">
          <div className="checkout-card-heading">
            <span className="checkout-heading-icon">03</span>
            <div>
              <h3>Order Summary</h3>
              <p>Here's what you're getting.</p>
            </div>
          </div>

          {cartItems.length === 0 ? (
            <p className="checkout-empty">Your cart is empty.</p>
          ) : (
            <div className="checkout-order-items">
              {cartItems.map((item) => (
                <div className="checkout-order-item" key={item.id}>
                  <span className="checkout-food-emoji">
                    {item.emoji}
                  </span>

                  <div className="checkout-food-details">
                    <strong>{item.name}</strong>
                    <small>৳{item.price} × {item.quantity}</small>
                  </div>

                  <strong className="checkout-item-price">
                    ৳{item.price * item.quantity}
                  </strong>
                </div>
              ))}
            </div>
          )}

          <div className="checkout-summary-divider"></div>

          <div className="checkout-price-row">
            <span>Total Items</span>
            <strong>{totalItems}</strong>
          </div>

          <div className="checkout-price-row checkout-grand-total">
            <span>Total Price</span>
            <strong>৳{totalPrice}</strong>
          </div>

          <div className="checkout-summary-tip">
            <span>✓</span>
            <p>
              Please review your food items and quantities
              before placing your order.
            </p>
          </div>
        </aside>
      </div>

      <button
        type="button"
        className="checkout-back-button"
        onClick={onBack}
      >
        ← Back to Cart
      </button>
    </section>
  );
}

export default Checkout;
