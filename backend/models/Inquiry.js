import { createCollectionModel } from './baseModel.js';

export const InquiryModel = createCollectionModel('inquiries', [
  'id',
  'name',
  'email',
  'phone',
  'interest',
  'preferredSlot',
  'goal',
  'status',
  'createdAt',
]);
