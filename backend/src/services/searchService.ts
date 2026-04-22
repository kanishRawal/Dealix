import { load } from 'cheerio';
import { scrapeWithBrowser } from './scraper';

export interface SearchResult {
  title: string;
  url: string;
  imageUrl: string;
  price: number | null;
  platform: string;
}

export async function searchProducts(query: string): Promise<SearchResult[]> {
  const searchUrl = `https://www.amazon.in/s?k=${encodeURIComponent(query)}`;
  
  try {
    const html = await scrapeWithBrowser(searchUrl);
    const $ = load(html);
    const results: SearchResult[] = [];

    // Amazon search result selector
    $('[data-component-type="s-search-result"]').each((i, el) => {
      if (results.length >= 10) return; // Limit to top 10

      const $el = $(el);
      const title = $el.find('h2 a span').text().trim();
      let url = $el.find('h2 a').attr('href');
      
      if (url && !url.startsWith('http')) {
        url = `https://www.amazon.in${url}`;
      }

      // Sometimes amazon uses img.s-image
      const imageUrl = $el.find('img.s-image').attr('src') || '';

      // Find price
      const priceText = $el.find('.a-price-whole').first().text().replace(/[,]/g, '');
      const price = priceText ? parseFloat(priceText) : null;

      if (title && url) {
        results.push({
          title,
          url,
          imageUrl,
          price,
          platform: 'Amazon',
        });
      }
    });

    return results;
  } catch (error) {
    console.error('Error searching products:', error);
    return [];
  }
}
