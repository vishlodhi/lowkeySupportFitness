import { createCollectionModel } from './baseModel.js';

export const MemberModel = createCollectionModel('members', [
  'id',
  'name',
  'email',
  'phone',
  'planId',
  'planName',
  'billingCycle',
  'status',
  'goal',
  'joinedAt',
]);
