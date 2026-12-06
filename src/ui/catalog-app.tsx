import type { ComponentProps } from 'react';
import ElasticsearchAPIConnector from '@elastic/search-ui-elasticsearch-connector';
import { SearchProvider } from '@elastic/react-search-ui';
import { Container, Text, Title } from '@mantine/core';
import { PRODUCT_INDEX } from '../search/product-index.ts';
import { buildProductQuery } from '../search/product-query.ts';
import { CatalogSearch } from './catalog-search.tsx';

const searchConfig = {
  apiConnector: new ElasticsearchAPIConnector({
    host: new URL('/api/catalog/', window.location.origin).href,
    index: PRODUCT_INDEX,
    getQueryFn: ({ searchTerm }) => buildProductQuery(searchTerm ?? ''),
  }),
  trackUrlState: false,
  initialState: { resultsPerPage: 38 },
  searchQuery: {
    result_fields: {
      sku: { raw: {} },
      description: { raw: {} },
      brand: { raw: {} },
      category: { raw: {} },
      size: { raw: {} },
      unit: { raw: {} },
      price: { raw: {} },
      in_stock: { raw: {} },
    },
  },
  async onSearch(state, config, next) {
    const term = state.searchTerm?.trim() ?? '';
    const emptyResult = {
      requestId: '',
      facets: {},
      resultSearchTerm: term,
      totalPages: 0,
      totalResults: 0,
      pagingStart: 0,
      pagingEnd: 0,
      wasSearched: true,
      results: [],
      rawResponse: null,
    };

    if (!term) return { ...emptyResult, error: '' };
    try {
      return { ...await next({ ...state, searchTerm: term }, config), resultSearchTerm: term, error: '' };
    } catch {
      // Resolve failures through the driver's sequencer just like successful searches.
      return { ...emptyResult, error: 'The catalog couldn’t be reached. Try again.' };
    }
  },
} satisfies ComponentProps<typeof SearchProvider>['config'];

export function CatalogApp() {
  return (
    <>
      <header className="catalog-header">
        <Container size="lg" className="catalog-header-inner">
          <Text fw={750}>Counter catalog</Text>
          <Text size="sm" className="header-note">Sample catalog</Text>
        </Container>
      </header>
      <Container component="main" size="lg" className="catalog-main">
        <Title order={1}>Product search</Title>
        <Text className="page-intro">Find parts by description, brand, size, or SKU.</Text>
        <SearchProvider config={searchConfig}>
          <CatalogSearch />
        </SearchProvider>
      </Container>
    </>
  );
}
