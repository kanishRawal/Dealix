import { useState } from 'react';
import api from '../api/client';
import CompareModal from '../components/CompareModal';

interface SearchResult {
  title: string;
  url: string;
  imageUrl: string;
  price: number | null;
  platform: string;
}

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SearchResult | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setHasSearched(true);
    try {
      const response = await api.get(`/search`, { params: { q: query } });
      setResults(response.data);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Discover Best Prices</h1>
        <p>Search millions of products across the Indian market to track the lowest price instantly.</p>
        
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input 
              type="text" 
              placeholder="E.g., Samsung Galaxy S24 Ultra, Macbook Air M3..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <button type="submit" className="btn btn-primary search-btn" disabled={loading || !query.trim()}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      <div className="search-results-container">
        {loading && (
          <div className="search-skeleton-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="search-skeleton-card">
                <div className="skeleton-img"></div>
                <div className="skeleton-text"></div>
                <div className="skeleton-text short"></div>
              </div>
            ))}
          </div>
        )}

        {!loading && hasSearched && results.length === 0 && (
          <div className="no-results-state">
            <p>No products found matching "{query}"</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="search-grid">
            {results.map((product, i) => (
              <div key={i} className="search-card" onClick={() => setSelectedProduct(product)}>
                <div className="search-card-img">
                  {product.imageUrl ? <img src={product.imageUrl} alt="" /> : <div className="placeholder-img" />}
                </div>
                <div className="search-card-content">
                  <span className="platform-tag">{product.platform}</span>
                  <h3 className="product-title" title={product.title}>{product.title}</h3>
                  <div className="price-tag">
                    {product.price ? `₹${product.price.toLocaleString('en-IN')}` : 'Price not found'}
                  </div>
                </div>
                <div className="search-card-overlay">
                  <button className="btn btn-primary">Compare Market</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedProduct && (
        <CompareModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}

      <style>{`
        .search-page {
          display: flex;
          flex-direction: column;
          gap: 3rem;
          padding: 2rem 0;
        }

        .search-header {
          text-align: center;
          max-width: 800px;
          margin: 0 auto;
        }

        .search-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 1rem;
          letter-spacing: -0.02em;
        }

        .search-header p {
          font-size: 1.125rem;
          color: var(--text-muted);
          margin-bottom: 2.5rem;
        }

        .search-form {
          display: flex;
          gap: 1rem;
          max-width: 600px;
          margin: 0 auto;
        }

        .search-input-wrapper {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 1.25rem;
          width: 20px;
          height: 20px;
          color: var(--text-muted);
        }

        .search-input {
          width: 100%;
          padding: 1.25rem 1.25rem 1.25rem 3.5rem;
          font-size: 1.125rem;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
          color: var(--text);
          transition: all 0.2s;
          box-shadow: var(--shadow-sm);
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
        }

        .search-btn {
          padding: 0 2rem;
          font-size: 1.125rem;
          border-radius: 12px;
          white-space: nowrap;
        }

        .search-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 2rem;
        }

        .search-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          display: flex;
          flex-direction: column;
        }

        .search-card:hover {
          transform: translateY(-4px);
          border-color: var(--primary);
          box-shadow: var(--shadow-lg);
        }

        .search-card-img {
          height: 200px;
          background: var(--background);
          padding: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .search-card-img img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          transition: transform 0.3s;
        }

        .search-card:hover .search-card-img img {
          transform: scale(1.05);
        }

        .search-card-content {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          flex: 1;
        }

        .platform-tag {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 700;
          color: var(--primary);
        }

        .product-title {
          font-size: 1.125rem;
          font-weight: 500;
          color: var(--text);
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          line-height: 1.5;
        }

        .price-tag {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text);
          margin-top: auto;
        }

        .search-card-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .search-card:hover .search-card-overlay {
          opacity: 1;
        }

        /* Skeletons */
        .search-skeleton-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 2rem;
        }

        .search-skeleton-card {
          height: 380px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .skeleton-img {
          height: 200px;
          background: var(--border);
          border-radius: 8px;
          animation: pulse 1.5s infinite ease-in-out;
        }

        .skeleton-text {
          height: 1.5rem;
          background: var(--border);
          border-radius: 4px;
          animation: pulse 1.5s infinite ease-in-out;
        }

        .skeleton-text.short {
          width: 50%;
        }

        @keyframes pulse {
          0% { opacity: 0.5; }
          50% { opacity: 0.8; }
          100% { opacity: 0.5; }
        }

        .no-results-state {
          text-align: center;
          padding: 4rem;
          color: var(--text-muted);
          background: var(--surface);
          border: 1px dashed var(--border);
          border-radius: 16px;
        }

        @media (max-width: 640px) {
          .search-form {
            flex-direction: column;
          }
          .search-header h1 {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
}
