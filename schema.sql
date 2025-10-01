-- Schema para Lojinha do Kaka
-- Execute este SQL no Vercel Postgres Dashboard

-- Tabela de Produtos
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(100) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  qtd INTEGER NOT NULL DEFAULT 0 CHECK (qtd >= 0),
  preco VARCHAR(20) NOT NULL,
  imagem VARCHAR(500) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Histórico de Estoque (opcional, mas recomendado)
CREATE TABLE IF NOT EXISTS stock_history (
  id SERIAL PRIMARY KEY,
  product_id VARCHAR(100) REFERENCES products(id) ON DELETE CASCADE,
  old_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  changed_by VARCHAR(100),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Admin Users (para autenticação)
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_nome ON products(nome);
CREATE INDEX IF NOT EXISTS idx_stock_history_product ON stock_history(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_history_date ON stock_history(changed_at DESC);

-- Inserir dados iniciais (produtos padrão)
INSERT INTO products (id, nome, qtd, preco, imagem) VALUES
  ('kitsune', 'Kitsune', 0, 'R$19,50', '/images/Kitsune_Fruit.webp'),
  ('yeti', 'Yeti', 1, 'R$12,50', '/images/Yeti_Fruit.webp'),
  ('gas', 'Gas', 2, 'R$10,90', '/images/Gas_Fruit.webp'),
  ('leopard', 'Leopard', 4, 'R$9,90', '/images/Leopard_Fruit.webp'),
  ('mamute', 'Mamute', 3, 'R$3,90', '/images/Mammoth_Fruit.webp'),
  ('gravity', 'Gravity', 3, 'R$2,90', '/images/Gravity_Fruit.webp'),
  ('portal', 'Portal', 3, 'R$2,90', '/images/Portal_Fruit.webp'),
  ('buddha', 'Buddha', 4, 'R$3,90', '/images/Buddha_Fruit.webp'),
  ('shadow', 'Shadow', 2, 'R$2,99', '/images/Shadow_Fruit.webp'),
  ('venom', 'Venom', 2, 'R$2,99', '/images/Venom_Fruit.webp'),
  ('control', 'Control', 3, 'R$2,90', '/images/Control_Fruit.webp')
ON CONFLICT (id) DO NOTHING;

-- Inserir usuário admin padrão (senha: kaka123)
-- Hash gerado com bcrypt para "kaka123"
INSERT INTO admin_users (username, password_hash) VALUES
  ('admin', '$2a$10$xQZH4vGKZ3YXqWJGkPz5t.eDQQv8qCY9xKZxPPKZRO8vP6qxH5YVS')
ON CONFLICT (username) DO NOTHING;

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at 
  BEFORE UPDATE ON products 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

