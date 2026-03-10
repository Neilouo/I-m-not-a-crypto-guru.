import React, { useState, useEffect } from 'react';
import { getHistoricalInvestmentResults, getHistoricalLeaderboardSnapshots, getUserInvestmentHistory } from '../services/databaseService.js';
import { TrendingUp, TrendingDown, Clock, Database, BarChart3 } from 'lucide-react';

const HistoryView = ({ userId = 'user' }) => {
  const [investmentHistory, setInvestmentHistory] = useState([]);
  const [userInvestmentHistory, setUserInvestmentHistory] = useState([]);
  const [leaderboardHistory, setLeaderboardHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('investment');

  useEffect(() => {
    const fetchHistoryData = async () => {
      setLoading(true);
      setError(null);

      try {
        // 获取历史投资结果
        const investmentResult = await getHistoricalInvestmentResults(50);
        if (investmentResult.success) {
          setInvestmentHistory(investmentResult.data);
        } else {
          setError('获取投资历史数据失败');
        }

        // 获取用户投资历史
        const userInvestmentResult = await getUserInvestmentHistory(userId, 50);
        if (userInvestmentResult.success) {
          setUserInvestmentHistory(userInvestmentResult.data);
        } else {
          setError('获取用户投资历史数据失败');
        }

        // 获取历史排行榜快照
        const leaderboardResult = await getHistoricalLeaderboardSnapshots(10);
        if (leaderboardResult.success) {
          setLeaderboardHistory(leaderboardResult.data);
        } else {
          setError('获取排行榜历史数据失败');
        }
      } catch (err) {
        setError('获取历史数据时发生错误');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistoryData();
  }, [userId]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-gray-600">加载历史数据中...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">历史数据</h2>
        <div className="flex items-center space-x-2">
          <Database className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-gray-600">数据库存储</span>
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex space-x-1 mb-6">
        <button
          onClick={() => setActiveTab('investment')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'investment'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          投资历史
        </button>
        <button
          onClick={() => setActiveTab('userInvestment')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'userInvestment'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          我的投资
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'leaderboard'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          排行榜历史
        </button>
      </div>

      {/* 智能体投资历史 */}
      {activeTab === 'investment' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">时间</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">智能体</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">类型</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">总资产</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">盈亏</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">收益率</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">持仓</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">交易次数</th>
              </tr>
            </thead>
            <tbody>
              {investmentHistory.map((record) => (
                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(record.created_at).toLocaleString('zh-CN')}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{record.agent_name}</div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-gray-600">{record.agent_personality}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono text-gray-900">
                      ¥{record.total_value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      {record.profit_loss > 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : record.profit_loss < 0 ? (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      ) : null}
                      <span className={`font-mono ${record.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {record.profit_loss > 0 ? '+' : ''}¥{record.profit_loss.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className={`font-mono font-semibold ${record.return_rate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {record.return_rate > 0 ? '+' : ''}{record.return_rate.toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm">
                      {record.position_count}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm">
                      {record.trade_count}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 用户投资历史 */}
      {activeTab === 'userInvestment' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">时间</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">用户ID</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">总资产</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">盈亏</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">收益率</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">持仓</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">交易次数</th>
              </tr>
            </thead>
            <tbody>
              {userInvestmentHistory.map((record) => (
                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(record.created_at).toLocaleString('zh-CN')}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{record.user_id}</div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="font-mono text-gray-900">
                      ¥{record.total_value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      {record.profit_loss > 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : record.profit_loss < 0 ? (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      ) : null}
                      <span className={`font-mono ${record.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {record.profit_loss > 0 ? '+' : ''}¥{record.profit_loss.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className={`font-mono font-semibold ${record.return_rate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {record.return_rate > 0 ? '+' : ''}{record.return_rate.toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm">
                      {record.position_count}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm">
                      {record.trade_count}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 排行榜历史 */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-6">
          {leaderboardHistory.map((snapshot) => (
            <div key={snapshot.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  排行榜快照 - {new Date(snapshot.snapshot_time).toLocaleString('zh-CN')}
                </h3>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {snapshot.total_participants} 位参与者
                  </span>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 font-semibold text-gray-700">排名</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-700">参与者</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-700">类型</th>
                      <th className="text-right py-2 px-3 font-semibold text-gray-700">总资产</th>
                      <th className="text-right py-2 px-3 font-semibold text-gray-700">收益率</th>
                      <th className="text-center py-2 px-3 font-semibold text-gray-700">持仓</th>
                      <th className="text-center py-2 px-3 font-semibold text-gray-700">交易次数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.participant_data.map((participant, index) => (
                      <tr key={participant.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-3">
                          <span className="font-medium text-gray-900">#{index + 1}</span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-gray-900">{participant.name}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-sm text-gray-600">{participant.personality}</span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className="font-mono text-gray-900">
                            ¥{participant.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className={`font-mono font-semibold ${participant.returnRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {participant.returnRate > 0 ? '+' : ''}{participant.returnRate.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm">
                            {participant.positionCount}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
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
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryView;
