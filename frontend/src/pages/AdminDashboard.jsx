import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { medicinesAPI } from '../services/api';
import '../styles/admin.css';

const AdminDashboard = () => {
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMedicine, setCurrentMedicine] = useState(null); // null for Add, medicine object for Edit
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formUsage, setFormUsage] = useState('');
  const [formDosage, setFormDosage] = useState('');
  const [formSideEffects, setFormSideEffects] = useState('');
  
  // Ingredients list chip states
  const [formIngredients, setFormIngredients] = useState([]);
  const [ingredientInput, setIngredientInput] = useState('');

  // Fetch all medicines
  const loadMedicines = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await medicinesAPI.getAll();
      setMedicines(data);
    } catch (err) {
      console.error(err);
      setError('Failed to retrieve catalog database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  // Flash messages helper
  const flashSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Open modal for Adding
  const handleOpenAdd = () => {
    setCurrentMedicine(null);
    setFormName('');
    setFormPrice('');
    setFormUsage('');
    setFormDosage('');
    setFormSideEffects('');
    setFormIngredients([]);
    setIngredientInput('');
    setIsModalOpen(true);
    setError('');
  };

  // Open modal for Editing
  const handleOpenEdit = (med) => {
    setCurrentMedicine(med);
    setFormName(med.name);
    setFormPrice(med.price.toString());
    setFormUsage(med.usage);
    setFormDosage(med.dosage);
    setFormSideEffects(med.sideEffects);
    setFormIngredients(med.ingredients.map(ing => ing.name));
    setIngredientInput('');
    setIsModalOpen(true);
    setError('');
  };

  // Add ingredient chip
  const handleAddIngredient = (e) => {
    e.preventDefault();
    const val = ingredientInput.trim();
    if (val === '') return;

    // Avoid duplicates
    if (!formIngredients.some(ing => ing.toLowerCase() === val.toLowerCase())) {
      setFormIngredients([...formIngredients, val]);
    }
    setIngredientInput('');
  };

  // Remove ingredient chip
  const handleRemoveIngredient = (ingName) => {
    setFormIngredients(formIngredients.filter(ing => ing !== ingName));
  };

  // Delete Medicine
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return;
    }

    try {
      await medicinesAPI.delete(id);
      setMedicines(medicines.filter(m => m.id !== id));
      flashSuccess(`Successfully deleted "${name}" from the catalog.`);
    } catch (err) {
      console.error(err);
      setError('Could not delete medicine. Please try again.');
    }
  };

  // Submit Add/Edit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formName || !formUsage || !formDosage || !formSideEffects || !formPrice) {
      setError('Please fill in all standard text fields.');
      return;
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please provide a valid, positive price.');
      return;
    }

    const payload = {
      name: formName,
      usage: formUsage,
      dosage: formDosage,
      sideEffects: formSideEffects,
      price: priceNum,
      ingredients: formIngredients,
    };

    setIsLoading(true);
    setError('');

    try {
      if (currentMedicine) {
        // Edit Mode
        const updated = await medicinesAPI.update(currentMedicine.id, payload);
        setMedicines(medicines.map(m => (m.id === currentMedicine.id ? updated : m)));
        flashSuccess(`Successfully updated "${formName}" in the catalog.`);
      } else {
        // Add Mode
        const created = await medicinesAPI.create(payload);
        setMedicines([created, ...medicines]);
        flashSuccess(`Successfully added new medicine "${formName}" to catalog.`);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to submit form data.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <Navbar />

      <main className="admin-container">
        <section className="admin-header">
          <div>
            <h1>Admin Management Dashboard</h1>
            <p>Full Database CRUD capabilities. Modify medicine text records and update ingredient links.</p>
          </div>
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            ✚ Add New Medicine
          </button>
        </section>

        {/* Global Notices */}
        {successMsg && <div className="notice-success">{successMsg}</div>}
        {error && <div className="notice-error">{error}</div>}

        {/* Management Table */}
        <div className="table-card card">
          {isLoading && medicines.length === 0 ? (
            <div className="table-loading">
              <div className="admin-spinner"></div>
              <p>Querying database entries...</p>
            </div>
          ) : medicines.length === 0 ? (
            <div className="table-empty">
              <span>📭</span>
              <h3>No Medicines In Catalog</h3>
              <p>Get started by clicking the "Add New Medicine" button above.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Ingredients</th>
                    <th style={{ width: '180px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med) => (
                    <tr key={med.id}>
                      <td className="cell-id">#{med.id}</td>
                      <td className="cell-name">{med.name}</td>
                      <td className="cell-price">₹{med.price.toFixed(2)}</td>
                      <td>
                        <div className="cell-ingredients">
                          {med.ingredients && med.ingredients.length > 0 ? (
                            med.ingredients.map(ing => (
                              <span key={ing.id} className="badge-chip">
                                {ing.name}
                              </span>
                            ))
                          ) : (
                            <span className="no-ing-badge">None</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-action edit"
                            onClick={() => handleOpenEdit(med)}
                            title="Edit details"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn-action delete"
                            onClick={() => handleDelete(med.id, med.name)}
                            title="Delete record"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Unified Add/Edit Form Overlay Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content admin-modal-content glass" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{currentMedicine ? `Edit Medicine Profile` : 'Add New Medicine Entry'}</h2>
              <button className="close-modal-btn" onClick={() => setIsModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="modal-body admin-modal-body">
                {error && <div className="form-error-alert">{error}</div>}

                {/* Name and Price row */}
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label className="form-label" htmlFor="medName">Medicine Name</label>
                    <input
                      id="medName"
                      type="text"
                      placeholder="e.g., Aspirin Plus"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="form-group" style={{ width: '150px' }}>
                    <label className="form-label" htmlFor="medPrice">Price (₹)</label>
                    <input
                      id="medPrice"
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="9.99"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                </div>

                {/* Ingredients tag/badge list creation */}
                <div className="form-group">
                  <label className="form-label">Active Ingredients Mapping</label>
                  <div className="ingredient-input-row">
                    <input
                      type="text"
                      placeholder="Type ingredient name (e.g., Acetaminophen) and press Add"
                      value={ingredientInput}
                      onChange={(e) => setIngredientInput(e.target.value)}
                      className="form-input flex-1"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddIngredient(e);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary add-tag-btn"
                      onClick={handleAddIngredient}
                    >
                      ➕ Add
                    </button>
                  </div>
                  
                  {/* Ingredient list tags display */}
                  <div className="ingredients-chips-container">
                    {formIngredients.length === 0 ? (
                      <p className="chips-placeholder">No ingredients added yet. Please specify at least one.</p>
                    ) : (
                      formIngredients.map((ingName) => (
                        <span key={ingName} className="ingredient-chip-edit">
                          {ingName}
                          <button
                            type="button"
                            className="remove-chip-btn"
                            onClick={() => handleRemoveIngredient(ingName)}
                          >
                            ✕
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Usage textarea */}
                <div className="form-group">
                  <label className="form-label" htmlFor="medUsage">Therapeutic Usages</label>
                  <textarea
                    id="medUsage"
                    placeholder="Describe what the medicine is used for..."
                    value={formUsage}
                    onChange={(e) => setFormUsage(e.target.value)}
                    className="form-input textarea-control"
                    rows="3"
                    required
                  ></textarea>
                </div>

                {/* Dosage textarea */}
                <div className="form-group">
                  <label className="form-label" htmlFor="medDosage">Recommended Dosages</label>
                  <textarea
                    id="medDosage"
                    placeholder="e.g., Take 1 tablet every 8 hours with meals..."
                    value={formDosage}
                    onChange={(e) => setFormDosage(e.target.value)}
                    className="form-input textarea-control"
                    rows="2"
                    required
                  ></textarea>
                </div>

                {/* Side Effects textarea */}
                <div className="form-group">
                  <label className="form-label" htmlFor="medSide">Potential Side Effects</label>
                  <textarea
                    id="medSide"
                    placeholder="e.g., Heartburn, fatigue, drowsiness..."
                    value={formSideEffects}
                    onChange={(e) => setFormSideEffects(e.target.value)}
                    className="form-input textarea-control"
                    rows="2"
                    required
                  ></textarea>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : currentMedicine ? 'Update Medicine' : 'Create Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
