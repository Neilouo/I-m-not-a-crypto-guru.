import axios from 'axios';

// 真实代币数据API配置
const API_BASE_URL = 'https://api.coingecko.com/api/v3';

// 代币映射表（CoinGecko API使用的ID）
const COINGECKO_TOKEN_IDS = {
  'BTC': 'bitcoin',
  'ETH': 'ethereum',
  'SOL': 'solana',
  'ADA': 'cardano',
  'DOT': 'polkadot',
  'AVAX': 'avalanche-2',
  'MATIC': 'matic-network',
  'LINK': 'chainlink',
  'UNI': 'uniswap',
  'ATOM': 'cosmos',
  'ALGO': 'algorand',
  'XRP': 'ripple'
};

// 获取实时代币数据
export const fetchCryptoData = async () => {
  try {
    // 构建代币ID列表
    const tokenIds = Object.values(COINGECKO_TOKEN_IDS).join(',');
    
    // 调用CoinGecko API获取市场数据
    const response = await axios.get(`${API_BASE_URL}/coins/markets`, {
      params: {
        vs_currency: 'usd',
        ids: tokenIds,
        order: 'market_cap_desc',
        per_page: 12,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h'
      }
    });

    // 转换API响应数据为我们的格式
    return response.data.map(coin => {
      const symbol = Object.keys(COINGECKO_TOKEN_IDS).find(
        key => COINGECKO_TOKEN_IDS[key] === coin.id
      );
      
      return {
        symbol: symbol || coin.symbol.toUpperCase(),
        name: coin.name,
        price: coin.current_price,
        change: coin.price_change_24h,
        changePercent: coin.price_change_percentage_24h,
        volume: coin.total_volume,
        marketCap: coin.market_cap
      };
    });
  } catch (error) {
    console.error('获取代币数据失败:', error);
    // 如果API调用失败，返回模拟数据作为备用
    return getFallbackData();
  }
};

// 获取单个代币详细数据
export const fetchTokenDetail = async (symbol) => {
  try {
    const tokenId = COINGECKO_TOKEN_IDS[symbol];
    if (!tokenId) {
      throw new Error(`不支持的代币: ${symbol}`);
    }

    // 获取代币详细信息
    const response = await axios.get(`${API_BASE_URL}/coins/${tokenId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
        sparkline: false
      }
    });

    const coin = response.data;
    
    return {
      symbol: symbol,
      name: coin.name,
      price: coin.market_data.current_price.usd,
      change: coin.market_data.price_change_24h,
      changePercent: coin.market_data.price_change_percentage_24h,
      volume: coin.market_data.total_volume.usd,
      marketCap: coin.market_data.market_cap.usd,
      orderBook: {
        bids: Array.from({ length: 5 }, (_, i) => ({
          price: coin.market_data.current_price.usd * (1 - (i + 1) * 0.001),
          amount: Math.floor(Math.random() * 1000) + 100
        })),
        asks: Array.from({ length: 5 }, (_, i) => ({
          price: coin.market_data.current_price.usd * (1 + (i + 1) * 0.001),
          amount: Math.floor(Math.random() * 1000) + 100
        }))
      }
    };
  } catch (error) {
    console.error(`获取代币 ${symbol} 详细信息失败:`, error);
    // 如果API调用失败，返回模拟数据作为备用
    return getFallbackTokenDetail(symbol);
  }
};

// 备用数据（当API不可用时使用）
const getFallbackData = () => {
  const CRYPTO_TOKENS = [
    { symbol: 'BTC', name: '比特币', basePrice: 43250 },
    { symbol: 'ETH', name: '以太坊', basePrice: 2680 },
    { symbol: 'SOL', name: '索拉纳', basePrice: 98.5 },
    { symbol: 'ADA', name: '艾达币', basePrice: 0.48 },
    { symbol: 'DOT', name: '波卡', basePrice: 7.2 },
    { symbol: 'AVAX', name: '雪崩', basePrice: 36.8 },
    { symbol: 'MATIC', name: '多边形', basePrice: 0.89 },
    { symbol: 'LINK', name: '链链接', basePrice: 14.6 },
    { symbol: 'UNI', name: '独角兽', basePrice: 6.4 },
    { symbol: 'ATOM', name: '宇宙', basePrice: 9.8 },
    { symbol: 'ALGO', name: '阿尔戈', basePrice: 0.18 },
    { symbol: 'XRP', name: '瑞波币', basePrice: 0.52 }
  ];

  return CRYPTO_TOKENS.map(token => {
    const changePercent = (Math.random() - 0.5) * 0.1; // -5% 到 +5%
    const newPrice = token.basePrice * (1 + changePercent);
    
    return {
      ...token,
      price: Number(newPrice.toFixed(2)),
      change: Number((newPrice - token.basePrice).toFixed(2)),
      changePercent: Number((changePercent * 100).toFixed(2)),
      volume: Math.floor(Math.random() * 10000000) + 1000000,
      marketCap: Number((newPrice * 1000000).toFixed(0))
    };
  });
};

const getFallbackTokenDetail = (symbol) => {
  const fallbackData = getFallbackData();
  const token = fallbackData.find(t => t.symbol === symbol);
  
  if (!token) return null;
  
  return {
    ...token,
    orderBook: {
      bids: Array.from({ length: 5 }, (_, i) => ({
        price: token.price * (1 - (i + 1) * 0.001),
        amount: Math.floor(Math.random() * 1000) + 100
      })),
      asks: Array.from({ length: 5 }, (_, i) => ({
        price: token.price * (1 + (i + 1) * 0.001),
        amount: Math.floor(Math.random() * 1000) + 100
      }))
    }
  };
};
