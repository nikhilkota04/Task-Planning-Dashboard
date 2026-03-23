import { create } from 'zustand';
import { createTaskSlice, type TaskSlice } from './taskSlice';
import { createFilterSlice, type FilterSlice } from './filterSlice';

export type AppStore = TaskSlice & FilterSlice;

export const useAppStore = create<AppStore>()((...a) => ({
  ...createTaskSlice(...a),
  ...createFilterSlice(...a),
}));
