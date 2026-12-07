import { createCollectionModel } from './baseModel.js';

export const TrainerModel = createCollectionModel('trainers', [
  'id',
  'name',
  'photo',
  'specialty',
  'experience',
  'certifications',
  'bio',
]);
