import { createCollectionModel } from './baseModel.js';

export const AdminModel = createCollectionModel('admins', [
  'id',
  'name',
  'email',
  'role',
  'passwordHash',
]);
