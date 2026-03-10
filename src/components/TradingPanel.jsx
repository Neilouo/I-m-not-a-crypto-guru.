import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Percent, Activity } from 'lucide-react';

const TradingPanel = ({ cryptoData, portfolio, onTrade }) => {
  const [selectedToken, setSelectedToken] = useState(null);
  const [tradeType, setTradeType] = useState('buy');
  const [orderType, setOrderType] = useState('market');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [minAmount, setMinAmount] = useState(0);
  const [maxAmount, setMaxAmount] = useState(0);
  const [isAmountValid, setIsAmountValid] = useState(true);

  const handleTokenSelect = (token) => {
    setSelectedToken(token);
    setPrice(token.price.toString());

    // 计算最小和最大交易数量
    if (portfolio) {
      // 根据真实市场数据设置最小交易金额（通常为10美元左右）
      const minTradeAmountUSD = 10;
      const minTradeAmount = minTradeAmountUSD / token.price;

      // 设置最小交易数量为最小交易金额对应的数量，但至少为0.00001
      const calculatedMinAmount = Math.max(minTradeAmount, 0.00001);

      if (tradeType === 'buy') {
        // 计算最大购买数量
        const maxTradeAmount = Math.floor(portfolio.cash / token.price);

        // 确保最小数量不超过最大数量
        const finalMinAmount = Math.min(calculatedMinAmount, maxTradeAmount);

        setMinAmount(finalMinAmount);
        setMaxAmount(maxTradeAmount);
      } else {
        // 卖出时，最小数量为0.00001或持有数量的较小值，最大数量为持有数量
        const currentPosition = portfolio.positions[token.symbol];
        const currentAmount = currentPosition ? currentPosition.amount : 0;

        const finalMinAmount = Math.min(calculatedMinAmount, currentAmount);
        setMinAmount(finalMinAmount);
        setMaxAmount(currentAmount);
      }
    }
  };

  const handleTradeTypeChange = (type) => {
    setTradeType(type);

    // 当交易类型改变时，重新计算最小和最大数量
    if (selectedToken && portfolio) {
      const minTradeAmountUSD = 10;
      const minTradeAmount = minTradeAmountUSD / selectedToken.price;
      const calculatedMinAmount = Math.max(minTradeAmount, 0.00001);

      if (type === 'buy') {
        // 计算最大购买数量
        const maxTradeAmount = Math.floor(portfolio.cash / selectedToken.price);
        const finalMinAmount = Math.min(calculatedMinAmount, maxTradeAmount);

        setMinAmount(finalMinAmount);
        setMaxAmount(maxTradeAmount);
      } else {
        // 卖出时，最小数量为0.00001或持有数量的较小值，最大数量为持有数量
        const currentPosition = portfolio.positions[selectedToken.symbol];
        const currentAmount = currentPosition ? currentPosition.amount : 0;

        const finalMinAmount = Math.min(calculatedMinAmount, currentAmount);
        setMinAmount(finalMinAmount);
        setMaxAmount(currentAmount);
      }
    }
  };

  const handleTrade = () => {
    if (!selectedToken || !amount) return;

    const tradeAmount = parseFloat(amount);
    const tradePrice = orderType === 'market' ? selectedToken.price : parseFloat(price);

    if (tradeType === 'buy') {
      const result = portfolio.buyToken(selectedToken.symbol, tradeAmount, tradePrice, cryptoData);
      if (result.success) {
        onTrade(result);
        setAmount('');

        // 交易成功后重新计算最大购买数量
        if (selectedToken) {
          const newMaxAmount = Math.floor(portfolio.cash / selectedToken.price);
          setMaxAmount(newMaxAmount);

          // 重新计算最小数量，确保不超过新的最大数量
          const minTradeAmountUSD = 10;
          const minTradeAmount = minTradeAmountUSD / selectedToken.price;
          const calculatedMinAmount = Math.max(minTradeAmount, 0.00001);
          const finalMinAmount = Math.min(calculatedMinAmount, newMaxAmount);
          setMinAmount(finalMinAmount);
        }
      } else {
        alert(result.error);
      }
    } else {
      const result = portfolio.sellToken(selectedToken.symbol, tradeAmount, tradePrice, cryptoData);
      if (result.success) {
        onTrade(result);
        setAmount('');

        // 交易成功后重新计算最大可卖出数量
        if (selectedToken) {
          const currentPosition = portfolio.positions[selectedToken.symbol];
          const currentAmount = currentPosition ? currentPosition.amount : 0;
          setMaxAmount(currentAmount);

          // 重新计算最小数量
          const minTradeAmountUSD = 10;
          const minTradeAmount = minTradeAmountUSD / selectedToken.price;
          const calculatedMinAmount = Math.max(minTradeAmount, 0.00001);
          const finalMinAmount = Math.min(calculatedMinAmount, currentAmount);
          setMinAmount(finalMinAmount);
        }
      } else {
        alert(result.error);
      }
    }
  };

  const calculateTotal = () => {
    if (!selectedToken || !amount) return 0;
    const tradeAmount = parseFloat(amount);
    const tradePrice = orderType === 'market' ? selectedToken.price : parseFloat(price);
    return tradeAmount * tradePrice;
  };

  const calculateFee = () => {
    return calculateTotal() * 0.001;
  };

  // 验证输入数量是否在有效范围内
  useEffect(() => {
    if (selectedToken && amount) {
      const numAmount = parseFloat(amount);
      const isValid = numAmount >= minAmount && numAmount <= maxAmount && numAmount > 0;
      setIsAmountValid(isValid);
    } else {
      setIsAmountValid(true);
    }
  }, [amount, minAmount, maxAmount, selectedToken]);

  // 当选中代币或投资组合变化时，重新计算最大交易数量
  useEffect(() => {
    if (selectedToken && portfolio) {
      const minTradeAmountUSD = 10;
      const minTradeAmount = minTradeAmountUSD / selectedToken.price;
      const calculatedMinAmount = Math.max(minTradeAmount, 0.00001);

      if (tradeType === 'buy') {
        const newMaxAmount = Math.floor(portfolio.cash / selectedToken.price);
        setMaxAmount(newMaxAmount);

        const finalMinAmount = Math.min(calculatedMinAmount, newMaxAmount);
        setMinAmount(finalMinAmount);
      } else {
        const currentPosition = portfolio.positions[selectedToken.symbol];
        const currentAmount = currentPosition ? currentPosition.amount : 0;

        const finalMinAmount = Math.min(calculatedMinAmount, currentAmount);
        setMinAmount(finalMinAmount);
        setMaxAmount(currentAmount);
      }
    }
  }, [selectedToken, portfolio, tradeType]);

  if (!cryptoData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>);

  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">交易面板</h2>

      {/* 代币选择 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">选择代币</label>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {cryptoData.map((token) => {
            // 获取当前代币的持有数量
            const currentPosition = portfolio?.positions[token.symbol];
            const currentAmount = currentPosition ? currentPosition.amount : 0;

            return (
              <button
                key={token.symbol}
                onClick={() => handleTokenSelect(token)}
                className={`p-3 rounded-lg border-2 transition-all relative ${
                selectedToken?.symbol === token.symbol ?
                'border-blue-500 bg-blue-50' :
                'border-gray-200 hover:border-gray-300'}`
                }>

                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs">{token.symbol.slice(0, 2)}</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-sm">{token.symbol}</div>
                    <div className="text-xs text-gray-500">${token.price.toFixed(2)}</div>
                  </div>
                </div>
                
                {/* 显示持有数量的徽章 */}
                {currentAmount > 0 &&
                <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center w-auto h-auto">
                    {currentAmount.toFixed(2)}
                  </div>
                }
              </button>);

          })}
        </div>
      </div>

      {selectedToken &&
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 交易信息 */}
          <div>
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-gray-800 mb-3">{selectedToken.symbol} 交易信息</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">当前价格</span>
                  <div className="font-mono text-lg font-bold">${selectedToken.price.toFixed(2)}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">24h涨跌</span>
                  <div className={`font-mono text-lg font-bold flex items-center ${
                selectedToken.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`
                }>
                    {selectedToken.changePercent >= 0 ?
                  <TrendingUp className="w-4 h-4 mr-1" /> :

                  <TrendingDown className="w-4 h-4 mr-1" />
                  }
                    {selectedToken.changePercent >= 0 ? '+' : ''}{selectedToken.changePercent.toFixed(2)}%
                  </div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">24h成交量</span>
                  <div className="font-mono text-sm">${(selectedToken.volume / 1000).toFixed(0)}K</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">市值</span>
                  <div className="font-mono text-sm">${(selectedToken.marketCap / 1000000).toFixed(2)}M</div>
                </div>
              </div>
            </div>

            {/* 盘口数据 */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-3">盘口数据</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-green-600 mb-2">买盘</h4>
                  {selectedToken.orderBook?.bids?.slice(0, 3).map((bid, index) =>
                <div key={index} className="flex justify-between text-sm py-1">
                      <span className="text-green-600">${bid.price.toFixed(2)}</span>
                      <span className="text-gray-600">{bid.amount.toFixed(2)}</span>
                    </div>
                )}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-red-600 mb-2">卖盘</h4>
                  {selectedToken.orderBook?.asks?.slice(0, 3).map((ask, index) =>
                <div key={index} className="flex justify-between text-sm py-1">
                      <span className="text-red-600">${ask.price.toFixed(2)}</span>
                      <span className="text-gray-600">{ask.amount.toFixed(2)}</span>
                    </div>
                )}
                </div>
              </div>
            </div>
          </div>

          {/* 交易表单 */}
          <div>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-4">交易操作</h3>
              
              {/* 交易类型 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">交易类型</label>
                <div className="flex space-x-2">
                  <button
                  onClick={() => handleTradeTypeChange('buy')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  tradeType === 'buy' ?
                  'bg-green-500 text-white' :
                  'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                  }>

                    买入
                  </button>
                  <button
                  onClick={() => handleTradeTypeChange('sell')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  tradeType === 'sell' ?
                  'bg-red-500 text-white' :
                  'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                  }>

                    卖出
                  </button>
                </div>
              </div>

              {/* 订单类型 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">订单类型</label>
                <div className="flex space-x-2">
                  <button
                  onClick={() => setOrderType('market')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  orderType === 'market' ?
                  'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                  }>

                    市价单
                  </button>
                  <button
                  onClick={() => setOrderType('limit')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  orderType === 'limit' ?
                  'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                  }>

                    限价单
                  </button>
                </div>
              </div>

              {/* 价格输入 */}
              {orderType === 'limit' &&
            <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">价格</label>
                  <div className="relative">
                    <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="输入价格"
                  step="0.01" />

                    <div className="absolute right-3 top-2 text-gray-500">¥</div>
                  </div>
                </div>
            }

              {/* 数量输入 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">数量</label>
                <div className="relative">
                  <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !isAmountValid ?
                  'border-red-500 focus:ring-red-500' :
                  'border-gray-300 focus:ring-blue-500'}`
                  }
                  placeholder="输入数量"
                  step="0.00001" />

                  <div className="absolute right-3 top-2 text-gray-500">{selectedToken.symbol}</div>
                </div>
                {selectedToken &&
              <div className="mt-1 text-xs text-gray-500">
                    最小: {minAmount.toFixed(5)} {selectedToken.symbol} | 最大: {maxAmount.toFixed(5)} {selectedToken.symbol}
                  </div>
              }
                {selectedToken && portfolio &&
              <div className="mt-1 text-xs text-gray-500">
                    当前持有: {portfolio.positions[selectedToken.symbol]?.amount?.toFixed(5) || '0.00000'} {selectedToken.symbol}
                  </div>
              }
              </div>

              {/* 交易摘要 */}
              <div className="bg-white rounded-lg p-3 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">交易总额</span>
                  <span className="font-mono font-bold">¥{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">手续费 (0.1%)</span>
                  <span className="font-mono text-sm text-gray-600">¥{calculateFee().toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">实际{tradeType === 'buy' ? '支出' : '收入'}</span>
                  <span className="font-mono font-bold">
                    ¥{(calculateTotal() + (tradeType === 'buy' ? calculateFee() : -calculateFee())).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* 交易按钮 */}
              <button
              onClick={handleTrade}
              disabled={!amount || orderType === 'limit' && !price || !isAmountValid || parseFloat(amount) <= 0}
              className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
              tradeType === 'buy' ?
              'bg-green-500 hover:bg-green-600 text-white' :
              'bg-red-500 hover:bg-red-600 text-white'} disabled:bg-gray-300 disabled:cursor-not-allowed`
              }>

                {tradeType === 'buy' ? '买入' : '卖出'} {selectedToken.symbol}
              </button>
            </div>
          </div>
        </div>
      }
    </div>);

};

export default TradingPanel;
