
import { useEffect, useState } from "react";
import "../Styles/AdminDashboard.css";

const API_URL = "http://localhost:5000/api/admin";
const FOOD_API_URL = "http://localhost:5000/api/foods";

const emptyFood = {
  name: "",
  description: "",
  price: "",
  category: "Fast Food",
  image_url: "",
};

const foodCategories = ["Fast Food", "Snacks", "Main Course", "Drinks"];

function AdminDashboard({ currentUser, token }) {
  const [dashboard, setDashboard] = useState(null);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("unibite-admin-theme") === "dark";
  });

  useEffect(() => {
    localStorage.setItem("unibite-admin-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [error, setError] = useState("");
  const [foodError, setFoodError] = useState("");
  const [foodMessage, setFoodMessage] = useState("");

  const [foodForm, setFoodForm] = useState(emptyFood);
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [savingFood, setSavingFood] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [orderSearchTerm, setOrderSearchTerm] = useState("");
  const [selectedOrderStatus, setSelectedOrderStatus] = useState("All");

  // Sales Report
  const [salesReport, setSalesReport] = useState(null);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState("");

  // Order Details Popup
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Load dashboard and orders
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const headers = { Authorization: `Bearer ${token}` };

      const [statsResponse, ordersResponse] = await Promise.all([
        fetch(`${API_URL}/dashboard`, { headers }),
        fetch(`${API_URL}/orders`, { headers }),
      ]);

      const statsData = await statsResponse.json();
      const ordersData = await ordersResponse.json();

      if (!statsResponse.ok || !statsData.success) {
        throw new Error(statsData.message || "Could not load dashboard.");
      }

      if (!ordersResponse.ok || !ordersData.success) {
        throw new Error(ordersData.message || "Could not load orders.");
      }

      setDashboard(statsData.dashboard);
      setOrders(ordersData.orders);
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Load Sales Report
  const loadSalesReport = async () => {
    try {
      setSalesLoading(true);
      setSalesError("");

      const response = await fetch(`${API_URL}/sales-report`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load sales report.");
      }

      setSalesReport(data.report);
    } catch (error) {
      setSalesError(error.message || "Could not load sales report.");
    } finally {
      setSalesLoading(false);
    }
  };

  // Load foods
  const loadAdminFoods = async () => {
    try {
      setFoodsLoading(true);
      setFoodError("");

      const response = await fetch(`${FOOD_API_URL}/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load foods.");
      }

      setFoods(data.foods);
    } catch (error) {
      setFoodError(error.message || "Could not load food menu.");
    } finally {
      setFoodsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    loadAdminFoods();
    loadSalesReport();
  }, [token]);

  // Scroll to dashboard sections
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // View order details
  const viewOrderDetails = async (orderId) => {
    try {
      setSelectedOrder(orderId);
      setOrderDetails(null);
      setDetailsError("");
      setDetailsLoading(true);

      const response = await fetch(`${API_URL}/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load order details.");
      }

      setOrderDetails({
        order: data.order,
        items: data.items,
      });
    } catch (error) {
      setDetailsError(error.message || "Could not load order details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeOrderDetails = () => {
    setSelectedOrder(null);
    setOrderDetails(null);
    setDetailsError("");
  };

  // Update order status
  const updateStatus = async (orderId, status) => {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Status update failed.");
      }

      alert("Order status updated successfully!");

      await Promise.all([loadDashboard(), loadSalesReport()]);

      if (selectedOrder === orderId) {
        await viewOrderDetails(orderId);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  // Food form input
  const handleFoodInput = (event) => {
    const { name, value } = event.target;

    setFoodForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetFoodForm = () => {
    setFoodForm(emptyFood);
    setEditingFoodId(null);
  };

  // Add or update food
  const handleFoodSubmit = async (event) => {
    event.preventDefault();

    try {
      setSavingFood(true);
      setFoodError("");
      setFoodMessage("");

      const isEditing = editingFoodId !== null;

      const url = isEditing
        ? `${FOOD_API_URL}/admin/${editingFoodId}`
        : `${FOOD_API_URL}/admin`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: foodForm.name.trim(),
          description: foodForm.description.trim(),
          price: Number(foodForm.price),
          category: foodForm.category,
          image_url: foodForm.image_url.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save food.");
      }

      setFoodMessage(
        isEditing
          ? "Food updated successfully!"
          : "New food added successfully!"
      );

      resetFoodForm();
      await loadAdminFoods();
      await loadDashboard();
    } catch (error) {
      setFoodError(error.message || "Food save failed.");
    } finally {
      setSavingFood(false);
    }
  };

  // Edit food
  const handleEditFood = (food) => {
    setFoodForm({
      name: food.name || "",
      description: food.description || "",
      price: food.price ?? "",
      category: food.category || "Fast Food",
      image_url: food.image_url || "",
    });

    setEditingFoodId(food.id);
    setFoodMessage("");
    setFoodError("");

    document.getElementById("admin-food-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Toggle food availability
  const handleAvailability = async (food) => {
    try {
      setFoodError("");
      setFoodMessage("");

      const newAvailability =
        Number(food.is_available) === 1 ? 0 : 1;

      const response = await fetch(
        `${FOOD_API_URL}/admin/${food.id}/availability`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            is_available: newAvailability,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Availability update failed.");
      }

      setFoodMessage(
        `${food.name} is now ${
          newAvailability === 1 ? "Available" : "Unavailable"
        }.`
      );

      await loadAdminFoods();
      await loadDashboard();
    } catch (error) {
      setFoodError(error.message || "Availability update failed.");
    }
  };

  // Delete food (soft delete)
  const handleDeleteFood = async (food) => {
    const confirmed = window.confirm(
      `Are you sure you want to make "${food.name}" unavailable?`
    );

    if (!confirmed) return;

    try {
      setFoodError("");
      setFoodMessage("");

      const response = await fetch(`${FOOD_API_URL}/admin/${food.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete food.");
      }

      setFoodMessage(`${food.name} removed from the available menu.`);
      await loadAdminFoods();
      await loadDashboard();
    } catch (error) {
      setFoodError(error.message || "Food delete failed.");
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading Admin Dashboard...</div>;
  }

  if (error) {
    return (
      <div className="admin-error">
        <h3>Could not load Admin Dashboard</h3>
        <p>{error}</p>
        <button onClick={loadDashboard}>Try Again</button>
      </div>
    );
  }

  // Food filtering
  const filteredFoods = foods.filter((food) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      (food.name || "").toLowerCase().includes(search) ||
      (food.description || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" || food.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const availableFoods = filteredFoods.filter(
    (food) => Number(food.is_available) === 1
  );

  const unavailableFoods = filteredFoods.filter(
    (food) => Number(food.is_available) === 0
  );

  // Order filtering
  const filteredOrders = orders.filter((order) => {
    const search = orderSearchTerm.trim().toLowerCase();

    const matchesSearch =
      String(order.id).includes(search) ||
      (order.customer_name || "").toLowerCase().includes(search) ||
      (order.role || "").toLowerCase().includes(search);

    const matchesStatus =
      selectedOrderStatus === "All" ||
      order.status === selectedOrderStatus;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    { title: "Total Users", value: dashboard.totalUsers },
    { title: "Total Foods", value: dashboard.totalFoods },
    { title: "Available Foods", value: dashboard.availableFoods },
    { title: "Unavailable Foods", value: dashboard.unavailableFoods },
    { title: "Total Orders", value: dashboard.totalOrders },
    { title: "Pending Orders", value: dashboard.pendingOrders },
    { title: "Preparing Orders", value: dashboard.preparingOrders },
    { title: "Ready Orders", value: dashboard.readyOrders },
    { title: "Completed Orders", value: dashboard.completedOrders },
    { title: "Cancelled Orders", value: dashboard.cancelledOrders },
    {
      title: "Total Sales",
      value: `à§³${Number(dashboard.totalSales).toFixed(2)}`,
    },
  ];

  const dailySales = salesReport?.dailySales || [];
  const maxDailySales = Math.max(
    ...dailySales.map((item) => Number(item.totalSales)),
    0
  );

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return String(date);

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Reusable food table
  const renderFoodTable = (foodList, isAvailable) => {
    if (foodList.length === 0) {
      return (
        <p className="admin-food-empty">
          No {isAvailable ? "available" : "unavailable"} foods found.
        </p>
      );
    }

    return (
      <div className="admin-food-table-wrapper">
        <table className="admin-food-table">
          <thead>
            <tr>
              <th>Food</th>
              <th>Category</th>
              <th>Price</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {foodList.map((food) => (
              <tr key={food.id}>
                <td>
                  <div className="admin-food-name">
                    {food.image_url ? (
                      <img
                        src={food.image_url}
                        alt={food.name}
                        className="admin-food-thumbnail"
                      />
                    ) : (
                      <div className="admin-food-no-image">No Image</div>
                    )}

                    <div>
                      <strong>{food.name}</strong>
                      {food.description && <small>{food.description}</small>}
                    </div>
                  </div>
                </td>

                <td>{food.category || "Other"}</td>
                <td>à§³{Number(food.price).toFixed(2)}</td>

                <td>
                  <button
                    type="button"
                    className={
                      isAvailable
                        ? "admin-availability available"
                        : "admin-availability unavailable"
                    }
                    onClick={() => handleAvailability(food)}
                  >
                    {isAvailable ? "Available" : "Unavailable"}
                  </button>
                </td>

                <td>
                  <div className="admin-food-actions">
                    <button
                      type="button"
                      className="admin-food-edit"
                      onClick={() => handleEditFood(food)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-food-delete"
                      onClick={() => handleDeleteFood(food)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <main className={`admin-dashboard ${isDarkMode ? "admin-dark" : "admin-light"}`}>
      <style>{`
        html {
          scroll-behavior: smooth;
        }

        .admin-quick-nav {
          position: sticky;
          top: 75px;
          z-index: 90;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          padding: 14px 18px;
          margin: 15px 0 25px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.07);
        }

        .admin-quick-nav button {
          border: none;
          cursor: pointer;
          padding: 10px 17px;
          border-radius: 8px;
          background: #f1f5f9;
          color: #1e293b;
          font-size: 14px;
          font-weight: 600;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .admin-quick-nav button:hover {
          background: #2563eb;
          color: #ffffff;
        }

        #admin-overview,
        #admin-sales-report,
        #admin-available-foods,
        #admin-orders {
          scroll-margin-top: 155px;
        }

        @media (max-width: 600px) {
          .admin-quick-nav {
            top: 65px;
            gap: 7px;
            padding: 10px;
          }

          .admin-quick-nav button {
            padding: 9px 11px;
            font-size: 12px;
          }
        }
      `}</style>

      {/* Dashboard Heading */}
      <section className="admin-heading">
        <div>
          <p className="admin-eyebrow">UniBite ADMIN PANEL</p>
          <h1>Welcome, {currentUser.name}!</h1>
          <p>Manage your canteen orders and food menu.</p>
        </div>
        <button
          type="button"
          className="admin-theme-toggle"
          onClick={() => setIsDarkMode(prev => !prev)}
        >
          {isDarkMode ? "☀️" : "🌙"}
        </button>


        <button
          onClick={() => {
            loadDashboard();
            loadAdminFoods();
            loadSalesReport();
          }}
          className="admin-refresh"
        >
          Refresh Data
        </button>
      </section>

      {/* Admin Quick Navigation */}
      <nav className="admin-quick-nav" aria-label="Admin dashboard navigation">
        <button
          type="button"
          onClick={() => scrollToSection("admin-overview")}
        >
          Overview
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("admin-sales-report")}
        >
          Sales Report
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("admin-available-foods")}
        >
          Available Foods
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("admin-orders")}
        >
          Order Management
        </button>
      </nav>

      {/* Dashboard Statistics */}
      <section className="admin-stats" id="admin-overview">
        {stats.map((item) => (
          <div className="admin-stat-card" key={item.title}>
            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      {/* Sales Report */}
      <section className="admin-sales-report" id="admin-sales-report">
        <div className="admin-section-heading">
          <div>
            <h2>Sales Report</h2>
            <p>Overview of completed order sales.</p>
          </div>

          <button
            type="button"
            className="admin-refresh"
            onClick={loadSalesReport}
            disabled={salesLoading}
          >
            {salesLoading ? "Loading..." : "Refresh Sales"}
          </button>
        </div>

        {salesLoading ? (
          <p className="admin-sales-message">Loading sales report...</p>
        ) : salesError ? (
          <div className="admin-sales-error">
            <p>{salesError}</p>
            <button
              type="button"
              className="admin-refresh"
              onClick={loadSalesReport}
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="admin-sales-summary">
              <div className="admin-sales-card">
                <p>Total Sales</p>
                <h3>
                  à§³{Number(salesReport?.totalSales || 0).toFixed(2)}
                </h3>
                <span>From completed orders</span>
              </div>

              <div className="admin-sales-card">
                <p>Completed Orders</p>
                <h3>
                  {Number(salesReport?.totalCompletedOrders || 0)}
                </h3>
                <span>Successfully completed orders</span>
              </div>
            </div>

            <div className="admin-sales-chart-card">
              <h3>Daily Sales - Last 7 Days</h3>
              <p className="admin-sales-chart-description">
                Sales amount from completed orders only
              </p>

              {dailySales.length === 0 ? (
                <p className="admin-sales-message">
                  No completed sales available yet.
                </p>
              ) : (
                <div className="admin-sales-chart">
                  {dailySales
                    .slice()
                    .reverse()
                    .map((item, index) => {
                      const amount = Number(item.totalSales);
                      const barHeight =
                        maxDailySales > 0
                          ? Math.max((amount / maxDailySales) * 100, 3)
                          : 3;

                      return (
                        <div
                          className="admin-sales-bar-group"
                          key={`${item.saleDate}-${index}`}
                        >
                          <strong>à§³{amount.toFixed(0)}</strong>
                          <div className="admin-sales-bar-area">
                            <div
                              className="admin-sales-bar"
                              style={{ height: `${barHeight}%` }}
                              title={`à§³${amount.toFixed(2)}`}
                            />
                          </div>
                          <span>{formatDate(item.saleDate)}</span>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="admin-sales-table-card">
              <h3>Daily Sales Summary</h3>

              {dailySales.length === 0 ? (
                <p className="admin-sales-message">
                  No daily sales records found.
                </p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Completed Orders</th>
                        <th>Total Sales</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dailySales.map((item, index) => (
                        <tr key={`${item.saleDate}-${index}`}>
                          <td>{formatDate(item.saleDate)}</td>
                          <td>{Number(item.totalOrders)}</td>
                          <td>
                            à§³{Number(item.totalSales).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* Food Management */}
      <section className="admin-food-management">
        <div className="admin-section-heading">
          <div>
            <h2>Food Management</h2>
            <p>Add new foods and manage your canteen menu.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={loadAdminFoods}
            type="button"
          >
            Refresh Foods
          </button>
        </div>

        <form
          id="admin-food-form"
          className="admin-food-form"
          onSubmit={handleFoodSubmit}
        >
          <h3>{editingFoodId ? "Edit Food" : "Add New Food"}</h3>

          <div className="admin-food-form-grid">
            <div className="admin-form-group">
              <label htmlFor="food-name">Food Name *</label>
              <input
                id="food-name"
                name="name"
                type="text"
                placeholder="e.g. Chicken Burger"
                value={foodForm.name}
                onChange={handleFoodInput}
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="food-price">Price (à§³) *</label>
              <input
                id="food-price"
                name="price"
                type="number"
                min="1"
                step="0.01"
                placeholder="e.g. 120"
                value={foodForm.price}
                onChange={handleFoodInput}
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="food-category">Category *</label>
              <select
                id="food-category"
                name="category"
                value={foodForm.category}
                onChange={handleFoodInput}
                required
              >
                {foodCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-form-group admin-form-full">
              <label htmlFor="image_url">Food Image URL</label>
              <input
                id="image_url"
                name="image_url"
                type="url"
                placeholder="Paste food image URL here"
                value={foodForm.image_url}
                onChange={handleFoodInput}
              />

              {foodForm.image_url && (
                <div className="food-image-preview">
                  <p>Image Preview:</p>
                  <img
                    src={foodForm.image_url}
                    alt="Food preview"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = "block";
                    }}
                  />
                </div>
              )}
            </div>

            <div className="admin-form-group admin-form-full">
              <label htmlFor="food-description">Description</label>
              <textarea
                id="food-description"
                name="description"
                placeholder="Describe the food..."
                rows="3"
                value={foodForm.description}
                onChange={handleFoodInput}
              />
            </div>
          </div>

          <div className="admin-food-form-actions">
            <button
              type="submit"
              className="admin-food-submit"
              disabled={savingFood}
            >
              {savingFood
                ? "Saving..."
                : editingFoodId
                ? "Update Food"
                : "Add Food"}
            </button>

            {editingFoodId && (
              <button
                type="button"
                className="admin-food-cancel"
                onClick={resetFoodForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {foodMessage && (
          <p className="admin-food-success">{foodMessage}</p>
        )}
        {foodError && <p className="admin-food-error">{foodError}</p>}

        {/* Food Search and Category Filter */}
        <div className="admin-food-filters">
          <div className="admin-form-group">
            <label htmlFor="food-search">Search Food</label>
            <input
              id="food-search"
              type="text"
              placeholder="Search by food name or description..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="food-filter-category">Filter by Category</label>
            <select
              id="food-filter-category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="All">All Categories</option>
              {foodCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="admin-refresh"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
            }}
          >
            Clear Filters
          </button>
        </div>

        <p className="admin-food-filter-count">
          Showing {filteredFoods.length} of {foods.length} foods
        </p>

        <div
          className="admin-food-list-heading"
          id="admin-available-foods"
        >
          <h3>Available Foods ({availableFoods.length})</h3>
        </div>

        {foodsLoading ? (
          <p className="admin-food-loading">Loading foods...</p>
        ) : (
          renderFoodTable(availableFoods, true)
        )}

        <div className="admin-food-list-heading">
          <h3>Unavailable Foods ({unavailableFoods.length})</h3>
        </div>

        {foodsLoading ? (
          <p className="admin-food-loading">Loading foods...</p>
        ) : (
          renderFoodTable(unavailableFoods, false)
        )}
      </section>

      {/* Order Management */}
      <section className="admin-orders" id="admin-orders">
        <div className="admin-section-heading">
          <div>
            <h2>Order Management</h2>
            <p>Search orders and manage their status.</p>
          </div>
        </div>

        <div className="admin-order-filters">
          <div className="admin-form-group">
            <label htmlFor="order-search">Search Order</label>
            <input
              id="order-search"
              type="text"
              placeholder="Search by Order ID or Customer Name..."
              value={orderSearchTerm}
              onChange={(event) => setOrderSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="order-status-filter">Filter by Status</label>
            <select
              id="order-status-filter"
              value={selectedOrderStatus}
              onChange={(event) => setSelectedOrderStatus(event.target.value)}
            >
              <option value="All">All Orders</option>
              <option value="pending">Pending</option>
              <option value="preparing">Preparing</option>
              <option value="ready">Ready</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <button
            type="button"
            className="admin-refresh"
            onClick={() => {
              setOrderSearchTerm("");
              setSelectedOrderStatus("All");
            }}
          >
            Clear Filters
          </button>
        </div>

        <p className="admin-order-filter-count">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>

        {filteredOrders.length === 0 ? (
          <p>No matching orders found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Role</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer_name}</td>
                    <td>{order.role}</td>
                    <td>{order.totalItems}</td>
                    <td>à§³{Number(order.total_price).toFixed(2)}</td>
                    <td>
                      <span className={`order-status ${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(event) =>
                          updateStatus(order.id, event.target.value)
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-view-details"
                        onClick={() => viewOrderDetails(order.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Order Details Popup */}
      {selectedOrder !== null && (
        <div
          className="order-details-overlay"
          onClick={closeOrderDetails}
        >
          <div
            className="order-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="order-details-header">
              <div>
                <p>ORDER INFORMATION</p>
                <h2>Order #{selectedOrder}</h2>
              </div>

              <button
                type="button"
                className="order-details-close"
                onClick={closeOrderDetails}
              >
                Ã—
              </button>
            </div>

            {detailsLoading ? (
              <p className="order-details-message">
                Loading order details...
              </p>
            ) : detailsError ? (
              <p className="order-details-error">{detailsError}</p>
            ) : orderDetails ? (
              <>
                <div className="order-details-section">
                  <h3>Customer Information</h3>

                  <div className="order-details-grid">
                    <div>
                      <span>Customer Name</span>
                      <strong>{orderDetails.order.customer_name}</strong>
                    </div>

                    <div>
                      <span>Role</span>
                      <strong>{orderDetails.order.role}</strong>
                    </div>

                    <div>
                      <span>Student / Teacher ID</span>
                      <strong>
                        {orderDetails.order.institution_id || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>{orderDetails.order.phone || "N/A"}</strong>
                    </div>
                  </div>
                </div>

                <div className="order-details-section">
                  <h3>Pickup Information</h3>

                  <div className="order-details-grid">
                    <div>
                      <span>Location</span>
                      <strong>{orderDetails.order.location || "N/A"}</strong>
                    </div>

                    <div>
                      <span>Location Details</span>
                      <strong>
                        {orderDetails.order.location_details || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Pickup Time</span>
                      <strong>
                        {orderDetails.order.pickup_time || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Order Status</span>
                      <strong
                        className={`order-status ${orderDetails.order.status}`}
                      >
                        {orderDetails.order.status}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="order-details-section">
                  <h3>Ordered Food Items</h3>

                  {orderDetails.items.length === 0 ? (
                    <p>No food items found.</p>
                  ) : (
                    <div className="order-details-items">
                      {orderDetails.items.map((item, index) => (
                        <div
                          className="order-details-item"
                          key={`${item.food_id}-${index}`}
                        >
                          <div className="order-details-food-icon">
                            {item.emoji || "ðŸ½ï¸"}
                          </div>

                          <div className="order-details-food-info">
                            <strong>
                              {item.food_name || "Food unavailable"}
                            </strong>
                            <span>
                              à§³{Number(item.price).toFixed(2)} Ã— {item.quantity}
                            </span>
                          </div>

                          <strong>
                            à§³{Number(item.subtotal).toFixed(2)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="order-details-total">
                  <span>Total Price</span>
                  <strong>
                    à§³{Number(orderDetails.order.total_price).toFixed(2)}
                  </strong>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </main>
  );
}

export default AdminDashboard;




