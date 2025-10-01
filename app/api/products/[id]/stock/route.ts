import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

// PATCH /api/products/:id/stock - Atualizar estoque (protegido)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { qtd, action } = body;

    let product;

    if (action === 'increment') {
      product = await db.incrementStock(id, auth.username);
    } else if (action === 'decrement') {
      product = await db.decrementStock(id, auth.username);
    } else if (qtd !== undefined) {
      product = await db.updateStock(id, Number(qtd), auth.username);
    } else {
      return NextResponse.json(
        { error: 'Forneça "qtd" ou "action" (increment/decrement)' },
        { status: 400 }
      );
    }

    if (!product) {
      return NextResponse.json(
        { error: 'Produto não encontrado ou estoque inválido' },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Erro ao atualizar estoque:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar estoque' },
      { status: 500 }
    );
  }
}
