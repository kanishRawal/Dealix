import { load } from 'cheerio';
import { scrapeWithBrowser } from './scraper';
import { SearchResult } from './searchService';

export async function comparePrices(title: string): Promise<SearchResult[]> {
  const results: SearchResult[] = [];

  // Try to search Flipkart
  try {
    const flipkartUrl = `https://www.flipkart.com/search?q=${encodeURIComponent(title)}`;
    const flipkartHtml = await scrapeWithBrowser(flipkartUrl);
    const $fk = load(flipkartHtml);

    // Flipkart list view or grid view item
    const firstItem = $fk('div.cPHDOP.col-12-12, div.slAVV4').first();
    if (firstItem.length > 0) {
      const fkTitle = firstItem.find('div.KzDlHZ, a.wjcEIp').first().text().trim();
      let fkUrl = firstItem.find('a.CGtC98, a.VJA3rP').first().attr('href');
      if (fkUrl && !fkUrl.startsWith('http')) {
        fkUrl = `https://www.flipkart.com${fkUrl}`;
      }
      const fkImage = firstItem.find('img.DByuf4, img.CXW8mj').first().attr('src') || '';
      const fkPriceText = firstItem.find('div.Nx9bqj').first().text().replace(/[₹,]/g, '');
      const fkPrice = fkPriceText ? parseFloat(fkPriceText) : null;

      if (fkTitle && fkUrl && fkPrice) {
        results.push({
          title: fkTitle,
          url: fkUrl,
          imageUrl: fkImage,
          price: fkPrice,
          platform: 'Flipkart',
        });
      }
    }
  } catch (err) {
    console.error('Flipkart comparison error', err);
  }

  // Try to search Croma
  try {
    const cromaUrl = `https://www.croma.com/searchB?q=${encodeURIComponent(title)}%3Arelevance&text=${encodeURIComponent(title)}`;
    const cromaHtml = await scrapeWithBrowser(cromaUrl);
    const $cr = load(cromaHtml);

    const firstCromaItem = $cr('.product-item').first();
    if (firstCromaItem.length > 0) {
      const crTitle = firstCromaItem.find('.product-title a').text().trim();
      let crUrl = firstCromaItem.find('.product-title a').attr('href');
      if (crUrl && !crUrl.startsWith('http')) {
        crUrl = `https://www.croma.com${crUrl}`;
      }
      const crImage = firstCromaItem.find('img.product-img').attr('src') || '';
      const crPriceText = firstCromaItem.find('.amount').first().text().replace(/[₹,]/g, '');
      const crPrice = crPriceText ? parseFloat(crPriceText) : null;

      if (crTitle && crUrl && crPrice) {
        results.push({
          title: crTitle,
          url: crUrl,
          imageUrl: crImage,
          price: crPrice,
          platform: 'Croma',
        });
      }
    }
  } catch (err) {
    console.error('Croma comparison error', err);
  }

  return results;
}
