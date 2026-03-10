import { supabase } from "@/integrations/supabase/client";

// 保存智能体投资结果
export const saveInvestmentResults = async (agents, cryptoData) => {
  try {
    const results = agents.map(agent => {
      const totalValue = agent.calculateTotalValue(cryptoData);
      const profitLoss = totalValue - 100000;
      const returnRate = ((totalValue - 100000) / 100000 * 100);
      const positionCount = Object.keys(agent.positions).length;
      const tradeCount = agent.trades.length;
      
      return {
        agent_id: agent.config.id,
        agent_name: agent.config.name,
        agent_personality: agent.config.personality,
        total_value: totalValue,
        profit_loss: profitLoss,
        return_rate: returnRate,
        position_count: positionCount,
        trade_count: tradeCount,
        cash_balance: agent.cash
      };
    });

    const { data, error } = await supabase
      .from('investment_results')
      .insert(results)
      .select();

    if (error) {
      console.error('保存投资结果失败:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('保存投资结果时发生错误:', error);
    return { success: false, error: error.message };
  }
};

// 保存用户投资结果
export const saveUserInvestmentResult = async (userPortfolio, cryptoData, userId = 'user') => {
  try {
    const totalValue = userPortfolio.calculateTotalValue(cryptoData);
    const profitLoss = totalValue - 100000;
    const returnRate = ((totalValue - 100000) / 100000 * 100);
    const positionCount = Object.keys(userPortfolio.positions).length;
    const tradeCount = userPortfolio.trades.length;
    
    const result = {
      agent_id: userId,
      agent_name: '用户',
      agent_personality: '投资者',
      total_value: totalValue,
      profit_loss: profitLoss,
      return_rate: returnRate,
      position_count: positionCount,
      trade_count: tradeCount,
      cash_balance: userPortfolio.cash,
      user_id: userId
    };

    const { data, error } = await supabase
      .from('investment_results')
      .insert([result])
      .select();

    if (error) {
      console.error('保存用户投资结果失败:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('保存用户投资结果时发生错误:', error);
    return { success: false, error: error.message };
  }
};

// 保存排行榜快照
export const saveLeaderboardSnapshot = async (participants, cryptoData) => {
  try {
    // 计算参与者数据并排序
    const participantData = participants.map(participant => {
      const totalValue = participant.calculateTotalValue ? 
        participant.calculateTotalValue(cryptoData) : 100000;
      const profitLoss = totalValue - 100000;
      const returnRate = ((totalValue - 100000) / 100000 * 100);
      const positionCount = participant.positions ? Object.keys(participant.positions).length : 0;
      const tradeCount = participant.trades ? participant.trades.length : 0;
      
      return {
        id: participant.id || 'user',
        name: participant.id === 'user' ? '用户' : participant.name,
        personality: participant.config?.personality || '投资者',
        totalValue,
        profitLoss,
        returnRate,
        positionCount,
        tradeCount,
        cashBalance: participant.cash || 100000
      };
    }).sort((a, b) => {
      if (b.returnRate !== a.returnRate) {
        return b.returnRate - a.returnRate;
      }
      if (b.profitLoss !== a.profitLoss) {
        return b.profitLoss - a.profitLoss;
      }
      return a.tradeCount - b.tradeCount;
    });

    const snapshotData = {
      participant_data: participantData,
      total_participants: participants.length
    };

    const { data, error } = await supabase
      .from('leaderboard_snapshots')
      .insert([snapshotData])
      .select();

    if (error) {
      console.error('保存排行榜快照失败:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('保存排行榜快照时发生错误:', error);
    return { success: false, error: error.message };
  }
};

// 获取历史投资结果
export const getHistoricalInvestmentResults = async (limit = 100) => {
  try {
    const { data, error } = await supabase
      .from('investment_results')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('获取历史投资结果失败:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('获取历史投资结果时发生错误:', error);
    return { success: false, error: error.message };
  }
};

// 获取用户投资历史
export const getUserInvestmentHistory = async (userId, limit = 50) => {
  try {
    const { data, error } = await supabase
      .from('investment_results')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error(`获取用户 ${userId} 投资历史失败:`, error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error(`获取用户 ${userId} 投资历史时发生错误:`, error);
    return { success: false, error: error.message };
  }
};

// 获取历史排行榜快照
export const getHistoricalLeaderboardSnapshots = async (limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('leaderboard_snapshots')
      .select('*')
      .order('snapshot_time', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('获取历史排行榜快照失败:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('获取历史排行榜快照时发生错误:', error);
    return { success: false, error: error.message };
  }
};

// 获取特定智能体的投资历史
export const getAgentInvestmentHistory = async (agentId, limit = 50) => {
  try {
    const { data, error } = await supabase
      .from('investment_results')
      .select('*')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error(`获取智能体 ${agentId} 投资历史失败:`, error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error(`获取智能体 ${agentId} 投资历史时发生错误:`, error);
    return { success: false, error: error.message };
  }
};
