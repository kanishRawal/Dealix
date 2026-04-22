import { useState, useEffect } from 'react';
import api, { productsApi } from '../api/client';
import { useToast } from '../context/ToastContext';

interface SearchResult {
  title: string;
  url: string;
  imageUrl: string;
  price: number | null;
  platform: string;
}

interface CompareModalProps {
  product: SearchResult;
  onClose: () => void;
}

export default function CompareModal({ product, onClose }: CompareModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [addingProduct, setAddingProduct] = useState<string | null>(null);

  useEffect(() => {
    async function fetchComparisons() {
      try {
        const response = await api.get(`/search/compare`, { params: { q: product.title } });
        
        const allResults = [...response.data];
        if (!allResults.some((r: SearchResult) => r.platform === product.platform)) {
          allResults.push(product);
        }
        
        // Sort by price ascending
        allResults.sort((a, b) => (a.price || 0) - (b.price || 0));
        setResults(allResults);
      } catch (err) {
        console.error(err);
        showToast('Failed to compare prices', 'error');
      } finally {
        setLoading(false);
      }
    }
    
    fetchComparisons();
  }, [product, showToast]);

  const handleTrack = async (url: string) => {
    setAddingProduct(url);
    try {
      const response = await productsApi.create(url);

      if ('needsReview' in response.data && response.data.needsReview) {
          showToast('Added successfully, but price verification is needed.', 'success');
          onClose();
          return;
      }

      showToast('Product added to tracking!', 'success');
      onClose();
    } catch (error: any) {
      if (error.response?.data?.error) {
        showToast(error.response.data.error, 'error');
      } else {
        showToast('Failed to add product', 'error');
      }
    } finally {
      setAddingProduct(null);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content compare-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Best Market Prices</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="compare-header">
            <div className="compare-product-image">
                <img src={product.imageUrl} alt="" />
            </div>
            <h3 className="compare-product-title">{product.title}</h3>
        </div>

        <div className="compare-results">
          {loading ? (
            <div className="compare-loading">
              <span className="spinner"></span>
              <p>Scanning Croma, Flipkart, and Amazon...</p>
            </div>
          ) : (
            <div className="compare-list">
              {results.length === 0 && <p className="no-results">No alternative prices found.</p>}
              {results.map((res, i) => (
                <div key={i} className={`compare-item ${i === 0 ? 'best-price' : ''}`}>
                  <div className="compare-item-info">
                    <span className="compare-platform">{res.platform}</span>
                    <span className="compare-price">₹{res.price?.toLocaleString('en-IN') || 'Unknown'}</span>
                  </div>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleTrack(res.url)}
                    disabled={addingProduct === res.url}
                  >
                    {addingProduct === res.url ? 'Tracking...' : 'Track'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`
        .compare-modal {
            max-width: 500px;
        }
        .compare-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1.5rem;
            padding-bottom: 1.5rem;
            border-bottom: 1px solid var(--border);
        }
        .compare-product-image {
            width: 60px;
            height: 60px;
            background: var(--background);
            border-radius: 8px;
            padding: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .compare-product-image img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }
        .compare-product-title {
            font-size: 1rem;
            font-weight: 500;
            color: var(--text);
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            margin: 0;
        }
        .compare-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
            padding: 2rem 0;
            color: var(--text-muted);
        }
        .compare-list {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
        }
        .compare-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem;
            background: var(--background);
            border: 1px solid var(--border);
            border-radius: 8px;
            transition: border-color 0.2s;
        }
        .compare-item.best-price {
            border-color: var(--primary);
            background: rgba(99, 102, 241, 0.05);
        }
        .compare-item-info {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
        }
        .compare-platform {
            font-size: 0.875rem;
            color: var(--text-muted);
            font-weight: 500;
        }
        .compare-price {
            font-size: 1.25rem;
            font-weight: 600;
            color: var(--text);
        }
        .no-results {
            text-align: center;
            color: var(--text-muted);
            padding: 1rem 0;
        }
      `}</style>
    </div>
  );
}
