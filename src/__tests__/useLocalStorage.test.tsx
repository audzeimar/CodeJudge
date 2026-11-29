import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from '../hooks/useLocalStorage';

describe('useLocalStorage', () => {
  it('saves and restores values', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));
    act(() => result.current[1](5));
    expect(result.current[0]).toBe(5);
    expect(localStorage.getItem('count')).toBe('5');

    // a fresh hook should read the stored value
    const second = renderHook(() => useLocalStorage('count', 0));
    expect(second.result.current[0]).toBe(5);
  });

  it('falls back to the initial value on corrupted json', () => {
    localStorage.setItem('broken', '{not json');
    const { result } = renderHook(() => useLocalStorage('broken', 'default'));
    expect(result.current[0]).toBe('default');
  });

  it('switches value when the key changes', () => {
    localStorage.setItem('a', '"from a"');
    localStorage.setItem('b', '"from b"');
    const { result, rerender } = renderHook(({ k }) => useLocalStorage(k, ''), {
      initialProps: { k: 'a' },
    });
    expect(result.current[0]).toBe('from a');
    rerender({ k: 'b' });
    expect(result.current[0]).toBe('from b');
  });
});
