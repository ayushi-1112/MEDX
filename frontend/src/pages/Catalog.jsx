import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { medicinesAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import '../styles/catalog.css';

const Catalog = () => {
  const { addToCart } = useCart();
  const [medicines, setMedicines] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch medicines with query parameters from the Express backend
  const fetchMedicines = async (query = '') => {
    setIsLoading(true);
    setError('');
    try {
      const data = await medicinesAPI.getAll(query);
      setMedicines(data);
    } catch (err) {
      console.error('Failed to load medicines:', err);
      setError('Could not retrieve catalog entries. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Implement debouncing search to prevent spamming backend queries
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchMedicines(searchQuery);
    }, 400); // 400ms debounce duration

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  return (
    <div className="catalog-page">
      <Navbar />

      <main className="catalog-container">
        {/* Banner/Header */}
        <section className="catalog-header">
          <h1>Medical Catalog System</h1>
          <p>Search, filter, and inspect detailed medicine profiles and compound ingredients.</p>
        </section>

        {/* Real-time Search Panel */}
        <section className="search-filter-panel glass">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by medicine name, usage, or specific ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
                ✕
              </button>
            )}
          </div>
        </section>

        {/* Error State */}
        {error && <div className="catalog-error">{error}</div>}

        {/* Catalog Grid list */}
        {isLoading ? (
          <div className="catalog-loading-state">
            <div className="catalog-spinner"></div>
            <p>Querying medical database...</p>
          </div>
        ) : medicines.length === 0 ? (
          <div className="catalog-empty-state">
            <span className="empty-icon">💊</span>
            <h3>No Medicines Found</h3>
            <p>We couldn't find any medicines matching your search terms.</p>
            {searchQuery && (
              <button className="btn btn-secondary" onClick={() => setSearchQuery('')}>
                Clear Search Filters
              </button>
            )}
          </div>
        ) : (
          <div className="catalog-grid">
            {medicines.map((medicine) => (
              <div
                key={medicine.id}
                className="medicine-card card"
                onClick={() => setSelectedMedicine(medicine)}
              >
                <div className="card-top">
                  <span className="pill-decoration">💊</span>
                  <span className="medicine-price">₹{medicine.price.toFixed(2)}</span>
                </div>
                
                <h3 className="medicine-title">{medicine.name}</h3>
                
                <p className="medicine-usage-preview">
                  {medicine.usage.length > 90
                    ? `${medicine.usage.substring(0, 90)}...`
                    : medicine.usage}
                </p>

                <div className="medicine-ingredients-tags">
                  <span className="ingredients-label">Ingredients:</span>
                  <div className="tags-wrapper">
                    {medicine.ingredients && medicine.ingredients.length > 0 ? (
                      medicine.ingredients.map((ing) => (
                        <span key={ing.id} className="ingredient-badge">
                          {ing.name}
                        </span>
                      ))
                    ) : (
                      <span className="no-ingredients-text">No ingredients listed</span>
                    )}
                  </div>
                </div>

                <div className="card-actions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="inspect-link">View Profile ➔</span>
                  <button
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(medicine);
                    }}
                  >
                    🛒 Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Details Inspector Modal */}
      {selectedMedicine && (
        <div className="modal-overlay" onClick={() => setSelectedMedicine(null)}>
          <div className="modal-content glass" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrapper">
                <span className="modal-icon">🩺</span>
                <div>
                  <h2>{selectedMedicine.name}</h2>
                  <span className="modal-price-badge">₹{selectedMedicine.price.toFixed(2)}</span>
                </div>
              </div>
              <button className="close-modal-btn" onClick={() => setSelectedMedicine(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              {/* Ingredients section */}
              <div className="modal-section">
                <h3>Active Ingredients</h3>
                <div className="tags-wrapper">
                  {selectedMedicine.ingredients && selectedMedicine.ingredients.length > 0 ? (
                    selectedMedicine.ingredients.map((ing) => (
                      <span key={ing.id} className="ingredient-badge modal-badge">
                        {ing.name}
                      </span>
                    ))
                  ) : (
                    <span className="no-ingredients-text">None declared</span>
                  )}
                </div>
              </div>

              {/* Usage section */}
              <div className="modal-section">
                <h3>Therapeutic Usage</h3>
                <p className="modal-desc-text">{selectedMedicine.usage}</p>
              </div>

              {/* Dosage section */}
              <div className="modal-section">
                <h3>Recommended Dosage</h3>
                <p className="modal-desc-text font-accent">{selectedMedicine.dosage}</p>
              </div>

              {/* Side Effects section */}
              <div className="modal-section alert-section">
                <h3>⚠️ Potential Side Effects</h3>
                <p className="modal-desc-text">{selectedMedicine.sideEffects}</p>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedMedicine(null)}>
                Dismiss Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalog;
