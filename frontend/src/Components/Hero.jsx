
import "../Styles/Hero.css";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="hero-greeting">Hey there, food lover! 👋</p>

        <p className="eyebrow">WELCOME TO UNIBITE</p>

        <h1>
          Your Campus.
          <br />
          Your Food.
          <br />
          <span>Your Way.</span>
        </h1>

        <p className="hero-description">
          Skip the queue, order your favorite meals online, and
          enjoy more time on campus. Delicious food is just a few
          clicks away!
        </p>

        <a href="#menu" className="primary-button">
          Explore Menu <span>→</span>
        </a>

        <div className="hero-stats">
          <div>
            <strong>Fresh</strong>
            <span>Every Day</span>
          </div>
          <div>
            <strong>Easy</strong>
            <span>Online Ordering</span>
          </div>
          <div>
            <strong>Smart</strong>
            <span>Order Tracking</span>
          </div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="food-circle">
          <img
            className="food-half burger-half"
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=90"
            alt="Delicious chicken burger"
          />

          <img
            className="food-half pizza-half"
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=90"
            alt="Delicious pizza"
          />
        </div>

        <div className="floating-food pizza">🍕</div>
        <div className="floating-food fries">🍟</div>

        <div className="delivery-card">
          <span>⚡</span>
          <div>
            <strong>Quick & Easy</strong>
            <p>Order without the queue</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
