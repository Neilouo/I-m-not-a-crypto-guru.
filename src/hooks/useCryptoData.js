import { useQuery } from '@tanstack/react-query';
import { fetchCryptoData, fetchTokenDetail } from '../services/cryptoService.js';

// 获取代币列表数据
export const useCryptoData = () => {
  return useQuery({
    queryKey: ['cryptoData'],
    queryFn: fetchCryptoData,
    refetchInterval: 5 * 60 * 1000, // 每5分钟刷新
    staleTime: 1 * 60 * 1000, // 1分钟后数据过期
  });
};

// 获取单个代币详细数据
export const useTokenDetail = (symbol) => {
  return useQuery({
    queryKey: ['tokenDetail', symbol],
    queryFn: () => fetchTokenDetail(symbol),
    enabled: !!symbol,
    refetchInterval: 30 * 1000, // 每30秒刷新
    staleTime: 10 * 1000, // 10秒后数据过期
  });
};

// 获取市场概览数据
export const useMarketOverview = () => {
  const { data: cryptoData, isLoading, error } = useCryptoData();

  if (!cryptoData) {
    return { data: null, isLoading, error };
  }

  const totalMarketCap = cryptoData.reduce((sum, token) => sum + token.marketCap, 0);
  const totalVolume = cryptoData.reduce((sum, token) => sum + token.volume, 0);
  const gainers = cryptoData.filter(token => token.changePercent > 0).length;
  const losers = cryptoData.filter(token => token.changePercent < 0).length;

  return {
    data: {
      totalMarketCap,
      totalVolume,
      gainers,
      losers,
      tokens: cryptoData
    },
    isLoading,
    error
  };
};
