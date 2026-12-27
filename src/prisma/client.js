import { PrismaClient } from '@prisma/orm-postgres'; // или из другого пакета Prisma 8
import contract from './contract.json' with { type: 'json' };

export const prisma = new PrismaClient({ contract });
export { PrismaClient };