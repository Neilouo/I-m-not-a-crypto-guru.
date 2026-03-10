import React from 'react';
import { Trophy, TrendingUp, TrendingDown, User, Bot } from 'lucide-react';

const Leaderboard = ({ participants, cryptoData }) => {
  // 计算参与者数据
  const calculateParticipantData = (participant) => {
    const totalValue = participant.calculateTotalValue(cryptoData);
    const profitLoss = totalValue - 100000;
    const returnRate = ((totalValue - 100000) / 100000 * 100).toFixed(2);
    
    return {
      ...participant,
      totalValue,
      profitLoss,
      returnRate,
      positionCount: Object.keys(participant.positions).length,
      tradeCount: participant.trades.length
    };
  };

  // 排序参与者
  const sortedParticipants = participants
    .map(calculateParticipantData)
    .sort((a, b) => {
      if (b.returnRate !== a.returnRate) {
        return b.returnRate - a.returnRate;
      }
      if (b.profitLoss !== a.profitLoss) {
        return b.profitLoss - a.profitLoss;
      }
      return a.tradeCount - b.tradeCount;
    });

  const getRankIcon = (rank) => {
    if (rank === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 1) return <Trophy className="w-5 h-5 text-gray-400" />;
    if (rank === 2) return <Trophy className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold">{rank + 1}</span>;
  };

  const getReturnColor = (returnRate) => {
    if (returnRate > 0) return 'text-green-600';
    if (returnRate < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">投资排行榜</h2>
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-green-500" />
          <span className="text-sm text-gray-600">实时更新</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">排名</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">参与者</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">总资产</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">盈亏</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">收益率</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-700">持仓</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-700">交易次数</th>
            </tr>
          </thead>
          <tbody>
            {sortedParticipants.map((participant, index) => (
              <tr key={participant.id || 'user'} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div className="flex items-center">
                    {getRankIcon(index)}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {participant.id === 'user' ? (
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                          <User className="w-6 h-6 text-white" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                          <Bot className="w-6 h-6 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 flex items-center">
                        {participant.id === 'user' ? '用户' : participant.name}
                        {participant.id === 'user' && (
                          <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                            当前用户
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {participant.id === 'user' ? '投资者' : participant.personality}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="font-mono text-gray-900">
                    ¥{participant.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end space-x-1">
                    {participant.profitLoss > 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : participant.profitLoss < 0 ? (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    ) : null}
                    <span className={`font-mono ${getReturnColor(participant.profitLoss)}`}>
                      {participant.profitLoss > 0 ? '+' : ''}¥{participant.profitLoss.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={`font-mono font-semibold ${getReturnColor(participant.returnRate)}`}>
                    {participant.returnRate > 0 ? '+' : ''}{participant.returnRate}%
                  </span>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm">
                    {participant.positionCount}
                  </span>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm">
                    {participant.tradeCount}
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

export default Leaderboard;
