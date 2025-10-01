import { sql } from '@vercel/postgres';

export interface Product {
  id: string;
  nome: string;
  qtd: number;
  preco: string;
  imagem: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface StockHistory {
  id: number;
  product_id: string;
  old_quantity: number;
  new_quantity: number;
  changed_by: string | null;
  changed_at: Date;
}

export const db = {
  // Produtos
  async getAllProducts(): Promise<Product[]> {
    const { rows } = await sql`SELECT * FROM products ORDER BY nome`;
    return rows as Product[];
  },

  async getProductById(id: string): Promise<Product | null> {
    const { rows } = await sql`SELECT * FROM products WHERE id = ${id}`;
    return rows[0] as Product || null;
  },

  async createProduct(product: Omit<Product, 'created_at' | 'updated_at'>): Promise<Product> {
    const { rows } = await sql`
      INSERT INTO products (id, nome, qtd, preco, imagem)
      VALUES (${product.id}, ${product.nome}, ${product.qtd}, ${product.preco}, ${product.imagem})
      RETURNING *
    `;
    return rows[0] as Product;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.nome !== undefined) {
      fields.push(`nome = $${paramIndex++}`);
      values.push(updates.nome);
    }
    if (updates.qtd !== undefined) {
      fields.push(`qtd = $${paramIndex++}`);
      values.push(updates.qtd);
    }
    if (updates.preco !== undefined) {
      fields.push(`preco = $${paramIndex++}`);
      values.push(updates.preco);
    }
    if (updates.imagem !== undefined) {
      fields.push(`imagem = $${paramIndex++}`);
      values.push(updates.imagem);
    }

    if (fields.length === 0) {
      return this.getProductById(id);
    }

    values.push(id);
    const query = `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    
    const { rows } = await sql.query(query, values);
    return rows[0] as Product || null;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM products WHERE id = ${id}`;
    return (result.rowCount ?? 0) > 0;
  },

  // Estoque
  async updateStock(id: string, newQuantity: number, changedBy?: string): Promise<Product | null> {
    const product = await this.getProductById(id);
    if (!product) return null;

    // Registrar histórico
    await sql`
      INSERT INTO stock_history (product_id, old_quantity, new_quantity, changed_by)
      VALUES (${id}, ${product.qtd}, ${newQuantity}, ${changedBy || null})
    `;

    // Atualizar estoque
    const { rows } = await sql`
      UPDATE products 
      SET qtd = ${newQuantity} 
      WHERE id = ${id}
      RETURNING *
    `;
    
    return rows[0] as Product || null;
  },

  async incrementStock(id: string, changedBy?: string): Promise<Product | null> {
    const product = await this.getProductById(id);
    if (!product) return null;
    return this.updateStock(id, product.qtd + 1, changedBy);
  },

  async decrementStock(id: string, changedBy?: string): Promise<Product | null> {
    const product = await this.getProductById(id);
    if (!product || product.qtd <= 0) return null;
    return this.updateStock(id, product.qtd - 1, changedBy);
  },

  // Histórico
  async getStockHistory(productId?: string, limit: number = 50): Promise<StockHistory[]> {
    if (productId) {
      const { rows } = await sql`
        SELECT * FROM stock_history 
        WHERE product_id = ${productId}
        ORDER BY changed_at DESC
        LIMIT ${limit}
      `;
      return rows as StockHistory[];
    }
    
    const { rows } = await sql`
      SELECT * FROM stock_history 
      ORDER BY changed_at DESC
      LIMIT ${limit}
    `;
    return rows as StockHistory[];
  },

  // Admin
  async getAdminByUsername(username: string) {
    const { rows } = await sql`
      SELECT * FROM admin_users WHERE username = ${username}
    `;
    return rows[0] || null;
  }
};

