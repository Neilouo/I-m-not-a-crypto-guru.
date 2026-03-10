import { useCryptoData, useMarketOverview } from '../hooks/useCryptoData.js';
import { createAgents } from '../services/agentService.js';
import TradingPanel from '../components/TradingPanel.jsx';
import { BarChart3, User, HelpCircle, RefreshCw, TrendingUp, Zap, Activity, AlertTriangle, History, RotateCcw } from 'lucide-react';
import PortfolioOverview from '../components/PortfolioOverview.jsx';
import HistoryView from '../components/HistoryView.jsx';
import React, { useEffect, useState } from 'react';
import { restoreUserPortfolio, createUserPortfolio } from '../services/portfolioService.js';
import { saveUserInvestmentResult, saveLeaderboardSnapshot, saveInvestmentResults } from '../services/databaseService.js';
import Leaderboard from '../components/Leaderboard.jsx';
import OnboardingGuide from '../components/OnboardingGuide.jsx';
import MarketOverview from '../components/MarketOverview.jsx';
const Index = () => {
  const [agents, setAgents] = useState([]);
  const [userPortfolio, setUserPortfolio] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isSimulating, setIsSimulating] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState(new Date());
  const [saveStatus, setSaveStatus] = useState('idle'); // idle, saving, success, error
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userId] = useState('user'); // 用户ID，实际应用中应从认证系统获取
  const [showOnboarding, setShowOnboarding] = useState(false); // 控制新手引导显示
  const [loadingStage, setLoadingStage] = useState(0); // 加载阶段
  const [isInitializing, setIsInitializing] = useState(true); // 初始化状态

  const { data: cryptoData, isLoading, error, refetch } = useCryptoData();
  const { data: marketData } = useMarketOverview();

  // 初始化智能体和用户投资组合
  useEffect(() => {
    const initializeApp = async () => {
      setIsInitializing(true);

      // 创建智能体实例
      const agentInstances = createAgents();
      setAgents(agentInstances);

      // 尝试从数据库恢复用户投资组合
      try {
        const restoredPortfolio = await restoreUserPortfolio(userId);
        setUserPortfolio(restoredPortfolio);
      } catch (error) {
        console.error('恢复用户投资组合失败，创建新的投资组合:', error);
        const newPortfolio = createUserPortfolio();
        setUserPortfolio(newPortfolio);
      }

      setIsInitializing(false);
    };

    initializeApp();
  }, [userId]);

  // 检查是否首次访问，如果是则显示新手引导
  useEffect(() => {
    // 只有当数据加载完成且不是初始化阶段时才检查引导
    if (!isLoading && !isInitializing) {
      const hasVisitedBefore = localStorage.getItem('hasVisitedTradingSystem');
      if (!hasVisitedBefore) {
        setShowOnboarding(true);
        localStorage.setItem('hasVisitedTradingSystem', 'true');
      }
    }
  }, [isLoading, isInitializing]);

  // 保存数据到数据库
  const saveDataToDatabase = async () => {
    if (!cryptoData || !agents.length || !userPortfolio) return;

    setSaveStatus('saving');

    try {
      const allParticipants = [userPortfolio, ...agents];

      // 保存智能体投资结果
      const investmentResult = await saveInvestmentResults(agents, cryptoData);

      // 保存用户投资结果
      const userInvestmentResult = await saveUserInvestmentResult(userPortfolio, cryptoData, userId);

      // 保存用户持仓数据
      const positionsResult = await userPortfolio.savePositionsToDatabase(userId);

      // 保存用户交易记录
      const tradesResult = await userPortfolio.saveTradesToDatabase(userId);

      // 保存排行榜快照
      const leaderboardResult = await saveLeaderboardSnapshot(allParticipants, cryptoData);

      if (investmentResult.success && userInvestmentResult.success &&
      positionsResult.success && tradesResult.success && leaderboardResult.success) {
        setSaveStatus('success');
        setLastSaveTime(new Date());
      } else {
        setSaveStatus('error');
        console.error('保存数据失败:', {
          investmentResult,
          userInvestmentResult,
          positionsResult,
          tradesResult,
          leaderboardResult
        });
      }
    } catch (error) {
      setSaveStatus('error');
      console.error('保存数据时发生错误:', error);
    }

    // 重置状态
    setTimeout(() => setSaveStatus('idle'), 3000);
  };

  // 重置用户投资组合
  const handleResetPortfolio = () => {
    // 显示确认对话框
    const isConfirmed = window.confirm('确定要重置所有交易记录和资金吗？此操作不可撤销。');

    if (isConfirmed) {
      // 创建新的投资组合实例（自动重置为初始状态）
      const newPortfolio = createUserPortfolio();
      setUserPortfolio(newPortfolio);

      // 更新最后更新时间
      setLastUpdate(new Date());

      // 可选：显示成功消息
      alert('投资组合已重置为初始状态！');
    }
  };

  // 一键清仓功能
  const handleClearAllPositions = () => {
    // 显示确认对话框
    const isConfirmed = window.confirm('确定要一键清仓吗？此操作将卖出所有持仓代币。');

    if (isConfirmed && userPortfolio) {
      // 获取所有持仓代币
      const positions = Object.keys(userPortfolio.positions);
      
      if (positions.length === 0) {
        alert('当前没有持仓可清仓');
        return;
      }

      // 卖出所有持仓
      positions.forEach(symbol => {
        const position = userPortfolio.positions[symbol];
        if (position && position.amount > 0) {
          // 查找代币当前价格
          const token = cryptoData.find(t => t.symbol === symbol);
          if (token) {
            userPortfolio.sellToken(symbol, position.amount, token.price, cryptoData);
          }
        }
      });

      // 更新最后更新时间
      setLastUpdate(new Date());
      
      // 保存数据到数据库
      saveDataToDatabase();
      
      // 显示成功消息
      alert('一键清仓完成！');
    }
  };

  // 智能体自动交易模拟
  useEffect(() => {
    if (!cryptoData || !agents.length || isSimulating || isInitializing) return;

    const simulateAgentTrades = () => {
      setIsSimulating(true);

      agents.forEach((agent) => {
        const decisions = agent.makeTradingDecision(cryptoData);
        decisions.forEach((decision) => {
          agent.executeTrade(decision, cryptoData);
        });
      });

      setLastUpdate(new Date());
      setIsSimulating(false);
    };

    // 每30秒执行一次智能体交易
    const interval = setInterval(simulateAgentTrades, 30000);

    // 立即执行一次
    simulateAgentTrades();

    return () => clearInterval(interval);
  }, [cryptoData, agents, isSimulating, isInitializing]);

  // 定期保存数据到数据库（每5分钟）
  useEffect(() => {
    if (!cryptoData || !agents.length || isInitializing || !userPortfolio) return;

    const saveInterval = setInterval(() => {
      saveDataToDatabase();
    }, 5 * 60 * 1000); // 每5分钟保存一次

    return () => clearInterval(saveInterval);
  }, [cryptoData, agents, userPortfolio, isInitializing]);

  const handleTrade = (result) => {
    if (result.success) {
      setLastUpdate(new Date());
      // 交易成功后自动保存数据
      saveDataToDatabase();
    }
  };

  const handleRefresh = () => {
    refetch();
    setLastUpdate(new Date());
  };

  // 关闭新手引导
  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
  };

  // 重新显示新手引导
  const handleShowOnboarding = () => {
    setShowOnboarding(true);
  };

  // 加载阶段文案
  const loadingMessages = [
  "正在连接全球交易市场...",
  "同步实时价格数据...",
  "初始化AI智能体策略...",
  "准备投资分析工具...",
  "即将完成，开始您的投资之旅..."];


  // 模拟加载阶段变化
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setLoadingStage((prev) => (prev + 1) % loadingMessages.length);
    }, 1500);

    return () => clearInterval(interval);
  }, [isLoading]);

  // 如果正在初始化，显示加载状态
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center relative overflow-hidden">
        {/* 背景动画元素 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="text-center z-10 max-w-md px-6">
          {/* 主图标 */}
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-white bg-opacity-10 rounded-full flex items-center justify-center mx-auto backdrop-blur-sm border border-white border-opacity-20">
              <div className="relative">
                <TrendingUp className="w-12 h-12 text-green-400 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
              </div>
            </div>
            
            {/* 旋转的外圈 */}
            <div className="absolute inset-0 rounded-full border-4 border-dashed border-blue-400 opacity-30 animate-spin"></div>
          </div>
          
          {/* 加载文案 */}
          <h2 className="text-2xl font-bold text-white mb-2">多智能体交易系统</h2>
          <p className="text-blue-200 mb-6">专业级投资模拟平台</p>
          
          {/* 动态加载文案 */}
          <div className="h-8 flex items-center justify-center mb-6">
            <p className="text-white text-lg transition-all duration-500 ease-in-out transform">
              正在初始化系统...
            </p>
          </div>
          
          {/* 加载进度条 */}
          <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mb-6 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
          
          {/* 装饰性图标 */}
          <div className="flex justify-center space-x-6">
            <div className="p-2 bg-white bg-opacity-10 rounded-full backdrop-blur-sm">
              <BarChart3 className="w-5 h-5 text-blue-300" />
            </div>
            <div className="p-2 bg-white bg-opacity-10 rounded-full backdrop-blur-sm">
              <Activity className="w-5 h-5 text-green-300" />
            </div>
            <div className="p-2 bg-white bg-opacity-10 rounded-full backdrop-blur-sm">
              <Zap className="w-5 h-5 text-yellow-300" />
            </div>
          </div>
        </div>
        
        {/* 自定义动画 */}
        <style jsx>{`
          @keyframes blob {
            0% { transform: translate(0px, 0px) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
            100% { transform: translate(0px, 0px) scale(1); }
          }
          .animate-blob {
            animation: blob 7s infinite;
          }
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          .animation-delay-4000 {
            animation-delay: 4s;
          }
        `}</style>
      </div>);

  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center relative overflow-hidden">
        {/* 背景动画元素 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="text-center z-10 max-w-md px-6">
          {/* 主图标 */}
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-white bg-opacity-10 rounded-full flex items-center justify-center mx-auto backdrop-blur-sm border border-white border-opacity-20">
              <div className="relative">
                <TrendingUp className="w-12 h-12 text-green-400 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
              </div>
            </div>
            
            {/* 旋转的外圈 */}
            <div className="absolute inset-0 rounded-full border-4 border-dashed border-blue-400 opacity-30 animate-spin"></div>
          </div>
          
          {/* 加载文案 */}
          <h2 className="text-2xl font-bold text-white mb-2">多智能体交易系统</h2>
          <p className="text-blue-200 mb-6">专业级投资模拟平台</p>
          
          {/* 动态加载文案 */}
          <div className="h-8 flex items-center justify-center mb-6">
            <p className="text-white text-lg transition-all duration-500 ease-in-out transform">
              {loadingMessages[loadingStage]}
            </p>
          </div>
          
          {/* 加载进度条 */}
          <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mb-6 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-pulse" style={{ width: `${(loadingStage + 1) / loadingMessages.length * 100}%` }}></div>
          </div>
          
          {/* 装饰性图标 */}
          <div className="flex justify-center space-x-6">
            <div className="p-2 bg-white bg-opacity-10 rounded-full backdrop-blur-sm">
              <BarChart3 className="w-5 h-5 text-blue-300" />
            </div>
            <div className="p-2 bg-white bg-opacity-10 rounded-full backdrop-blur-sm">
              <Activity className="w-5 h-5 text-green-300" />
            </div>
            <div className="p-2 bg-white bg-opacity-10 rounded-full backdrop-blur-sm">
              <Zap className="w-5 h-5 text-yellow-300" />
            </div>
          </div>
        </div>
        
        {/* 自定义动画 */}
        <style jsx>{`
          @keyframes blob {
            0% { transform: translate(0px, 0px) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
            100% { transform: translate(0px, 0px) scale(1); }
          }
          .animate-blob {
            animation: blob 7s infinite;
          }
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          .animation-delay-4000 {
            animation-delay: 4s;
          }
        `}</style>
      </div>);

  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-8 h-8 mx-auto mb-4 text-red-500" />
          <p className="text-gray-600">加载数据失败，请刷新页面重试</p>
          <button
            onClick={handleRefresh}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">

            刷新
          </button>
        </div>
      </div>);

  }

  const allParticipants = userPortfolio ? [userPortfolio, ...agents] : agents;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 风险提示 */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-yellow-400 mr-2" />
          <p className="text-sm text-yellow-700">
            <strong>风险提示：</strong>本系统为模拟交易，不构成任何投资建议，所有操作和数据仅为模拟用途，风险自负。
          </p>
        </div>
      </div>

      {/* 头部信息 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">多智能体代币交易模拟系统</h1>
              <p className="text-gray-600 mt-1">专业级投资模拟平台，实时市场数据，AI智能体辅助决策</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">当前用户</div>
                  <div className="text-xs text-gray-500">投资者</div>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                最后更新: {lastUpdate.toLocaleTimeString('zh-CN')}
              </div>
              <div className="text-sm text-gray-500">
                数据保存: {lastSaveTime.toLocaleTimeString('zh-CN')}
              </div>
              <div className="text-sm text-gray-500">
                保存状态: {
                  saveStatus === 'idle' ? '空闲' :
                  saveStatus === 'saving' ? '保存中...' :
                  saveStatus === 'success' ? '已保存' : '保存失败'
                }
              </div>
              <button
                onClick={handleResetPortfolio}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">

                <RotateCcw className="w-4 h-4" />
                <span>重置资金</span>
              </button>
              <button
                onClick={handleShowOnboarding}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">

                <HelpCircle className="w-4 h-4" />
                <span>帮助</span>
              </button>
              <button
                onClick={handleRefresh}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">

                <RefreshCw className="w-4 h-4" />
                <span>刷新</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 导航标签 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'dashboard' ?
              'border-blue-500 text-blue-600' :
              'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`
              }>

              交易面板
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'history' ?
              'border-blue-500 text-blue-600' :
              'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`
              }>

              <div className="flex items-center space-x-1">
                <History className="w-4 h-4" />
                <span>历史数据</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 交易面板 */}
        {activeTab === 'dashboard' &&
        <>
            {/* 市场概览 */}
            <div className="mb-8">
              <MarketOverview marketData={marketData} />
            </div>

            {/* 排行榜 */}
            <div className="mb-8">
              <Leaderboard participants={allParticipants} cryptoData={cryptoData} />
            </div>

            {/* 用户投资组合 */}
            {userPortfolio &&
          <div className="mb-8">
                <PortfolioOverview 
                  portfolio={userPortfolio} 
                  cryptoData={cryptoData} 
                  onClearAllPositions={handleClearAllPositions} 
                />
              </div>
          }

            {/* 交易面板 */}
            {userPortfolio &&
          <div className="mb-8">
                <TradingPanel
              cryptoData={cryptoData}
              portfolio={userPortfolio}
              onTrade={handleTrade} />

              </div>
          }

            {/* 智能体状态 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">AI智能体状态</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {agents.map((agent) => {
                const totalValue = agent.calculateTotalValue(cryptoData);
                const returnRate = ((totalValue - 100000) / 100000 * 100).toFixed(2);
                const positionCount = Object.keys(agent.positions).length;

                // 生成智能体思考内容
                const getAgentThoughts = () => {
                  const recentTrades = agent.trades.slice(-3);
                  const hasRecentTrades = recentTrades.length > 0;

                  if (!hasRecentTrades) {
                    return "正在分析市场数据，寻找合适的投资机会...";
                  }

                  const lastTrade = recentTrades[recentTrades.length - 1];
                  const tradeType = lastTrade.type === 'buy' ? '买入' : '卖出';

                  return `刚刚${tradeType}了${lastTrade.amount.toFixed(2)}${lastTrade.symbol}，当前价格$${lastTrade.price.toFixed(2)}。${lastTrade.reason}`;
                };

                // 获取智能体状态描述
                const getAgentStatus = () => {
                  if (returnRate > 5) return "表现优异，收益可观";
                  if (returnRate > 0) return "稳步增长，状态良好";
                  if (returnRate > -5) return "小幅波动，保持观望";
                  return "面临亏损，需要调整策略";
                };

                return (
                  <div key={agent.config.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-800">{agent.config.name}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      agent.config.riskLevel === 'high' ? 'bg-red-100 text-red-800' :
                      agent.config.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'}`
                      }>
                          {agent.config.riskLevel === 'high' ? '高风险' :
                        agent.config.riskLevel === 'medium' ? '中风险' : '低风险'}
                        </span>
                      </div>
                      
                      {/* 智能体思考 */}
                      <div className="mb-3 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></div>
                          <p className="text-sm text-blue-800">{getAgentThoughts()}</p>
                        </div>
                      </div>
                      
                      {/* 智能体状态 */}
                      <div className="mb-3 p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          <p className="text-sm text-green-800">{getAgentStatus()}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">类型:</span>
                          <span className="font-medium">{agent.config.personality}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">总资产:</span>
                          <span className="font-mono">¥{totalValue.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">收益率:</span>
                          <span className={`font-mono ${returnRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {returnRate >= 0 ? '+' : ''}{returnRate}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">持仓:</span>
                          <span className="font-medium">{positionCount} 种</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">交易次数:</span>
                          <span className="font-medium">{agent.trades.length}</span>
                        </div>
                      </div>
                    </div>);

              })}
              </div>
            </div>
          </>
        }

        {/* 历史数据 */}
        {activeTab === 'history' &&
        <HistoryView userId={userId} />
        }
      </div>

      {/* 新手引导 */}
      {showOnboarding &&
      <OnboardingGuide
        isOpen={showOnboarding}
        onClose={handleCloseOnboarding} />

      }
    </div>);

};

export default Index;
