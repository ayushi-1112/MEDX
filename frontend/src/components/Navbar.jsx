import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal } = useCart();
  const location = useLocation();
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <>
      <nav style={styles.nav}>
        <div style={styles.navContainer}>
          {/* Brand/Logo */}
          <Link to="/catalog" style={styles.brand}>
            <span style={styles.brandIcon}>✚</span>
            <span style={styles.brandText}>MedX</span>
            <span style={styles.brandSub}>Catalog</span>
          </Link>

          {/* Action Navigation */}
          <div style={styles.linksContainer}>
            <Link
              to="/catalog"
              style={{
                ...styles.navLink,
                ...(location.pathname === '/catalog' ? styles.activeNavLink : {}),
              }}
            >
              Catalog
            </Link>
            
            {isAdmin && (
              <Link
                to="/admin"
                style={{
                  ...styles.navLink,
                  ...(location.pathname === '/admin' ? styles.activeNavLink : {}),
                }}
              >
                Admin Dashboard
              </Link>
            )}
          </div>

          {/* User Badging and Logout */}
          <div style={styles.userSection}>
            {/* Cart trigger button */}
            <button className="navbar-cart-trigger" onClick={() => setIsCartOpen(true)}>
              🛒 Cart <span className="cart-badge">{cartCount}</span>
            </button>

            <div style={styles.userInfo}>
              <span style={styles.userEmail}>{user?.email}</span>
              <span style={{
                ...styles.roleBadge,
                ...(isAdmin ? styles.adminBadge : styles.userBadge)
              }}>
                {user?.role}
              </span>
            </div>
            <button onClick={logout} style={styles.logoutBtn}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Cart sliding drawer overlay */}
      {isCartOpen && (
        <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-drawer-header">
              <h2>
                <span>🛒</span> Shopping Cart <span>{cartCount} items</span>
              </h2>
              <button className="close-drawer-btn" onClick={() => setIsCartOpen(false)}>
                ✕
              </button>
            </div>

            <div className="cart-items-list">
              {cartItems.length === 0 ? (
                <div className="cart-empty-state">
                  <span className="cart-empty-icon">📭</span>
                  <h3>Your Cart is Empty</h3>
                  <p>Browse the catalog to add medicines to your cart.</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div className="cart-item" key={item.medicine.id}>
                    <div className="cart-item-icon">💊</div>
                    <div className="cart-item-details">
                      <span className="cart-item-name">{item.medicine.name}</span>
                      <span className="cart-item-price">₹{item.medicine.price.toFixed(2)}</span>
                    </div>
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(item.medicine.id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(item.medicine.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="remove-item-btn"
                        onClick={() => removeFromCart(item.medicine.id)}
                        title="Remove item"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="cart-summary-row">
                  <span className="cart-summary-label">Total Amount:</span>
                  <span className="cart-summary-value">₹{cartTotal.toFixed(2)}</span>
                </div>
                <button
                  className="btn btn-primary cart-checkout-btn"
                  onClick={() => {
                    alert('Order Placed Successfully! Your medicines will be delivered soon.');
                    clearCart();
                    setIsCartOpen(false);
                  }}
                >
                  Proceed to Checkout ➔
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

// Inline premium CSS styles for the navbar component
const styles = {
  nav: {
    backgroundColor: 'var(--bg-card)',
    borderBottom: '1px solid var(--border-color)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: 'var(--shadow-sm)',
    padding: '0 24px',
    height: '70px',
    display: 'flex',
    alignItems: 'center',
  },
  navContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  brandIcon: {
    color: 'var(--primary)',
    fontSize: '1.4rem',
    fontWeight: 'bold',
  },
  brandText: {
    fontFamily: 'var(--font-heading)',
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    letterSpacing: '-0.5px',
  },
  brandSub: {
    fontFamily: 'var(--font-heading)',
    fontSize: '0.85rem',
    fontWeight: 500,
    color: 'var(--primary)',
    backgroundColor: 'var(--primary-light)',
    padding: '2px 8px',
    borderRadius: '4px',
    marginLeft: '4px',
  },
  linksContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  navLink: {
    fontFamily: 'var(--font-body)',
    fontWeight: 500,
    color: 'var(--text-muted)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.95rem',
    transition: 'var(--transition-fast)',
  },
  activeNavLink: {
    color: 'var(--primary)',
    backgroundColor: 'var(--primary-light)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    lineHeight: 1.2,
  },
  userEmail: {
    fontSize: '0.85rem',
    fontWeight: 500,
    color: 'var(--text-main)',
  },
  roleBadge: {
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '2px 6px',
    borderRadius: '4px',
    marginTop: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  adminBadge: {
    color: 'hsl(354, 76%, 45%)',
    backgroundColor: 'var(--danger-light)',
  },
  userBadge: {
    color: 'var(--primary)',
    backgroundColor: 'var(--primary-light)',
  },
  logoutBtn: {
    backgroundColor: 'transparent',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-main)',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 500,
    transition: 'var(--transition-fast)',
  },
};

export default Navbar;
