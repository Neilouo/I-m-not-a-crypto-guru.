// 用户投资组合管理
import { supabase } from "@/integrations/supabase/client";

export class UserPortfolio {
  constructor() {
    this.cash = 100000;
    this.positions = {};
    this.trades = [];
    this.initialValue = 100000;
  }

  // 计算总资产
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

  // 计算总收益率
  calculateReturnRate(cryptoData) {
    const totalValue = this.calculateTotalValue(cryptoData);
    return ((totalValue - this.initialValue) / this.initialValue * 100).toFixed(2);
  }

  // 计算总盈亏
  calculateTotalProfitLoss(cryptoData) {
    const totalValue = this.calculateTotalValue(cryptoData);
    return totalValue - this.initialValue;
  }

  // 买入代币
  buyToken(symbol, amount, price, cryptoData) {
    const totalCost = amount * price;
    const fee = totalCost * 0.001; // 0.1%手续费
    const totalWithFee = totalCost + fee;

    if (this.cash >= totalWithFee) {
      this.cash -= totalWithFee;

      if (!this.positions[symbol]) {
        this.positions[symbol] = { amount: 0, avgPrice: 0 };
      }

      const currentPosition = this.positions[symbol];
      const newTotalAmount = currentPosition.amount + amount;
      const newTotalCost = currentPosition.amount * currentPosition.avgPrice + totalCost;

      currentPosition.amount = newTotalAmount;
      currentPosition.avgPrice = newTotalCost / newTotalAmount;

      this.trades.push({
        id: Date.now() + Math.random(),
        type: 'buy',
        symbol,
        amount,
        price,
        fee,
        timestamp: new Date(),
        totalCost
      });

      return { success: true, fee };
    }

    return { success: false, error: '现金余额不足' };
  }

  // 卖出代币
  sellToken(symbol, amount, price, cryptoData) {
    const currentPosition = this.positions[symbol];
    
    if (!currentPosition || currentPosition.amount < amount) {
      return { success: false, error: '持仓不足' };
    }

    const totalValue = amount * price;
    const fee = totalValue * 0.001; // 0.1%手续费
    const netValue = totalValue - fee;

    this.cash += netValue;
    currentPosition.amount -= amount;

    if (currentPosition.amount === 0) {
      delete this.positions[symbol];
    }

    this.trades.push({
      id: Date.now() + Math.random(),
      type: 'sell',
      symbol,
      amount,
      price,
      fee,
      timestamp: new Date(),
      totalValue: netValue
    });

    return { success: true, fee };
  }

  // 获取持仓概览
  getPortfolioOverview(cryptoData) {
    const totalValue = this.calculateTotalValue(cryptoData);
    const profitLoss = this.calculateTotalProfitLoss(cryptoData);
    const returnRate = this.calculateReturnRate(cryptoData);

    const positions = Object.entries(this.positions).map(([symbol, position]) => {
      const token = cryptoData.find(t => t.symbol === symbol);
      const currentValue = token ? position.amount * token.price : 0;
      const profitLossAmount = token ? (token.price - position.avgPrice) * position.amount : 0;
      const profitLossPercent = position.avgPrice > 0 ? (profitLossAmount / (position.avgPrice * position.amount) * 100).toFixed(2) : 0;

      return {
        symbol,
        amount: position.amount,
        avgPrice: position.avgPrice,
        currentPrice: token?.price || 0,
        currentValue,
        profitLoss: profitLossAmount,
        profitLossPercent,
        percentage: totalValue > 0 ? (currentValue / totalValue * 100).toFixed(2) : 0
      };
    });

    return {
      totalValue,
      cash: this.cash,
      profitLoss,
      returnRate,
      positions,
      tradeCount: this.trades.length
    };
  }

  // 获取交易历史
  getTradeHistory() {
    return this.trades.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // 保存持仓数据到数据库
  async savePositionsToDatabase(userId) {
    try {
      // 先删除该用户的所有现有持仓记录
      const { error: deleteError } = await supabase
        .from('user_positions')
        .delete()
        .eq('user_id', userId);

      if (deleteError) {
        console.error('删除旧持仓数据失败:', deleteError);
        return { success: false, error: deleteError };
      }

      // 如果有持仓数据，则插入新记录
      if (Object.keys(this.positions).length > 0) {
        const positionsData = Object.entries(this.positions).map(([symbol, position]) => ({
          user_id: userId,
          symbol,
          amount: position.amount,
          avg_price: position.avgPrice
        }));

        const { error: insertError } = await supabase
          .from('user_positions')
          .insert(positionsData);

        if (insertError) {
          console.error('保存持仓数据失败:', insertError);
          return { success: false, error: insertError };
        }
      }

      return { success: true };
    } catch (error) {
      console.error('保存持仓数据时发生错误:', error);
      return { success: false, error: error.message };
    }
  }

  // 保存交易记录到数据库
  async saveTradesToDatabase(userId) {
    try {
      // 先删除该用户的所有现有交易记录
      const { error: deleteError } = await supabase
        .from('user_trades')
        .delete()
        .eq('user_id', userId);

      if (deleteError) {
        console.error('删除旧交易记录失败:', deleteError);
        return { success: false, error: deleteError };
      }

      // 如果有交易记录，则插入新记录
      if (this.trades.length > 0) {
        const tradesData = this.trades.map(trade => ({
          user_id: userId,
          type: trade.type,
          symbol: trade.symbol,
          amount: trade.amount,
          price: trade.price,
          fee: trade.fee,
          total_cost: trade.totalCost || trade.totalValue,
          timestamp: trade.timestamp
        }));

        const { error: insertError } = await supabase
          .from('user_trades')
          .insert(tradesData);

        if (insertError) {
          console.error('保存交易记录失败:', insertError);
          return { success: false, error: insertError };
        }
      }

      return { success: true };
    } catch (error) {
      console.error('保存交易记录时发生错误:', error);
      return { success: false, error: error.message };
    }
  }

  // 从数据库恢复持仓数据
  static async loadPositionsFromDatabase(userId) {
    try {
      const { data, error } = await supabase
        .from('user_positions')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('加载持仓数据失败:', error);
        return null;
      }

      return data || [];
    } catch (error) {
      console.error('加载持仓数据时发生错误:', error);
      return null;
    }
  }

  // 从数据库恢复交易记录
  static async loadTradesFromDatabase(userId) {
    try {
      const { data, error } = await supabase
        .from('user_trades')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: false });

      if (error) {
        console.error('加载交易记录失败:', error);
        return null;
      }

      return data || [];
    } catch (error) {
      console.error('加载交易记录时发生错误:', error);
      return null;
    }
  }
}

// 创建用户投资组合实例
export const createUserPortfolio = () => {
  return new UserPortfolio();
};

// 添加从历史数据恢复投资组合的方法
export const restoreUserPortfolio = async (userId = 'user') => {
  try {
    // 从数据库获取用户最新的投资结果
    const { data, error } = await supabase
      .from('investment_results')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    // 创建新的投资组合实例
    const portfolio = new UserPortfolio();
    
    if (error || !data) {
      // 如果没有历史数据，直接返回新的投资组合
      console.log('未找到用户历史数据，创建新的投资组合');
      return portfolio;
    }

    // 恢复现金余额
    portfolio.cash = data.cash_balance;
    
    // 从数据库恢复持仓数据
    const positions = await UserPortfolio.loadPositionsFromDatabase(userId);
    if (positions && positions.length > 0) {
      positions.forEach(position => {
        portfolio.positions[position.symbol] = {
          amount: position.amount,
          avgPrice: position.avg_price
        };
      });
    }
    
    // 从数据库恢复交易记录
    const trades = await UserPortfolio.loadTradesFromDatabase(userId);
    if (trades && trades.length > 0) {
      portfolio.trades = trades.map(trade => ({
        id: trade.id,
        type: trade.type,
        symbol: trade.symbol,
        amount: trade.amount,
        price: trade.price,
        fee: trade.fee,
        totalCost: trade.total_cost,
        timestamp: new Date(trade.timestamp)
      }));
    }
    
    console.log('从历史数据恢复用户投资组合:', data);
    return portfolio;
  } catch (error) {
    console.error('恢复用户投资组合失败:', error);
    // 如果出现错误，创建新的投资组合
    return createUserPortfolio();
  }
};
