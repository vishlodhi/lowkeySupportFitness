import { createCollectionModel } from './baseModel.js';

export const ProgramModel = createCollectionModel('programs', [
  'id',
  'title',
  'category',
  'level',
  'duration',
  'schedule',
  'coach',
  'capacity',
  'enrolled',
  'summary',
]);
