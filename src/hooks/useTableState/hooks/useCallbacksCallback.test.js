import { renderHook } from '@testing-library/react';

import { DEFAULT_RENDER_OPTIONS } from '~/support/testHelpers';

import useCallbacks from './useCallbacks';
import useCallbacksCallback from './useCallbacksCallback';
import useStateCallbacks from './useStateCallbacks';

const useRegisterCallback = (namespace, callback) => {
  useCallbacksCallback(namespace, callback);

  return useStateCallbacks();
};

describe('useCallbacksCallback', () => {
  it('registers a callback under the given namespace', () => {
    const aCallback = () => 'a result';
    const { result } = renderHook(
      () => useRegisterCallback('aCallback', aCallback),
      DEFAULT_RENDER_OPTIONS,
    );

    expect(result.current.current.aCallback).toEqual(aCallback);
  });

  it('does not register a namespace when it is not given a function', () => {
    const { result } = renderHook(
      () => useRegisterCallback('aMissingCallback', undefined),
      DEFAULT_RENDER_OPTIONS,
    );

    expect(result.current.current).not.toHaveProperty('aMissingCallback');
  });

  it('keeps a registered callback when re-rendered without a function', () => {
    const aCallback = () => 'a result';
    const { result, rerender } = renderHook(
      ({ callback }) => useRegisterCallback('aCallback', callback),
      { ...DEFAULT_RENDER_OPTIONS, initialProps: { callback: aCallback } },
    );

    expect(result.current.current.aCallback).toEqual(aCallback);

    rerender({ callback: undefined });

    expect(result.current.current.aCallback).toEqual(aCallback);
  });

  it('warns when it is not given a function', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    renderHook(
      () => useRegisterCallback('aMissingCallback', undefined),
      DEFAULT_RENDER_OPTIONS,
    );

    expect(warn).toHaveBeenCalled();

    warn.mockRestore();
  });

  describe('useCallbacks', () => {
    it('registers a callback under the given namespace', () => {
      const callbacksRef = { current: {} };
      const aCallback = () => 'a result';

      renderHook(() => useCallbacks('aCallback', aCallback, callbacksRef));

      expect(callbacksRef.current.aCallback).toEqual(aCallback);
    });

    it('does not register a namespace when it is not given a function', () => {
      const callbacksRef = { current: {} };

      renderHook(() =>
        useCallbacks('aMissingCallback', undefined, callbacksRef),
      );

      expect(callbacksRef.current).not.toHaveProperty('aMissingCallback');
    });
  });
});
