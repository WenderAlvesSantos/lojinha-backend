import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

// GET /api/products - Listar todos os produtos (público)
export async function GET() {
  try {
    const products = await db.getAllProducts();
    return NextResponse.json(products);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produtos' },
      { status: 500 }
    );
  }
}

// POST /api/products - Criar novo produto (protegido)
export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, nome, qtd, preco, imagem } = body;

    if (!id || !nome || qtd === undefined || !preco || !imagem) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: id, nome, qtd, preco, imagem' },
        { status: 400 }
      );
    }

    // Verificar se já existe
    const existing = await db.getProductById(id);
    if (existing) {
      return NextResponse.json(
        { error: 'Produto com este ID já existe' },
        { status: 409 }
      );
    }

    const product = await db.createProduct({
      id,
      nome,
      qtd: Number(qtd),
      preco,
      imagem
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    return NextResponse.json(
      { error: 'Erro ao criar produto' },
      { status: 500 }
    );
  }
}

