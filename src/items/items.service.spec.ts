import { Test } from '@nestjs/testing';
import { ItemsService } from './items.service';
import { PrismaService } from '../prisma/prisma.service';
import { Item, ItemStatus } from '@prisma/client';
import { NotFoundException } from '@nestjs/common';

const mockPrismaService = {
  item: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

describe('ItemsServiceTest', () => {
  let itemsService: ItemsService;
  let prismaService: typeof mockPrismaService;
  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ItemsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    itemsService = module.get<ItemsService>(ItemsService);
    prismaService = module.get<typeof mockPrismaService>(PrismaService);
  });

  describe('findAll', () => {
    it('正常形', async () => {
      prismaService.item.findMany.mockResolvedValue([]);
      const expected = [];
      const result = await itemsService.findAll();
      expect(result).toEqual(expected);
    });
  });

  describe('findById', () => {
    it('正常形', async () => {
      const item: Item = {
        id: 'test-id1',
        name: 'test-item1',
        price: 100,
        descripsion: '',
        status: ItemStatus.ON_SALE,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        userId: 'test-user1',
      };
      prismaService.item.findUnique.mockResolvedValue(item);

      const result = await itemsService.findById('test-id1');
      expect(result).toEqual(item);
      expect(prismaService.item.findUnique).toHaveBeenCalledWith({
        where: { id: 'test-id1' },
      });
    });

    it('異常系：商品が存在しない', async () => {
      prismaService.item.findUnique.mockResolvedValue(null);
      await expect(itemsService.findById('test-id1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('正常形', async () => {
      const itemDto = {
        name: 'test-id1',
        price: 1000,
        descripsion: '',
      };

      const userId = 'test-user1';

      const expectedItem: Item = {
        id: 'test-id-001',
        name: itemDto.name,
        price: itemDto.price,
        descripsion: itemDto.descripsion,
        status: ItemStatus.ON_SALE,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        userId,
      };

      prismaService.item.create.mockResolvedValue(expectedItem);

      const result = await itemsService.create(itemDto, userId);

      expect(result).toEqual(expectedItem);
      expect(prismaService.item.create).toHaveBeenCalledWith({
        data: {
          name: itemDto.name,
          price: itemDto.price,
          descripsion: itemDto.descripsion,
          status: ItemStatus.ON_SALE,
          userId,
        },
      });
    });
  });

  describe('updateStatus', () => {
    it('正常形', async () => {
      const mockItemId = 'test-Item-Id';

      const expectedItem: Item = {
        id: mockItemId,
        name: 'test-item1',
        price: 100,
        descripsion: '',
        status: ItemStatus.SOLD_OUT,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        userId: 'test-user1',
      };

      prismaService.item.update.mockResolvedValue(expectedItem);

      const result = await itemsService.updateStatus(mockItemId);

      expect(result).toEqual(expectedItem);
      expect(prismaService.item.update).toHaveBeenCalledWith({
        data: {
          status: 'SOLD_OUT',
        },
        where: {
          id: mockItemId,
        },
      });
    });
  });

  describe('delete', () => {
    it('正常形', async () => {
      const mockUserId = 'test-User-Id';
      const mockitemId = 'test-Item-Id';

      await itemsService.delete(mockitemId, mockUserId);

      expect(prismaService.item.delete).toHaveBeenCalledWith({
        where: {
          id: mockitemId,
          userId: mockUserId,
        },
      });
    });
  });
});
