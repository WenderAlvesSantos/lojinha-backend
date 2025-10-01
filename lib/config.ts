// Configuração de conexão com banco de dados
// Suporta tanto Vercel Postgres quanto Neon

export const getDatabaseUrl = (): string => {
  // Tentar várias variáveis possíveis
  return (
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  );
};

export const getJWTSecret = (): string => {
  return process.env.JWT_SECRET || 'seu-secret-super-secreto-aqui-mude-em-producao';
};

