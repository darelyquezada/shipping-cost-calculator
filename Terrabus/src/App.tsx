import React, { useState, useEffect } from 'react';
import { AnimatedBox } from './components/AnimatedBox';
import logoImg from './assets/terrabus.png';
import './index.css';

interface Package {
  id: string;
  cant: number;
  peso: number;
  largo: number;
  alto: number;
  ancho: number;
}

function App() {
  const [formData, setFormData] = useState({
    cant: '1',
    peso: '',
    largo: '',
    alto: '',
    ancho: ''
  });
  
  const [packages, setPackages] = useState<Package[]>(() => {
    const saved = localStorage.getItem('terrabus_packages');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [tipoEnvio, setTipoEnvio] = useState<'normal' | 'prioritario'>('normal');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('terrabus_packages', JSON.stringify(packages));
  }, [packages]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
    if (error) setError('');
  };

  const handleAdd = () => {
    if (!formData.peso || !formData.largo || !formData.alto || !formData.ancho || !formData.cant) {
      setError('Por favor, completa todos los campos.');
      return;
    }
    
    if (editingId) {
      setPackages(packages.map(p => p.id === editingId ? {
        ...p,
        cant: Number(formData.cant),
        peso: Number(formData.peso),
        largo: Number(formData.largo),
        alto: Number(formData.alto),
        ancho: Number(formData.ancho)
      } : p));
      setEditingId(null);
    } else {
      const newPkg: Package = {
        id: Date.now().toString(),
        cant: Number(formData.cant),
        peso: Number(formData.peso),
        largo: Number(formData.largo),
        alto: Number(formData.alto),
        ancho: Number(formData.ancho)
      };
      setPackages([...packages, newPkg]);
    }
    
    setError('');
    
    // Clear inputs
    setFormData({
      cant: '1',
      peso: '',
      largo: '',
      alto: '',
      ancho: ''
    });
  };

  const handleEdit = (pkg: Package) => {
    setFormData({
      cant: pkg.cant.toString(),
      peso: pkg.peso.toString(),
      largo: pkg.largo.toString(),
      alto: pkg.alto.toString(),
      ancho: pkg.ancho.toString()
    });
    setEditingId(pkg.id);
  };
  
  const handleRemove = (id: string) => {
    setPackages(packages.filter(pkg => pkg.id !== id));
  };
  
  const handleClear = () => {
    if(window.confirm('¿Estás seguro de que quieres limpiar la lista de paquetes?')) {
      setPackages([]);
    }
  };

  const getPricing = (vol: number, weight: number, tipo: 'normal' | 'prioritario') => {
    let costVol = 0;
    if (tipo === 'normal') {
      if (vol < 0.161) costVol = 250;
      else if (vol < 3) costVol = vol * 1600;
      else if (vol < 5) costVol = vol * 1300;
      else if (vol < 7) costVol = vol * 1200;
      else if (vol < 9) costVol = vol * 1100;
      else if (vol < 14) costVol = vol * 1000;
      else if (vol < 18) costVol = vol * 900;
      else costVol = vol * 800;
    } else {
      if (vol < 0.161) costVol = 350;
      else costVol = vol * 2200;
    }

    let costWeight = 0;
    if (tipo === 'normal') {
      if (weight <= 54) costWeight = 250;
      else costWeight = weight * 4.6;
    } else {
      if (weight <= 54) costWeight = 350;
      else costWeight = weight * 8;
    }

    return { 
      costVol: Math.round(costVol * 100) / 100, 
      costWeight: Math.round(costWeight * 100) / 100, 
      finalCost: Math.round(Math.max(costVol, costWeight) * 100) / 100 
    };
  };

  const calculateTotals = () => {
    let totalVolExact = 0;
    let totalWeight = 0;
    let sumaIndividuales = 0;

    packages.forEach(pkg => {
      const volM3 = (pkg.largo / 100) * (pkg.alto / 100) * (pkg.ancho / 100);
      const rowVol = volM3 * pkg.cant;
      const rowWeight = pkg.peso * pkg.cant;
      
      totalVolExact += rowVol;
      totalWeight += rowWeight;

      const pkgPricing = getPricing(rowVol, rowWeight, tipoEnvio);
      sumaIndividuales += pkgPricing.finalCost;
    });

    const totalVol = Math.round(totalVolExact * 100) / 100;

    const globalPricing = getPricing(totalVol, totalWeight, tipoEnvio);

    return {
      totalVol,
      totalWeight,
      costVol: globalPricing.costVol,
      costWeight: globalPricing.costWeight,
      finalCost: globalPricing.finalCost,
      sumaIndividuales: Math.round(sumaIndividuales * 100) / 100
    };
  };

  const totals = calculateTotals();

  // Determine which cost is applied to show reasoning
  const appliedCostType = totals.costVol > totals.costWeight ? 'Volumétrico' : 'Por Peso';

  return (
    <>
      <header className="header">
        <div className="header-content">
          <img src={logoImg} alt="Terrabus Logo" className="header-logo" />
          <h1 className="header-title">Terrabus</h1>
        </div>
      </header>
      
      <main className="main-container">
        <div className="dashboard-wrapper">
          
          {/* Top Section: Form and Animation */}
          <div className="content-wrapper">
            <section className="form-section">
              <div className="shipping-type-selector">
                <label className={`type-btn ${tipoEnvio === 'normal' ? 'active' : ''}`}>
                  <input type="radio" name="tipo" value="normal" checked={tipoEnvio === 'normal'} onChange={() => setTipoEnvio('normal')} /> Normal
                </label>
                <label className={`type-btn ${tipoEnvio === 'prioritario' ? 'active' : ''}`}>
                  <input type="radio" name="tipo" value="prioritario" checked={tipoEnvio === 'prioritario'} onChange={() => setTipoEnvio('prioritario')} /> Prioritario
                </label>
              </div>

              <div className="input-row">
                <div className="input-group">
                  <label htmlFor="cant">Cantidad</label>
                  <div className="input-wrapper">
                    <input type="number" id="cant" placeholder="1" value={formData.cant} onChange={handleChange} />
                    <span className="input-suffix">u</span>
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="peso">Peso c/u</label>
                  <div className="input-wrapper">
                    <input type="number" id="peso" placeholder="0" value={formData.peso} onChange={handleChange} />
                    <span className="input-suffix">Kg</span>
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="largo">Largo</label>
                <div className="input-wrapper">
                  <input type="number" id="largo" placeholder="0" value={formData.largo} onChange={handleChange} />
                  <span className="input-suffix">cm</span>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="alto">Alto</label>
                <div className="input-wrapper">
                  <input type="number" id="alto" placeholder="0" value={formData.alto} onChange={handleChange} />
                  <span className="input-suffix">cm</span>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="ancho">Ancho</label>
                <div className="input-wrapper">
                  <input type="number" id="ancho" placeholder="0" value={formData.ancho} onChange={handleChange} />
                  <span className="input-suffix">cm</span>
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button className="btn-calcular" onClick={handleAdd}>
                {editingId ? 'Guardar Cambios' : 'Añadir Paquete'}
              </button>
            </section>

            <section className="image-section">
              <AnimatedBox peso={formData.peso} />
            </section>
          </div>

          {/* Bottom Section: Table and Results */}
          {packages.length > 0 && (
            <div className="results-section">
              <div className="results-header">
                <h2>Lista de Paquetes ({tipoEnvio === 'normal' ? 'Normal' : 'Prioritario'})</h2>
                <button className="btn-clear" onClick={handleClear}>Limpiar Lista</button>
              </div>
              
              <div className="table-responsive">
                <table className="packages-table">
                  <thead>
                    <tr>
                      <th>Cant.</th>
                      <th>Peso (Kg)</th>
                      <th>Medidas (cm)</th>
                      <th>Volumen (m³)</th>
                      <th>Costo x Vol</th>
                      <th>Costo x Peso</th>
                      <th>Costo Final</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {packages.map((pkg) => {
                      const vol = (pkg.largo / 100) * (pkg.alto / 100) * (pkg.ancho / 100);
                      const rowVol = vol * pkg.cant;
                      const rowWeight = pkg.peso * pkg.cant;
                      const pricing = getPricing(rowVol, rowWeight, tipoEnvio);
                      const isVolHigher = pricing.costVol > pricing.costWeight;
                      
                      return (
                        <tr key={pkg.id}>
                          <td>{pkg.cant}</td>
                          <td>{pkg.peso}</td>
                          <td>{pkg.largo}x{pkg.alto}x{pkg.ancho}</td>
                          <td>{rowVol.toFixed(4)}</td>
                          <td style={{ fontWeight: isVolHigher ? 'bold' : 'normal', color: isVolHigher ? 'var(--primary-color)' : 'inherit' }}>
                            ${pricing.costVol.toFixed(2)}
                          </td>
                          <td style={{ fontWeight: !isVolHigher ? 'bold' : 'normal', color: !isVolHigher ? 'var(--primary-color)' : 'inherit' }}>
                            ${pricing.costWeight.toFixed(2)}
                          </td>
                          <td style={{ fontWeight: 'bold' }}>${pricing.finalCost.toFixed(2)}</td>
                          <td>
                            <button className="btn-edit-row" onClick={() => handleEdit(pkg)} title="Editar">✎</button>
                            <button className="btn-delete-row" onClick={() => handleRemove(pkg.id)} title="Eliminar">✕</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="totals-grid">
                <div className="total-card">
                  <h3>Peso Total</h3>
                  <p>{totals.totalWeight.toFixed(2)} Kg</p>
                </div>
                <div className="total-card">
                  <h3>Volumen Total</h3>
                  <p>{totals.totalVol.toFixed(2)} m³</p>
                </div>
                <div className="total-card">
                  <h3>Costo x Volumen</h3>
                  <p>${totals.costVol.toFixed(2)}</p>
                </div>
                <div className="total-card">
                  <h3>Costo x Peso</h3>
                  <p>${totals.costWeight.toFixed(2)}</p>
                </div>
                <div className="total-card highlight-card">
                  <h3>Suma Costos Indiv.</h3>
                  <p>${totals.sumaIndividuales.toFixed(2)}</p>
                </div>
                <div className="total-card highlight-card" style={{ backgroundColor: '#4a5568' }}>
                  <h3>Total a Pagar (Grupal)</h3>
                  <p>${totals.finalCost.toFixed(2)}</p>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* Botón de Ayuda */}
      <div className="help-button-container">
        <button className="help-button" onClick={() => setIsHelpOpen(true)} title="Ayuda">?</button>
      </div>

      {/* Modal de Ayuda */}
      {isHelpOpen && (
        <div className="help-modal-overlay" onClick={() => setIsHelpOpen(false)}>
          <div className="help-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-help-btn" onClick={() => setIsHelpOpen(false)}>✕</button>
            <h2>Ayuda del Cotizador</h2>
            <p>Bienvenido al cotizador de envíos de Terrabus. Aquí te explicamos cómo utilizarlo:</p>
            <ul>
              <li><strong>Tipo de envío:</strong> Selecciona entre "Normal" o "Prioritario" para definir la tarifa base.</li>
              <li><strong>Agregar Paquetes:</strong> Ingresa la cantidad, peso y dimensiones (largo, alto, ancho en cm) de cada paquete. Luego haz clic en "Añadir Paquete".</li>
              <li><strong>Edición:</strong> Puedes editar (✎) o eliminar (✕) un paquete previamente añadido usando los botones en la tabla.</li>
              <li><strong>Cálculo:</strong> El sistema calculará el costo por volumen y por peso, aplicando siempre el mayor de los dos (marcado en negrita o con color resaltado).</li>
            </ul>
            <p>El costo total agrupa todo el volumen y el peso de tu envío para calcular de forma global el precio final.</p>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
