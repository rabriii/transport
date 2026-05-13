import { Link } from 'react-router-dom'
import { useState } from 'react'

function HomePage({ token }) {
  const [isAnimating, setIsAnimating] = useState(false)

  const handleExploreClick = (e) => {
    e.preventDefault()
    setIsAnimating(true)
    
    // Scroll vers la section features
    const featuresSection = document.getElementById('features')
    if (featuresSection) {
      featuresSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      })
    }
    
    // Arrêter l'animation après quelques secondes
    setTimeout(() => setIsAnimating(false), 60)
  }
  return (
    <main className="page-container">
     
      <section className="hero">
        <div className="hero-copy">
          <br /><br />
          <h1>Suivez les recettes de transport régional avec clarté et style.</h1>
          <p>
            Un tableau de bord visuel pensé pour les équipes de transport, avec des données
            de recettes rapides, une navigation fluide et une expérience inspirée du voyage.
          </p>
          <div className="hero-actions">
            <Link to={token ? '/dashboard' : '/login'} className="button-primary">
              Commencer
            </Link>
            <button onClick={handleExploreClick} className="button-secondary">
              Explorer le trajet
            </button>
          </div>
          <div className="hero-highlights">
            <div>
              <strong>+120 trajets</strong>
              <p>Suivi optimisé par ligne et par véhicule.</p>
            </div>
            <div>
              <strong>Visibilité instantanée</strong>
              <p>Un dashboard pensé pour vos décisions rapides.</p>
            </div>
            <div>
              <strong>Connexion sécurisée</strong>
              <p>Accès protégé sur chaque page.</p>
            </div>
          </div>

          <div className="hero-metrics">
            <div className="metric-pill">
              <strong>Rapidité</strong>
              <p>Accès instantané aux recettes et aux graphiques clés.</p>
            </div>
            <div className="metric-pill">
              <strong>Contrôle</strong>
              <p>Analysez rentabilité, tickets et performance des lignes.</p>
            </div>
            <div className="metric-pill">
              <strong>Export</strong>
              <p>Générez simplement des PDF de reçus et de factures.</p>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className={`travel-card ${isAnimating ? 'animating' : ''}`}>
            <div className="travel-card-header">
              <div className="travel-label">Tableau de bord du réseau</div>
              <div className="travel-badge">Voyage régional</div>
            </div>
            <div className="travel-map">
              <div className="route-start">🟢 Départ</div>
              <div className="route-end">🏁 Arrivée</div>
              <div className="route-line" />
              <div className="bus-icon">🚌</div>
              <div className={`station station-a ${isAnimating ? 'active' : ''}`}>Gare</div>
              <div className={`station station-b ${isAnimating ? 'active' : ''}`}>Aéroport</div>
              <div className={`station station-c ${isAnimating ? 'active' : ''}`}>Centre-ville</div>
            </div>
            <div className="travel-summary">
              <div>
                <span>Bus 12</span>
                <strong>8 500 €</strong>
              </div>
              <div>
                <span>Passagers</span>
                <strong>1 240</strong>
              </div>
              <div>
                <span>Recette</span>
                <strong>+12 %</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid-3" id="features">
        <article className="feature-card feature-travel">
          <div className="feature-icon">🚌</div>
          <h3>Trajets détaillés</h3>
          <p>Analysez chaque recette par ligne, véhicule et type de billet.</p>
        </article>
        <article className="feature-card feature-travel">
          <div className="feature-icon">🌿</div>
          <h3>Ambiance verte</h3>
          <p>Une expérience visuelle apaisante adaptée au secteur du transport.</p>
        </article>
        <article className="feature-card feature-travel">
          <div className="feature-icon">📊</div>
          <h3>Indicateurs de voyage</h3>
          <p>Des données claires pour piloter la performance du réseau.</p>
        </article>
      </section>

      <section className="home-extra">
        <div className="home-insight-card">
          <h3>Une vue complète du transport</h3>
          <p>Suivez les recettes, les conditions de trajet et les performances de chaque ligne en un seul endroit.</p>
        </div>
        <div className="home-insight-card">
          <h3>Des rapports professionnels</h3>
          <p>Générez des reçus PDF et une facture totale avec bénéfices et pertes pour vos réunions de pilotage.</p>
        </div>
        <div className="home-insight-card">
          <h3>Conçu pour les équipes terrain</h3>
          <p>Une interface claire, des actions rapides et une navigation fluide pour vos contrôleurs et managers.</p>
        </div>
      </section>
    </main>
  )
}

export default HomePage
