import { renderHook, act, waitFor } from '@testing-library/react';

import { DEFAULT_RENDER_OPTIONS } from '~/support/testHelpers';
import filterConfig from '~/support/factories/filters';
import { toFilterToolbarConfig } from '~/components/PrimaryToolbar/helpers/toFilterToolbarConfig';
import useStateCallbacks from '~/hooks/useTableState/hooks/useStateCallbacks';

import useFilterConfig from './useFilterConfig';

describe('useFilterConfig', () => {
  beforeAll(() => {
    fetch.mockResponseOnce(JSON.stringify({ data: [] }));
  });

  it('returns filter building blocks', async () => {
    const { result } = renderHook(
      () =>
        useFilterConfig({
          filters: {
            filterConfig,
          },
        }),
      DEFAULT_RENDER_OPTIONS,
    );

    await waitFor(() => expect(result.current.enableFilters).toBe(true));
    expect(result.current.filterConfig).toHaveLength(filterConfig.length);
    expect(result.current.onFilterUpdate).toEqual(expect.any(Function));
    expect(result.current.onFilterDelete).toEqual(expect.any(Function));
  });

  it('returns disabled state if no filters are provided', async () => {
    const { result } = renderHook(
      () => useFilterConfig(),
      DEFAULT_RENDER_OPTIONS,
    );

    await waitFor(() => expect(result.current.enableFilters).toBe(false));
  });

  it('can add and delete filters and clears activeFilters', async () => {
    const { result } = renderHook(
      () =>
        useFilterConfig({
          filters: {
            filterConfig,
          },
        }),
      DEFAULT_RENDER_OPTIONS,
    );

    await waitFor(() => expect(result.current.enableFilters).toBe(true));

    const { toolbarProps } = toFilterToolbarConfig(result.current);

    await waitFor(() => toolbarProps.filterConfig.items[0].filterValues);

    await act(() =>
      toolbarProps.filterConfig.items[0].filterValues.onChange('title', 'asd'),
    );

    const { toolbarProps: updatedToolbarProps } = toFilterToolbarConfig(
      result.current,
    );

    expect(updatedToolbarProps.activeFiltersConfig.filters).toEqual([
      { category: 'Title', chips: [{ name: 'asd' }] },
    ]);

    await act(() =>
      updatedToolbarProps.activeFiltersConfig.onDelete(undefined, [
        {
          category: 'title',
          chips: [
            {
              name: 'asd',
            },
          ],
        },
      ]),
    );

    expect(result.current.activeFilters).toEqual({});
  });

  it('provides a resetFilters callback that restores the initial active filters', async () => {
    const initialActiveFilters = { title: ['initial title'] };

    const { result } = renderHook(
      () => ({
        filters: useFilterConfig({
          filters: {
            filterConfig,
            activeFilters: initialActiveFilters,
          },
        }),
        callbacks: useStateCallbacks(),
      }),
      DEFAULT_RENDER_OPTIONS,
    );

    await waitFor(() =>
      expect(result.current.filters.enableFilters).toBe(true),
    );
    await waitFor(() =>
      expect(result.current.callbacks.current.resetFilters).toEqual(
        expect.any(Function),
      ),
    );

    expect(result.current.filters.activeFilters).toEqual(initialActiveFilters);

    await act(async () =>
      result.current.callbacks.current.setFilter('title', ['changed title']),
    );

    expect(result.current.filters.activeFilters).toEqual({
      title: ['changed title'],
    });

    await act(async () => result.current.callbacks.current.resetFilters());

    expect(result.current.filters.activeFilters).toEqual(initialActiveFilters);
  });
});
