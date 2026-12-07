import { createCollectionModel } from './baseModel.js';

export const PlanModel = createCollectionModel('plans', [
  'id',
  'name',
  'badge',
  'monthlyPrice',
  'annualPrice',
  'description',
  'features',
  'popular',
]);
