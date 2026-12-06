import { useRef } from 'react';
import { useSearch } from '@elastic/react-search-ui';
import { Alert, Button, Loader, Paper, Text, TextInput, Title } from '@mantine/core';

const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const stockFormat = new Intl.NumberFormat('en-US');

export function CatalogSearch() {
  const { searchTerm = '', resultSearchTerm, results, totalResults, error, isLoading, setSearchTerm } = useSearch();
  const input = useRef<HTMLInputElement>(null);
  const term = searchTerm.trim();
  const hasQuery = term.length > 0;
  const waiting = hasQuery && (isLoading || resultSearchTerm !== term);
  const showError = hasQuery && !waiting && Boolean(error);
  const showResults = hasQuery && !waiting && !showError && results.length > 0;

  return (
    <>
      <Paper
        component="form"
        role="search"
        withBorder
        className="search-panel"
        onSubmit={(event) => {
          event.preventDefault();
          if (hasQuery) setSearchTerm(searchTerm);
        }}
      >
        <TextInput
          ref={input}
          label="Search products"
          type="search"
          autoComplete="off"
          spellCheck={false}
          size="lg"
          value={searchTerm}
          placeholder="Try ¾ copper elbow or CU-90-075"
          classNames={{ input: 'search-input', label: 'search-label' }}
          leftSection={
            <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.5" cy="10.5" r="5.5" />
              <path d="m15 15 4 4" strokeLinecap="round" />
            </svg>
          }
          rightSection={searchTerm && (
            <Button
              type="button"
              size="xs"
              variant="subtle"
              aria-label="Clear search"
              onClick={() => {
                setSearchTerm('');
                input.current?.focus();
              }}
            >
              Clear
            </Button>
          )}
          rightSectionWidth={76}
          onChange={(event) => setSearchTerm(event.currentTarget.value, { debounce: 300 })}
        />
      </Paper>

      <section aria-labelledby="results-heading" className="search-results">
        <div className="results-heading">
          <Title order={2} id="results-heading">Results</Title>
          <Text component="p" role="status" className="results-status">
            {waiting && <><Loader size={14} aria-hidden="true" /> Searching…</>}
            {showResults && `${totalResults} ${totalResults === 1 ? 'match' : 'matches'}`}
            {hasQuery && !waiting && !showError && !showResults && 'No matches'}
          </Text>
        </div>

        {!hasQuery && (
          <Paper withBorder className="empty-state">
            <Text fw={650}>Start with what you know</Text>
            <Text className="supporting-text">A partial description, a size, or an exact SKU is enough to start.</Text>
          </Paper>
        )}
        {hasQuery && !waiting && !showError && !showResults && (
          <Paper withBorder className="empty-state">
            <Text fw={650}>No products found</Text>
            <Text className="supporting-text">Try fewer words or check the SKU.</Text>
          </Paper>
        )}
        {showError && (
          <Alert role="alert" color="red" title="Search unavailable">
            <Text size="sm">{error}</Text>
            <Button
              type="button"
              variant="outline"
              color="red"
              size="xs"
              mt="sm"
              onClick={() => {
                setSearchTerm(searchTerm);
                input.current?.focus();
              }}
            >
              Retry search
            </Button>
          </Alert>
        )}
        {showResults && (
          <ol role="list" className="product-results" aria-label="Products in relevance order">
            {results.map(({ sku, description, brand, category, size, unit, price, in_stock }) => (
              <Paper component="li" withBorder key={sku.raw} className="product-row">
                <details className="product-disclosure">
                  <summary className="product-summary">
                    <span className="product-identity">
                      <span className="product-name">{description.raw}</span>
                      <span className="product-meta">
                        <span><span className="product-label">SKU</span> <span className="product-sku">{sku.raw}</span></span>
                        <span><span className="product-label">Brand</span> {brand.raw}</span>
                        <span><span className="product-label">Size</span> {size.raw}</span>
                      </span>
                    </span>
                    <span className="product-summary-aside">
                      <span className="product-numbers">
                        <span className="product-price">{priceFormat.format(price.raw)}</span>
                        <span className="product-stock">{stockFormat.format(in_stock.raw)} in stock</span>
                      </span>
                      <span className="product-toggle">
                        Details
                        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </span>
                  </summary>
                  <dl className="product-detail">
                    <div className="product-detail-description">
                      <dt>Full description</dt>
                      <dd>{description.raw}</dd>
                    </div>
                    <div><dt>Category</dt><dd>{category.raw}</dd></div>
                    <div><dt>Unit</dt><dd>{unit.raw}</dd></div>
                  </dl>
                </details>
              </Paper>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
