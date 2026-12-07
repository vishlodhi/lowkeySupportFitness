import { createCollectionModel } from './baseModel.js';

export const TransformationModel = createCollectionModel('transformations', [
  'id',
  'name',
  'result',
  'timeframe',
  'plan',
  'story',
  'image',
  'createdAt',
]);
