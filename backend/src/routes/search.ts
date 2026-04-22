import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { searchProducts } from '../services/searchService';
import { comparePrices } from '../services/compareService';

const router = Router();

// Require auth
router.use(authMiddleware);

// Search products
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query) {
      res.status(400).json({ error: 'Search query is required' });
      return;
    }

    const results = await searchProducts(query);
    res.json(results);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
});

// Compare prices across platforms
router.get('/compare', async (req: AuthRequest, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query) {
      res.status(400).json({ error: 'Product title is required' });
      return;
    }

    const results = await comparePrices(query);
    res.json(results);
  } catch (error) {
    console.error('Compare error:', error);
    res.status(500).json({ error: 'Failed to compare prices' });
  }
});

export default router;
