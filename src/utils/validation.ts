import { z } from 'zod';

export const transportationActivitySchema = z.object({
  category: z.literal('transportation'),
  activityType: z.enum(['car', 'bus', 'train', 'plane', 'bicycle', 'walking']),
  details: z.object({
    mode: z.enum(['car', 'bus', 'train', 'plane', 'bicycle', 'walking']),
    distance: z.number().min(0.1).max(10000),
  }),
  timestamp: z.date().max(new Date(), 'Cannot log future activities'),
});

export const foodActivitySchema = z.object({
  category: z.literal('food'),
  activityType: z.enum(['beef', 'poultry', 'fish', 'vegetables', 'dairy']),
  details: z.object({
    type: z.enum(['beef', 'poultry', 'fish', 'vegetables', 'dairy']),
    quantity: z.number().min(0.1).max(100),
  }),
  timestamp: z.date().max(new Date()),
});

export const energyActivitySchema = z.object({
  category: z.literal('energy'),
  activityType: z.enum(['electricity', 'natural_gas', 'renewable']),
  details: z.object({
    source: z.enum(['electricity', 'natural_gas', 'renewable']),
    consumption: z.number().min(0.1).max(10000),
  }),
  timestamp: z.date().max(new Date()),
});

export const shoppingActivitySchema = z.object({
  category: z.literal('shopping'),
  activityType: z.enum(['clothing', 'electronics', 'household_goods']),
  details: z.object({
    category: z.enum(['clothing', 'electronics', 'household_goods']),
    quantity: z.number().int().min(1).max(100),
  }),
  timestamp: z.date().max(new Date()),
});

export const activitySchema = z.union([
  transportationActivitySchema,
  foodActivitySchema,
  energyActivitySchema,
  shoppingActivitySchema,
]);
