-- 为用户投资结果添加用户ID字段
ALTER TABLE investment_results 
ADD COLUMN IF NOT EXISTS user_id TEXT;

-- 为用户投资结果表添加索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_investment_results_user_id ON investment_results(user_id);
