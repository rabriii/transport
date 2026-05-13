import { useEffect, useState } from 'react'
import { jsPDF } from 'jspdf'
import { fetchRevenues, createRevenue, setAuthToken } from '../services/api'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function Dashboard({ token, onLogout }) {
  const [revenues, setRevenues] = useState([])
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [activeTab, setActiveTab] = useState('recipe')
  const [formData, setFormData] = useState({
    date: '',
    departure: '',
    destination: '',
    vehicle: '',
    ticket_type: '',
    amount: '',
    notes: '',
  })

  useEffect(() => {
    if (token) {
      setAuthToken(token)
      loadRevenues()
    }
  }, [token])

  const loadRevenues = async () => {
    try {
      const response = await fetchRevenues()
      setRevenues(response.data)
    } catch (err) {
      setError('Impossible de charger les recettes. Veuillez vérifier votre connexion.')
    }
  }

  const totalRevenue = revenues.reduce((sum, item) => sum + item.amount, 0)
  const totalCount = revenues.length
  const averageRevenue = totalCount > 0 ? totalRevenue / totalCount : 0
  const estimatedCosts = totalRevenue * 0.62
  const netResult = totalRevenue - estimatedCosts
  const profit = Math.max(0, netResult)
  const loss = Math.max(0, -netResult)
  const topRoute = revenues.reduce(
    (best, item) => (item.amount > best.amount ? { route: item.route, amount: item.amount } : best),
    { route: 'Aucune donnée', amount: 0 },
  )
  const recentTotal = revenues.slice(0, 3).reduce((sum, item) => sum + item.amount, 0)

  const ticketTypeData = revenues.reduce((acc, item) => {
    const existing = acc.find(d => d.name === item.ticket_type)
    if (existing) {
      existing.value += 1
    } else {
      acc.push({ name: item.ticket_type, value: 1 })
    }
    return acc
  }, [])

  const revenueByType = revenues.reduce((acc, item) => {
    const existing = acc.find(d => d.name === item.ticket_type)
    if (existing) {
      existing.montant += item.amount
    } else {
      acc.push({ name: item.ticket_type, montant: item.amount })
    }
    return acc
  }, [])

  const colors = ['#10b981', '#06b6d4', '#f59e0b', '#ec4899', '#8b5cf6']

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('Enregistrement...')
    try {
      await createRevenue({
        ...formData,
        route: `${formData.departure} - ${formData.destination}`,
        amount: parseFloat(formData.amount),
      })
      setStatus('Recette ajoutée avec succès.')
      setFormData({ date: '', departure: '', destination: '', vehicle: '', ticket_type: '', amount: '', notes: '' })
      loadRevenues()
    } catch (err) {
      setError('Erreur lors de l’enregistrement de la recette.')
    } finally {
      setTimeout(() => setStatus(''), 3500)
    }
  }

  const generateReceiptPdf = (item) => {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Reçu de recette', 20, 25)
    doc.setFontSize(12)
    doc.text(`Date : ${item.date}`, 20, 40)
    doc.text(`Trajet : ${item.route}`, 20, 50)
    doc.text(`Véhicule : ${item.vehicle}`, 20, 60)
    doc.text(`Type de billet : ${item.ticket_type}`, 20, 70)
    doc.text(`Montant : ${item.amount.toFixed(2)} €`, 20, 80)
    doc.text(`Notes : ${item.notes || 'Aucune'}`, 20, 90)
    doc.text('Merci pour votre confiance.', 20, 110)
    doc.save(`recette-${item.id || 'recu'}.pdf`)
  }

  const generateSummaryPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Facture totale des recettes', 20, 25)
    doc.setFontSize(12)
    doc.text(`Total recettes : ${totalRevenue.toFixed(2)} €`, 20, 40)
    doc.text(`Bénéfice estimé : ${profit.toFixed(2)} €`, 20, 50)
    doc.text(`Perte estimée : ${loss.toFixed(2)} €`, 20, 60)
    doc.text('Détails des recettes récentes :', 20, 80)

    let currentY = 90
    revenues.slice(0, 10).forEach((item, index) => {
      if (currentY > 270) {
        doc.addPage()
        currentY = 20
      }
      doc.text(
        `${index + 1}. ${item.date} | ${item.route} | ${item.amount.toFixed(2)} € | ${item.ticket_type}`,
        20,
        currentY,
      )
      currentY += 8
    })

    doc.save('facture-totale.pdf')
  }

  const isRecipeTab = activeTab === 'recipe'

  return (
    <main className="page-container">
      <div className="status-bar">
        <div className="small-chip">Tableau de bord</div>
        <button onClick={onLogout} className="button-deconnexion" style={{ marginLeft: 'auto' }}>
          Déconnexion
        </button>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-menu">
          <h2>Menu</h2>
          <button className={`menu-item ${activeTab === 'recipe' ? 'active' : ''}`} onClick={() => setActiveTab('recipe')}>
            Recettes
          </button>
          <button className={`menu-item ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
            Statistiques
          </button>
        </aside>

        <div className="dashboard-content">
          {isRecipeTab ? (
            <>
              <section className="form-table-section">
                <div className="summary-panel form-panel">
                  <h2>Ajouter une recette</h2>
                  <form onSubmit={handleSubmit}>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="date">Date</label>
                        <input id="date" name="date" type="date" value={formData.date} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label htmlFor="vehicle">Véhicule</label>
                        <input id="vehicle" name="vehicle" type="text" value={formData.vehicle} onChange={handleChange} placeholder="Ex: Bus 12" required />
                      </div>
                    </div>
                    <div className="inline-group">
                      <div className="form-group">
                        <label htmlFor="departure">Départ</label>
                        <input id="departure" name="departure" type="text" value={formData.departure} onChange={handleChange} placeholder="Ex: Aéroport" required />
                      </div>
                      <div className="form-group">
                        <label htmlFor="destination">Destination</label>
                        <input id="destination" name="destination" type="text" value={formData.destination} onChange={handleChange} placeholder="Ex: Centre-ville" required />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="ticket_type">Type de billet</label>
                        <select id="ticket_type" name="ticket_type" value={formData.ticket_type} onChange={handleChange} required>
                          <option value="">Sélectionnez</option>
                          <option value="Passager régulier">Passager régulier</option>
                          <option value="Pass réduit">Pass réduit</option>
                          <option value="Carte mensuelle">Carte mensuelle</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="amount">Montant (€)</label>
                        <input id="amount" name="amount" type="number" step="0.01" value={formData.amount} onChange={handleChange} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="notes">Notes</label>
                      <textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} placeholder="État du trajet, remarques..." />
                    </div>
                    {error && <p style={{ color: '#b91c1c' }}>{error}</p>}
                    {status && <p style={{ color: '#047857' }}>{status}</p>}
                    <button type="submit" className="button-primary" style={{ marginTop: '1rem' }}>
                      Enregistrer la recette
                    </button>
                  </form>
                </div>

                <div className="summary-panel table-panel">
                  <div className="table-header">
                    <div>
                      <h2>Vos dernières recettes</h2>
                      <p style={{ margin: 0, color: '#4b5563' }}>
                        {`Affiche ${totalCount} recettes enregistrées — montant moyen ${averageRevenue.toFixed(2)} €.`}
                      </p>
                    </div>
                    <button className="button-secondary" onClick={generateSummaryPdf}>
                      Facture totale
                    </button>
                  </div>
                  <div className="table-wrapper">
                    <table className="table-list">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Trajet</th>
                          <th>Montant</th>
                          <th>Type</th>
                          <th>PDF</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revenues.length === 0 ? (
                          <tr>
                            <td colSpan="5" style={{ padding: '1rem 0.75rem' }}>
                              Aucune recette encore.
                            </td>
                          </tr>
                        ) : (
                          revenues.slice(0, 5).map((item) => (
                            <tr key={item.id}>
                              <td>{item.date}</td>
                              <td>{item.route}</td>
                              <td>{item.amount.toFixed(2)} €</td>
                              <td>{item.ticket_type}</td>
                              <td>
                                <button className="button-secondary" onClick={() => generateReceiptPdf(item)}>
                                  Reçu PDF
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <div className="stat-content">
                    <h3>Total Recettes</h3>
                    <p>{totalRevenue.toFixed(2)} €</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📈</div>
                  <div className="stat-content">
                    <h3>Bénéfice estimé</h3>
                    <p>{profit.toFixed(2)} €</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">⚠️</div>
                  <div className="stat-content">
                    <h3>Perte estimée</h3>
                    <p>{loss.toFixed(2)} €</p>
                  </div>
                </div>
              </section>

              <section className="dashboard-insights">
                <div className="insight-panel">
                  <h3>Trend des 3 dernières recettes</h3>
                  <p>Montant total récent : <strong>{recentTotal.toFixed(2)} €</strong>.</p>
                  <p>Volume et stabilité sur les trajets les plus récents.</p>
                </div>
                <div className="insight-panel">
                  <h3>Route la plus rentable</h3>
                  <p>{topRoute.route}</p>
                  <p>Montant le plus élevé enregistré : <strong>{topRoute.amount.toFixed(2)} €</strong>.</p>
                </div>
                <div className="insight-panel">
                  <h3>Coûts estimés</h3>
                  <p>Coût opérationnel simulé : <strong>{estimatedCosts.toFixed(2)} €</strong>.</p>
                  <p>Bénéfice net projeté : <strong>{netResult.toFixed(2)} €</strong>.</p>
                </div>
              </section>

              <div className="stats-cta">
                <button className="button-primary" onClick={generateSummaryPdf}>
                  Télécharger le rapport PDF
                </button>
              </div>

              <section className="charts-grid">
                <div className="chart-card">
                  <h3>Distribution par Type de Billet</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={ticketTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name} (${value})`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {ticketTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card">
                  <h3>Recettes par Type de Billet</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={revenueByType}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => `${value.toFixed(2)} €`} />
                      <Legend />
                      <Bar dataKey="montant" fill="#10b981" name="Montant (€)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

export default Dashboard
