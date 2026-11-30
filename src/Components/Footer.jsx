import "../Styles/Footer.css";

function Footer() {
  return (
    <footer className="unibite-footer" id="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <a href="#home" className="footer-logo">
            Uni<span>Bite</span>
          </a>
          <p>
            Making campus food ordering simple, quick,
            and convenient for every student and teacher.
          </p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <a href="#home">Home</a>
          <a href="#menu">Food Menu</a>
          <a href="#about">About Us</a>
        </div>

        <div className="footer-section">
          <h3>Our Services</h3>
          <p>Online Food Ordering</p>
          <p>Order Tracking</p>
          <p>Campus Food Delivery</p>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <p>University Campus</p>
          <p>Student & Teacher Support</p>
          <p>Convenient Campus Dining</p>
        </div>
      </div>

      <div className="footer-divider"></div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} UniBite. All Rights Reserved.</p>
        <p>Made for a Better Campus Life ❤️</p>
      </div>
    </footer>
  );
}

export default Footer;
