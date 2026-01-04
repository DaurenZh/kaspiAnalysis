// const axios = require('axios');

// /**
//  * Extracts product ID from Kaspi URL
//  * @param {string} url - Kaspi product URL
//  * @returns {string|null} Product ID or null if not found
//  */
// function extractProductId(url) {
//     const match = url.match(/\/product\/(\d+)\//);
//     return match ? match[1] : null;
// }

// /**
//  * Fetches merchant offers for a product
//  * @param {string} productId - Product ID
//  * @param {string} cityId - City ID (default: 750000000 for Almaty)
//  * @returns {Promise<Object>} Offers data
//  */
// async function fetchOffers(productId, cityId = '750000000') {
//     try {
//         const response = await axios.get(`https://api.kaspi.kz/products/${productId}/offers`, {
//             params: { cityId },
//             headers: {
//                 'Accept': 'application/json',
//                 'User-Agent': 'Mozilla/5.0'
//             }
//         });
//         return response.data;
//     } catch (error) {
//         console.error('Error fetching offers:', error.message);
//         throw error;
//     }
// }

// /**
//  * Parses and formats merchant offers
//  * @param {Object} offersData - Raw offers data from API
//  * @returns {Array} Formatted merchant offers sorted by price (ascending)
//  */
// function parseOffers(offersData) {
//     if (!offersData || !offersData.data) return [];

//     return offersData.data
//         .map(offer => ({
//             id: offer.id,
//             price: offer.price.value,
//             currency: offer.price.currency,
//             shopName: offer.shop.name,
//             productId: offer.productId,
//             url: offer.product.url
//         }))
//         .sort((a, b) => a.price - b.price);
// }

// /**
//  * Main function to parse Kaspi product offers
//  * @param {string} url - Kaspi product URL
//  * @param {string} cityId - City ID (optional)
//  * @returns {Promise<Object>} Object with top10 and all merchants
//  */
// async function parseKaspiProduct(url, cityId = '750000000') {
//     try {
//         const productId = extractProductId(url);

//         if (!productId) {
//             throw new Error('Invalid Kaspi URL. Could not extract product ID.');
//         }

//         console.log(`Fetching offers for product ID: ${productId}`);

//         const offersData = await fetchOffers(productId, cityId);
//         const merchants = parseOffers(offersData);

//         console.log(`Found ${merchants.length} merchants`);

//         return {
//             productId,
//             url,
//             total: merchants.length,
//             top10: merchants.slice(0, 10),
//             all: merchants
//         };
//     } catch (error) {
//         console.error('Error parsing Kaspi product:', error.message);
//         throw error;
//     }
// }

// // Export functions
// module.exports = {
//     parseKaspiProduct,
//     extractProductId,
//     fetchOffers,
//     parseOffers
// };


const https = require('https');
const axios = require('axios');

/**
 * Extracts product ID from Kaspi URL
 * @param {string} url - Kaspi product URL
 * @returns {string|null} Product ID or null if not found
 */
function extractProductId(url) {
    // Remove query parameters for easier matching
    const cleanUrl = url.split('?')[0];

    // Try different patterns
    // Pattern 1: /p/product-name-123456789/
    let match = cleanUrl.match(/\/p\/[^\/]+-(\d+)\/?$/);
    if (match) return match[1];

    // Pattern 2: /shop/p/product-name-123456789/
    match = cleanUrl.match(/\/shop\/p\/[^\/]+-(\d+)\/?$/);
    if (match) return match[1];

    // Pattern 3: Just the ID at the end (with or without trailing slash)
    match = cleanUrl.match(/[-\/](\d{8,})\/?$/);
    if (match) return match[1];

    // Pattern 4: Try to find any 8+ digit number in the URL
    match = url.match(/(\d{9,})/);
    if (match) return match[1];

    return null;
}

/**
 * Fetches merchant offers for a product
 * @param {string} productId - Product ID
 * @param {string} cityId - City ID (default: 750000000 for Almaty)
 * @returns {Promise<Object>} Offers data
 */
async function fetchOffers(productId, cityId = '750000000') {
    try {
        const url = `https://kaspi.kz/yml/offer-view/offers/${productId}`;

        const response = await axios.post(url, {
            cityId: cityId,
            page: 0
        }, {
            params: {
                c: cityId
            },
            headers: {
                'Accept': 'application/json',
                'Accept-Language': 'ru-RU,ru;q=0.9',
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'X-Requested-With': 'XMLHttpRequest',
                'Referer': `https://kaspi.kz/shop/p/-${productId}/`
            },
            timeout: 30000,
            validateStatus: (status) => status < 500
        });

        console.log('API Response status:', response.status);
        
        if (response.status !== 200) {
            console.log('Response:', JSON.stringify(response.data, null, 2).substring(0, 500));
            throw new Error(`API returned status ${response.status}`);
        }
        
        console.log('Response data keys:', Object.keys(response.data));

        return response.data;
    } catch (error) {
        if (error.response) {
            console.error('API Error:', error.response.status, error.response.statusText);
            console.error('Response data:', JSON.stringify(error.response.data, null, 2).substring(0, 500));
        } else if (error.code === 'ECONNABORTED') {
            console.error('Request timed out. Try again or check your internet connection.');
        } else {
            console.error('Error:', error.message);
        }
        throw new Error(`Failed to fetch offers: ${error.message}`);
    }
}

/**
 * Parses and formats merchant offers
 * @param {Object} offersData - Raw offers data from API
 * @returns {Array} Formatted merchant offers sorted by price (ascending)
 */
function parseOffers(offersData) {
    console.log('Parsing offers data structure:', JSON.stringify(offersData, null, 2).substring(0, 500));

    if (!offersData.offers || !Array.isArray(offersData.offers)) {
        console.warn('No offers array found in response');
        return [];
    }

    const merchants = offersData.offers.map(offer => ({
        merchantName: offer.merchantName,
        merchantId: offer.merchantId,
        price: offer.price,
        priceWithBonus: offer.priceMinusBonus,
        rating: offer.merchantRating,
        reviewsCount: offer.merchantReviewsQuantity,
        product: offer.title,
        purchaseCount: offer.purchaseCount
    }));

    return merchants.sort((a, b) => a.price - b.price);
}

/**
 * Main function to parse Kaspi product offers
 * @param {string} url - Kaspi product URL
 * @param {string} cityId - City ID (optional)
 * @returns {Promise<Array>} Array of merchant offers
 */
async function parseKaspiProduct(url, cityId = '750000000') {
    try {
        const productId = extractProductId(url);

        if (!productId) {
            throw new Error('Invalid Kaspi URL. Could not extract product ID.');
        }

        console.log(`Fetching offers for product ID: ${productId}`);

        const offersData = await fetchOffers(productId, cityId);
        const merchants = parseOffers(offersData);

        console.log(`Found ${merchants.length} merchants`);

        return merchants;
    } catch (error) {
        console.error('Error parsing Kaspi product:', error.message);
        throw error;
    }
}

// Export functions
module.exports = {
    parseKaspiProduct,
    extractProductId,
    fetchOffers,
    parseOffers
};

// CLI usage
if (require.main === module) {
    const url = process.argv[2];

    if (!url) {
        console.log('Usage: node kaspi-parser.js <kaspi_product_url>');
        console.log('Example: node kaspi-parser.js "https://kaspi.kz/shop/p/generic-sf-400-102531445/"');
        process.exit(1);
    }

    parseKaspiProduct(url)
        .then(merchants => {
            console.log('\n=== Merchant Offers ===\n');
            console.log(JSON.stringify(merchants, null, 2));
        })
        .catch(error => {
            console.error('Failed to parse:', error.message);
            process.exit(1);
        });
}
