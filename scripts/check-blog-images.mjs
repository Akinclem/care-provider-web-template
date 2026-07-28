import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const posts = await p.blogPost.findMany({ select: { title: true, coverImage: true } });
console.log(JSON.stringify(posts, null, 2));
await p.$disconnect();
