const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.blogPost.findMany({ select: { title: true, coverImage: true } })
  .then(posts => { console.log(JSON.stringify(posts, null, 2)); return p.$disconnect(); });
