import { loadFromStorage, saveToStorage } from '../../utils/storage';

describe('storage utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveToStorage', () => {
    it('saves data under the namespaced key', () => {
      saveToStorage('tasks', [{ id: '1' }]);
      const raw = localStorage.getItem('task-planning-dashboard:tasks');
      expect(raw).toBe(JSON.stringify([{ id: '1' }]));
    });

    it('handles primitive values', () => {
      saveToStorage('theme', 'dark');
      const raw = localStorage.getItem('task-planning-dashboard:theme');
      expect(raw).toBe('"dark"');
    });
  });

  describe('loadFromStorage', () => {
    it('returns parsed data when key exists', () => {
      localStorage.setItem(
        'task-planning-dashboard:tasks',
        JSON.stringify([{ id: '1' }])
      );
      const result = loadFromStorage<{ id: string }[]>('tasks');
      expect(result).toEqual([{ id: '1' }]);
    });

    it('returns null when key does not exist', () => {
      expect(loadFromStorage('nonexistent')).toBeNull();
    });

    it('returns null when stored value is invalid JSON', () => {
      localStorage.setItem('task-planning-dashboard:bad', '{invalid json}');
      expect(loadFromStorage('bad')).toBeNull();
    });
  });
});
