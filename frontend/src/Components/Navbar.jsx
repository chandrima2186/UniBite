import "../Styles/Navbar.css";

function Navbar({
  cartCount,
  onCartClick,
  currentUser,
  onLoginClick,
  onRegisterClick,
  onLogout,
  onMyOrdersClick,
  onAdminDashboardClick,
  isDarkMode,
  onThemeToggle,
}) {
  const isAdmin = currentUser?.role === "admin";

  return (
    <header className="navbar">
      <a
        href={currentUser ? "#home" : "#login"}
        className="logo"
        onClick={(event) => {
          if (!currentUser) {
            event.preventDefault();
            onLoginClick();
          }
        }}
      >
        🍔 Uni<span>Bite</span>
      </a>

      {currentUser ? (
        <>
          {!isAdmin && (
            <nav>
              <a href="#home">Home</a>
              <a href="#menu">Food Menu</a>
              <a
                href="#my-orders"
                onClick={(event) => {
                  event.preventDefault();
                  onMyOrdersClick();
                }}
              >
                My Orders
              </a>
              <a href="#about">About</a>
            </nav>
          )}

          {isAdmin && (
            <nav>
              <a
                href="#admin-dashboard"
                onClick={(event) => {
                  event.preventDefault();
                  onAdminDashboardClick();
                }}
              >
                Admin Dashboard
              </a>
            </nav>
          )}

          <div className="navbar-actions">
            <span className="navbar-welcome">
              {isAdmin
                ? `Admin: ${currentUser.name}`
                : `Hi, ${currentUser.name}`}
            </span>

            {!isAdmin && (
              <>
                <button
                  type="button"
                  className="theme-toggle-button"
                  onClick={onThemeToggle}
                  title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                  {isDarkMode ? "☀️ Light" : "🌙 Dark"}
                </button>

                <button className="cart-button" onClick={onCartClick}>
                  🛒 Cart ({cartCount})
                </button>
              </>
            )}

            <button className="auth-nav-button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </>
      ) : (
        <div className="navbar-actions">
          <button
            className="auth-nav-button login-nav-button"
            onClick={onLoginClick}
          >
            Login
          </button>

          <button
            className="auth-nav-button register-nav-button"
            onClick={onRegisterClick}
          >
            Register
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
