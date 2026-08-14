import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const menuItems = [
  {
    name: 'Margherita Pizza',
    description: 'Stone-baked pizza with tomato, mozzarella, and fresh basil.',
    price: '299.00',
    imageUrl: '/images/margherita-pizza.jpg',
    isAvailable: true,
  },
  {
    name: 'Chicken Burger',
    description:
      'Grilled chicken, lettuce, tomato, and house sauce in a brioche bun.',
    price: '249.00',
    imageUrl: '/images/chicken-burger.jpg',
    isAvailable: true,
  },
  {
    name: 'French Fries',
    description: 'Crisp golden fries seasoned with sea salt.',
    price: '129.00',
    imageUrl: '/images/french-fries.jpg',
    isAvailable: true,
  },
  {
    name: 'Pasta',
    description: 'Penne tossed in a rich tomato and herb sauce.',
    price: '279.00',
    imageUrl: '/images/pasta.jpg',
    isAvailable: true,
  },
  {
    name: 'Caesar Salad',
    description:
      'Crisp romaine, parmesan, croutons, and creamy Caesar dressing.',
    price: '219.00',
    imageUrl: '/images/caesar-salad.jpg',
    isAvailable: true,
  },
  {
    name: 'Chocolate Brownie',
    description: 'Dense chocolate brownie with a soft, fudgy centre.',
    price: '149.00',
    imageUrl: '/images/chocolate-brownie.jpg',
    isAvailable: true,
  },
] as const;

async function main() {
  for (const item of menuItems) {
    await prisma.menuItem.upsert({
      where: { name: item.name },
      update: item,
      create: item,
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error('Database seed failed', error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
