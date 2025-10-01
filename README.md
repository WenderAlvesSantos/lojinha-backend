# 🍎 Lojinha do Kaka - Backend API

Backend Next.js com Vercel Postgres para gerenciar produtos e estoque.

## 🚀 Quick Start

### Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Configurar .env.local (copiar de env.example)
cp env.example .env.local

# Editar .env.local com suas credenciais do Postgres

# Rodar servidor de desenvolvimento
npm run dev
```

Servidor rodando em: http://localhost:3000

## 📡 API Endpoints

### Públicos (Sem Autenticação)

#### GET /api/products
Listar todos os produtos

```bash
curl http://localhost:3000/api/products
```

#### GET /api/products/:id
Buscar produto por ID

```bash
curl http://localhost:3000/api/products/kitsune
```

### Autenticação

#### POST /api/auth/login
Fazer login e receber token JWT

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"kaka123"}'
```

Resposta:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "username": "admin"
  }
}
```

### Protegidos (Requerem Token)

Adicione header: `Authorization: Bearer SEU_TOKEN`

#### POST /api/products
Criar novo produto

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "id": "phoenix",
    "nome": "Phoenix",
    "qtd": 3,
    "preco": "R$15,00",
    "imagem": "/images/Phoenix_Fruit.webp"
  }'
```

#### PATCH /api/products/:id
Atualizar produto

```bash
curl -X PATCH http://localhost:3000/api/products/phoenix \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"preco":"R$20,00"}'
```

#### DELETE /api/products/:id
Deletar produto

```bash
curl -X DELETE http://localhost:3000/api/products/phoenix \
  -H "Authorization: Bearer SEU_TOKEN"
```

#### PATCH /api/products/:id/stock
Atualizar estoque

```bash
# Incrementar
curl -X PATCH http://localhost:3000/api/products/kitsune/stock \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"action":"increment"}'

# Decrementar
curl -X PATCH http://localhost:3000/api/products/kitsune/stock \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"action":"decrement"}'

# Definir quantidade específica
curl -X PATCH http://localhost:3000/api/products/kitsune/stock \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"qtd":10}'
```

#### GET /api/stock-history
Ver histórico de mudanças no estoque

```bash
# Todos os produtos
curl http://localhost:3000/api/stock-history \
  -H "Authorization: Bearer SEU_TOKEN"

# Produto específico
curl "http://localhost:3000/api/stock-history?productId=kitsune&limit=20" \
  -H "Authorization: Bearer SEU_TOKEN"
```

## 🗄️ Banco de Dados

### Schema

Veja `schema.sql` para a estrutura completa.

Tabelas:
- `products` - Produtos e estoque
- `stock_history` - Histórico de mudanças
- `admin_users` - Usuários admin

### Executar Schema

```sql
-- Executar no Vercel Postgres Query Editor
-- ou via psql localmente
```

### Credenciais Padrão

- **Usuário:** admin
- **Senha:** kaka123

⚠️ **MUDE ISSO EM PRODUÇÃO!**

## 🔐 Segurança

### Gerar JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Adicione em `.env.local` ou variáveis de ambiente da Vercel.

### Mudar Senha Admin

```javascript
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('SUA_NOVA_SENHA', 10);
console.log(hash);
```

Atualize no banco:

```sql
UPDATE admin_users 
SET password_hash = 'NOVO_HASH' 
WHERE username = 'admin';
```

## 🚀 Deploy

Veja `DEPLOY_FULL_STACK.md` na raiz do projeto para instruções completas.

### Vercel (Recomendado)

```bash
vercel

# Ou para produção
vercel --prod
```

## 📁 Estrutura

```
lojinha-backend/
├── app/
│   └── api/
│       ├── auth/login/route.ts
│       ├── products/
│       │   ├── route.ts
│       │   └── [id]/
│       │       ├── route.ts
│       │       └── stock/route.ts
│       └── stock-history/route.ts
├── lib/
│   ├── db.ts          # Funções do banco
│   └── auth.ts        # Autenticação JWT
├── middleware.ts      # CORS
├── schema.sql         # Schema do banco
└── README.md
```

## 🧪 Testes

```bash
# Testar API localmente
npm run dev

# Em outro terminal
curl http://localhost:3000/api/products
```

## 📝 Variáveis de Ambiente

```env
# Postgres (Vercel configura automaticamente)
POSTGRES_URL=
POSTGRES_PRISMA_URL=
POSTGRES_URL_NON_POOLING=
POSTGRES_USER=
POSTGRES_HOST=
POSTGRES_PASSWORD=
POSTGRES_DATABASE=

# JWT Secret (OBRIGATÓRIO)
JWT_SECRET=seu-secret-aqui
```

## 🤝 Integração com Frontend

O frontend Angular deve configurar:

```typescript
// environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://seu-backend.vercel.app/api'
};
```

## 📦 Dependências

- `@vercel/postgres` - Cliente Postgres serverless
- `bcryptjs` - Hash de senhas
- `jsonwebtoken` - Autenticação JWT
- `next` - Framework

## 🐛 Troubleshooting

### Erro de Conexão ao Banco

- Verifique variáveis de ambiente
- Confirme que Postgres está criado na Vercel
- Execute `schema.sql`

### CORS Errors

- Adicione URL do frontend em `middleware.ts`
- Redeploy

### Token Inválido

- Token expira em 24h
- Faça login novamente
- Verifique `JWT_SECRET`

---

**Desenvolvido para Lojinha do Kaka** 🍎
