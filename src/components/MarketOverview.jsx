import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';

const MarketOverview = ({ marketData }) => {
  if (!marketData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const { totalMarketCap, totalVolume, gainers, losers, tokens } = marketData;

  const stats = [
    {
      title: '总市值',
      value: `$${(totalMarketCap / 1000000).toFixed(2)}M`,
      icon: DollarSign,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: '24h成交量',
      value: `$${(totalVolume / 1000000).toFixed(2)}M`,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: '上涨代币',
      value: gainers,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: '下跌代币',
      value: losers,
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">市场概览</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} rounded-full p-3`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">代币</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">价格</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">24h涨跌</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">成交量</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">市值</th>
            </tr>
          </thead>
          <tbody>
            {tokens.map((token) => (
              <tr key={token.symbol} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{token.symbol.slice(0, 2)}</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{token.symbol}</div>
                      <div className="text-sm text-gray-500">{token.name}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="font-mono text-gray-900">
                    ${token.price.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end space-x-1">
                    {token.changePercent > 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                    <span className={`font-mono ${token.changePercent > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {token.changePercent > 0 ? '+' : ''}{token.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="font-mono text-gray-600">
                    ${(token.volume / 1000).toFixed(0)}K
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="font-mono text-gray-600">
                    ${(token.marketCap / 1000000).toFixed(2)}M
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarketOverview;
