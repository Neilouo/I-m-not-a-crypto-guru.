import { fetchCryptoData } from './cryptoService.js';

// AI智能体配置
export const AGENT_CONFIGS = [
  {
    id: 'agent1',
    name: 'Agent1',
    personality: '稳健保守型',
    category: '价值投资类',
    description: '聚焦主流代币，长期持有，分散投资',
    riskLevel: 'low',
    tradingFrequency: 'daily',
    maxPosition: 0.3,
    stopLoss: 0.05,
    takeProfit: 0.10,
    cashReserve: 0.3
  },
  {
    id: 'agent2',
    name: 'Agent2',
    personality: '激进冒险型',
    category: '短线投机类',
    description: '追逐高波动代币，短期套利',
    riskLevel: 'high',
    tradingFrequency: 'frequent',
    maxPosition: 0.6,
    stopLoss: 0.08,
    takeProfit: 0.15,
    cashReserve: 0
  },
  {
    id: 'agent3',
    name: 'Agent3',
    personality: '理性冷静型',
    category: '技术分析类',
    description: '依托技术指标，规律操作',
    riskLevel: 'medium',
    tradingFrequency: 'hourly',
    maxPosition: 0.4,
    stopLoss: 0.06,
    takeProfit: 0.12,
    cashReserve: 0.2
  },
  {
    id: 'agent4',
    name: 'Agent4',
    personality: '敏感多疑型',
    category: '情绪跟随类',
    description: '跟随市场情绪，易受波动影响',
    riskLevel: 'medium',
    tradingFrequency: 'frequent',
    maxPosition: 0.25,
    stopLoss: 0.04,
    takeProfit: 0.08,
    cashReserve: 0.25
  },
  {
    id: 'agent5',
    name: 'Agent5',
    personality: '果断果断型',
    category: '趋势跟踪类',
    description: '专注长期趋势，重仓介入',
    riskLevel: 'high',
    tradingFrequency: 'daily',
    maxPosition: 0.5,
    stopLoss: 0.07,
    takeProfit: 0.20,
    cashReserve: 0.25
  },
  {
    id: 'agent6',
    name: 'Agent6',
    personality: '均衡中庸型',
    category: '分散配置类',
    description: '均衡配置，稳健投资',
    riskLevel: 'low',
    tradingFrequency: 'regular',
    maxPosition: 0.2,
    stopLoss: 0.05,
    takeProfit: 0.10,
    cashReserve: 0.35
  }
];

// 智能体交易决策逻辑
export class TradingAgent {
  constructor(config) {
    this.config = config;
    this.cash = 100000;
    this.positions = {};
    this.trades = [];
    this.totalValue = 100000;
  }

  // 计算当前总资产
  calculateTotalValue(cryptoData) {
    let total = this.cash;
    Object.entries(this.positions).forEach(([symbol, position]) => {
      const token = cryptoData.find(t => t.symbol === symbol);
      if (token) {
        total += position.amount * token.price;
      }
    });
    return total;
  }

  // 生成交易决策
  makeTradingDecision(cryptoData) {
    const decisions = [];
    const totalValue = this.calculateTotalValue(cryptoData);
    
    // 根据智能体类型选择目标代币
    const targetTokens = this.selectTargetTokens(cryptoData);
    
    targetTokens.forEach(token => {
      const currentPosition = this.positions[token.symbol] || { amount: 0, avgPrice: 0 };
      const currentValue = currentPosition.amount * token.price;
      const positionRatio = currentValue / totalValue;
      
      // 检查止损止盈
      if (currentPosition.amount > 0) {
        const profitLoss = (token.price - currentPosition.avgPrice) / currentPosition.avgPrice;
        
        if (profitLoss <= -this.config.stopLoss) {
          decisions.push({
            type: 'sell',
            symbol: token.symbol,
            amount: currentPosition.amount,
            reason: '止损触发'
          });
          return;
        }
        
        if (profitLoss >= this.config.takeProfit) {
          decisions.push({
            type: 'sell',
            symbol: token.symbol,
            amount: currentPosition.amount,
            reason: '止盈触发'
          });
          return;
        }
      }
      
      // 买入决策
      if (this.shouldBuy(token, positionRatio)) {
        const maxPositionValue = totalValue * this.config.maxPosition;
        const availableCash = this.cash * (1 - this.config.cashReserve);
        const buyAmount = Math.min(
          maxPositionValue / token.price,
          availableCash / token.price
        );
        
        if (buyAmount > 0) {
          decisions.push({
            type: 'buy',
            symbol: token.symbol,
            amount: buyAmount,
            reason: '买入信号'
          });
        }
      }
    });
    
    return decisions;
  }

  // 选择目标代币
  selectTargetTokens(cryptoData) {
    switch (this.config.category) {
      case '价值投资类':
        return cryptoData.filter(t => ['BTC', 'ETH'].includes(t.symbol));
      case '短线投机类':
        return cryptoData.filter(t => ['SOL', 'DOT', 'AVAX'].includes(t.symbol));
      case '技术分析类':
        return cryptoData.filter(t => t.changePercent > 2 || t.changePercent < -2);
      case '情绪跟随类':
        return cryptoData.filter(t => Math.abs(t.changePercent) > 1);
      case '趋势跟踪类':
        return cryptoData.filter(t => Math.abs(t.changePercent) > 3);
      default:
        return cryptoData.slice(0, 6);
    }
  }

  // 判断是否应该买入
  shouldBuy(token, currentPositionRatio) {
    const randomFactor = Math.random();
    
    switch (this.config.personality) {
      case '稳健保守型':
        return token.changePercent > 0 && currentPositionRatio < 0.1 && randomFactor > 0.7;
      case '激进冒险型':
        return Math.abs(token.changePercent) > 2 && randomFactor > 0.3;
      case '理性冷静型':
        return token.changePercent > 1 && randomFactor > 0.5;
      case '敏感多疑型':
        return token.changePercent > 0.5 && randomFactor > 0.4;
      case '果断果断型':
        return token.changePercent > 2 && randomFactor > 0.6;
      default:
        return token.changePercent > 0 && randomFactor > 0.5;
    }
  }

  // 执行交易
  executeTrade(decision, cryptoData) {
    const token = cryptoData.find(t => t.symbol === decision.symbol);
    if (!token) return null;

    const fee = decision.amount * token.price * 0.001; // 0.1%手续费
    
    if (decision.type === 'buy') {
      if (this.cash >= decision.amount * token.price + fee) {
        this.cash -= decision.amount * token.price + fee;
        
        if (!this.positions[decision.symbol]) {
          this.positions[decision.symbol] = { amount: 0, avgPrice: 0 };
        }
        
        const currentPosition = this.positions[decision.symbol];
        const totalAmount = currentPosition.amount + decision.amount;
        const totalCost = currentPosition.amount * currentPosition.avgPrice + decision.amount * token.price;
        
        currentPosition.amount = totalAmount;
        currentPosition.avgPrice = totalCost / totalAmount;
        
        this.trades.push({
          id: Date.now() + Math.random(),
          type: 'buy',
          symbol: decision.symbol,
          amount: decision.amount,
          price: token.price,
          fee,
          timestamp: new Date(),
          reason: decision.reason
        });
        
        return { success: true, fee };
      }
    } else if (decision.type === 'sell') {
      const currentPosition = this.positions[decision.symbol];
      if (currentPosition && currentPosition.amount >= decision.amount) {
        this.cash += decision.amount * token.price - fee;
        currentPosition.amount -= decision.amount;
        
        if (currentPosition.amount === 0) {
          delete this.positions[decision.symbol];
        }
        
        this.trades.push({
          id: Date.now() + Math.random(),
          type: 'sell',
          symbol: decision.symbol,
          amount: decision.amount,
          price: token.price,
          fee,
          timestamp: new Date(),
          reason: decision.reason
        });
        
        return { success: true, fee };
      }
    }
    
    return { success: false };
  }
}

// 创建所有智能体实例
export const createAgents = () => {
  return AGENT_CONFIGS.map(config => new TradingAgent(config));
};
