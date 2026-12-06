// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildProductQuery } from '../search/product-query.ts';
import { CatalogApp } from './catalog-app.tsx';

const elbow = {
  sku: 'CU-90-075',
  description: 'CU 90 ELL C X C 3/4',
  brand: 'NIBCO',
  category: 'Copper Fittings',
  size: '3/4"',
  unit: 'EA',
  price: 3.40,
  in_stock: 320,
};

function searchResponse(products: Array<typeof elbow> = []) {
  return Response.json({
    hits: {
      total: { value: products.length, relation: 'eq' },
      hits: products.map((product) => ({ _id: product.sku, _source: product })),
    },
  });
}

function renderCatalog() {
  render(<MantineProvider env="test" forceColorScheme="light"><CatalogApp /></MantineProvider>);
  return screen.getByRole('searchbox', { name: 'Search products' }) as HTMLInputElement;
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('debounces searches, renders catalog fields, and clears without another request', async () => {
  vi.useFakeTimers();
  const fetchSearch = vi.fn<typeof fetch>().mockResolvedValueOnce(searchResponse([elbow]));
  vi.stubGlobal('fetch', fetchSearch);
  const input = renderCatalog();
  expect(screen.getByText('Start with what you know')).toBeTruthy();

  fireEvent.change(input, { target: { value: 'copper' } });
  fireEvent.change(input, { target: { value: '¾ copper elbow' } });
  await act(() => vi.advanceTimersByTimeAsync(299));
  expect(fetchSearch).not.toHaveBeenCalled();
  expect(screen.getByRole('status').textContent).toContain('Searching');
  await act(() => vi.advanceTimersByTimeAsync(10));

  expect(fetchSearch).toHaveBeenCalledTimes(1);
  const [url, request] = fetchSearch.mock.calls[0];
  expect(new URL(String(url)).pathname).toBe('/api/catalog/onsemble-products/_search');
  expect(JSON.parse(String(request?.body)).query).toEqual(buildProductQuery('¾ copper elbow'));
  expect(screen.getByRole('status').textContent).toBe('1 match');
  const row = within(screen.getByRole('listitem').querySelector('summary')!);
  expect(row.getByText(elbow.description)).toBeTruthy();
  for (const text of [elbow.sku, elbow.brand, elbow.size, '$3.40', '320 in stock']) {
    expect(row.getByText(text)).toBeTruthy();
  }

  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
  await act(() => vi.advanceTimersByTimeAsync(310));
  expect(document.activeElement).toBe(input);
  expect(screen.queryByText(elbow.sku)).toBeNull();
  expect(fetchSearch).toHaveBeenCalledTimes(1);
});

it('opens and closes the full catalog details from the same result row', async () => {
  const fetchSearch = vi.fn<typeof fetch>().mockResolvedValueOnce(searchResponse([elbow]));
  vi.stubGlobal('fetch', fetchSearch);
  const input = renderCatalog();
  fireEvent.change(input, { target: { value: elbow.sku } });

  const details = (await screen.findByRole('listitem')).querySelector('details')!;
  const summary = details.querySelector('summary')!;
  expect(details.open).toBe(false);

  fireEvent.click(summary);
  expect(details.open).toBe(true);
  const expanded = within(details.querySelector('dl')!);
  expect(expanded.getByText(elbow.description)).toBeTruthy();
  expect(expanded.getByText(elbow.category)).toBeTruthy();
  expect(expanded.getByText(elbow.unit)).toBeTruthy();

  fireEvent.click(summary);
  expect(details.open).toBe(false);
});

it('distinguishes no matches from an error and lets staff retry', async () => {
  const fetchSearch = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(searchResponse())
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(searchResponse([elbow]));
  vi.stubGlobal('fetch', fetchSearch);
  const input = renderCatalog();

  fireEvent.change(input, { target: { value: 'unknown' } });
  expect(await screen.findByText('No products found')).toBeTruthy();
  fireEvent.change(input, { target: { value: elbow.sku } });
  expect((await screen.findByRole('alert')).textContent).toContain('Search unavailable');
  fireEvent.click(screen.getByRole('button', { name: 'Retry search' }));
  expect(document.activeElement).toBe(input);
  expect(await screen.findByText(elbow.sku)).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('shows a generic error for an Elasticsearch HTTP failure and lets staff retry', async () => {
  const fetchSearch = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ error: { reason: 'sensitive internal detail' } }, { status: 503 }))
    .mockResolvedValueOnce(searchResponse([elbow]));
  vi.stubGlobal('fetch', fetchSearch);
  const input = renderCatalog();

  fireEvent.change(input, { target: { value: 'copper' } });
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Search failed. Try again.');
  expect(alert.textContent).not.toContain('sensitive internal detail');
  expect(input.value).toBe('copper');

  fireEvent.click(screen.getByRole('button', { name: 'Retry search' }));
  expect(document.activeElement).toBe(input);
  expect(await screen.findByText(elbow.sku)).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('does not replace current results with a late failure from an earlier query', async () => {
  const earlier = Promise.withResolvers<Response>();
  const fetchSearch = vi.fn<typeof fetch>()
    .mockReturnValueOnce(earlier.promise)
    .mockResolvedValueOnce(searchResponse([elbow]));
  vi.stubGlobal('fetch', fetchSearch);
  const input = renderCatalog();

  fireEvent.change(input, { target: { value: 'copper' } });
  await waitFor(() => expect(fetchSearch).toHaveBeenCalledTimes(1));
  fireEvent.change(input, { target: { value: elbow.sku } });
  expect(await screen.findByText(elbow.sku)).toBeTruthy();

  await act(async () => earlier.reject(new Error('previous request failed')));
  expect(screen.getByText(elbow.sku)).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});
