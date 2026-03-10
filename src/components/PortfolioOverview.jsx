import React, { useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, PieChart, Trash2 } from 'lucide-react';

const PortfolioOverview = ({ portfolio, cryptoData, onClearAllPositions }) => {
  if (!portfolio || !cryptoData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const overview = portfolio.getPortfolioOverview(cryptoData);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">我的投资组合</h2>
        <div className="flex items-center space-x-2">
          <PieChart className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-gray-600">实时估值</span>
        </div>
      </div>

      {/* 总资产概览 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">总资产</p>
              <p className="text-2xl font-bold">¥{overview.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</p>
            </div>
            <Wallet className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">现金余额</p>
              <p className="text-2xl font-bold">¥{overview.cash.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</p>
            </div>
            <Wallet className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className={`bg-gradient-to-r ${overview.profitLoss >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-lg p-4 text-white`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${overview.profitLoss >= 0 ? 'text-green-100' : 'text-red-100'}`}>总盈亏</p>
              <p className="text-2xl font-bold">
                {overview.profitLoss >= 0 ? '+' : ''}¥{overview.profitLoss.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            {overview.profitLoss >= 0 ? (
              <TrendingUp className="w-8 h-8 text-green-200" />
            ) : (
              <TrendingDown className="w-8 h-8 text-red-200" />
            )}
          </div>
        </div>

        <div className={`bg-gradient-to-r ${overview.returnRate >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-lg p-4 text-white`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${overview.returnRate >= 0 ? 'text-green-100' : 'text-red-100'}`}>收益率</p>
              <p className="text-2xl font-bold">
                {overview.returnRate >= 0 ? '+' : ''}{overview.returnRate}%
              </p>
            </div>
            {overview.returnRate >= 0 ? (
              <TrendingUp className="w-8 h-8 text-green-200" />
            ) : (
              <TrendingDown className="w-8 h-8 text-red-200" />
            )}
          </div>
        </div>
      </div>

      {/* 持仓详情 */}
      <div className="overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">持仓详情</h3>
          {overview.positions.length > 0 && (
            <button
              onClick={onClearAllPositions}
              className="flex items-center space-x-1 px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span>一键清仓</span>
            </button>
          )}
        </div>
        
        {overview.positions.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">代币</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">持仓数量</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">成本价</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">当前价</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">市值</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">盈亏</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">占比</th>
              </tr>
            </thead>
            <tbody>
              {overview.positions.map((position) => (
                <tr key={position.symbol} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{position.symbol.slice(0, 2)}</span>
                      </div>
                      <span className="font-medium text-gray-900">{position.symbol}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono text-gray-900">{position.amount.toFixed(4)}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono text-gray-600">¥{position.avgPrice.toFixed(2)}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono text-gray-900">¥{position.currentPrice.toFixed(2)}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono text-gray-900">¥{position.currentValue.toFixed(2)}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      {position.profitLoss > 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : position.profitLoss < 0 ? (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      ) : null}
                      <span className={`font-mono ${position.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {position.profitLoss > 0 ? '+' : ''}¥{position.profitLoss.toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm">
                      {position.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <PieChart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>暂无持仓</p>
            <p className="text-sm">开始交易来建立您的投资组合</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioOverview;
