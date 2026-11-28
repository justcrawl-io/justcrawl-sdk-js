/** The `Extraction` tag: structured results, schemas, custom attributes, backfill. */

import type { BodyOf, PathParamsOf, QueryOf, ResultOf } from '../types.js';
import { Resource, type CallOptions } from './base.js';

export class ExtractionResource extends Resource {
  /** Recent extraction results across the org, optionally filtered by domain. */
  listResults(
    query?: QueryOf<'/api/v1/extraction/results', 'get'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/results', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/results',
      this.opts(options, { query: this.q(query) }),
    );
  }

  /**
   * The extraction result for one job, keyed by job.
   *
   * Branch on `status`. `available` carries the latest revision; `no_extraction`
   * is a scrape-only job's final answer. **A `202` with `status: 'pending'` is
   * not a result**: the result is not stored yet, and the response carries
   * `retryAfterSeconds` plus a `Retry-After` header. `polling.ts` waits it out.
   * A replay job's id resolves to the capture it replayed.
   */
  getResultByJob(
    jobId: string,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/results/{jobId}', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/results/{jobId}',
      this.opts(options, { path: { jobId } }),
    );
  }

  /** A download target for the raw extraction JSON (extracted values, not page HTML) behind a job's result. */
  getRawResult(
    jobId: string,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/results/{jobId}/raw', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/results/{jobId}/raw',
      this.opts(options, { path: { jobId } }),
    );
  }

  /** Discovered XPath schemas, filterable by domain and page type. */
  listSchemas(
    query?: QueryOf<'/api/v1/extraction/schemas', 'get'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/schemas', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/schemas',
      this.opts(options, { query: this.q(query) }),
    );
  }

  /**
   * One domain's schema for a page type.
   *
   * `pageType` is the spec's own enum rather than a bare `string`, derived here
   * so it cannot drift: it was `string` until the typed `request()` refused it,
   * which meant a caller could ask for a page type the API has never had and
   * find out only from the 404.
   */
  getSchema(
    domain: PathParamsOf<'/api/v1/extraction/schemas/{domain}/{pageType}', 'get'>['domain'],
    pageType: PathParamsOf<'/api/v1/extraction/schemas/{domain}/{pageType}', 'get'>['pageType'],
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/schemas/{domain}/{pageType}', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/schemas/{domain}/{pageType}',
      this.opts(options, { path: { domain, pageType } }),
    );
  }

  /** Custom attributes configured for a domain. */
  getAttributes(
    domain: string,
    query?: QueryOf<'/api/v1/extraction/attributes/{domain}', 'get'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/attributes/{domain}', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/attributes/{domain}',
      this.opts(options, { query: this.q(query), path: { domain } }),
    );
  }

  /** Replace a domain's custom attributes wholesale. */
  setAttributes(
    domain: string,
    body: BodyOf<'/api/v1/extraction/attributes/{domain}', 'put'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/attributes/{domain}', 'put'>> {
    return this.client.request(
      'put',
      '/api/v1/extraction/attributes/{domain}',
      this.opts(options, { body, path: { domain } }),
    );
  }

  deleteAttributes(
    domain: string,
    query?: QueryOf<'/api/v1/extraction/attributes/{domain}', 'delete'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/attributes/{domain}', 'delete'>> {
    return this.client.request(
      'delete',
      '/api/v1/extraction/attributes/{domain}',
      this.opts(options, { query: this.q(query), path: { domain } }),
    );
  }

  /** Try an XPath against captured HTML without running a job. */
  testXPath(
    body: BodyOf<'/api/v1/extraction/test-xpath', 'post'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/test-xpath', 'post'>> {
    return this.client.request('post', '/api/v1/extraction/test-xpath', this.opts(options, { body }));
  }

  /**
   * Queue a re-extraction of stored results from already-captured HTML.
   *
   * Answers `202` with one replay job per queued result (`replayJobId`); poll it
   * with `jobs.get` (or `waitForJob`), then read the original job's
   * result, which carries the new values at a higher `revision`. Bounded by blob
   * retention: a capture past the org's `document_expiry_days` is reported
   * `skipped_no_blob`, never re-fetched.
   */
  backfill(
    body: BodyOf<'/api/v1/extraction/backfill', 'post'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/backfill', 'post'>> {
    return this.client.request('post', '/api/v1/extraction/backfill', this.opts(options, { body }));
  }

  /**
   * Ensure a schema covering the named attributes exists for a scraped job's
   * domain, then re-extract that job through it.
   *
   * Returns `202` immediately — the work is asynchronous. Poll
   * {@link getSchema} for the schema and {@link getResultByJob} for this job's
   * values (`waitForExtractionResult` in `polling.ts` does the latter).
   *
   * Like {@link backfill}, this reads the job's cached HTML and never re-hits
   * the provider, so it is bounded by blob retention: a job whose body is past
   * the org's `document_expiry_days` answers `410` rather than re-scraping.
   */
  discover(
    body: BodyOf<'/api/v1/extraction/discover', 'post'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/discover', 'post'>> {
    return this.client.request('post', '/api/v1/extraction/discover', this.opts(options, { body }));
  }

  /** Extraction history for one URL item. */
  listByUrlItem(
    urlItemId: string,
    query?: QueryOf<'/api/v1/extraction/urls/{urlItemId}/extractions', 'get'>,
    options?: CallOptions,
  ): Promise<ResultOf<'/api/v1/extraction/urls/{urlItemId}/extractions', 'get'>> {
    return this.client.request(
      'get',
      '/api/v1/extraction/urls/{urlItemId}/extractions',
      this.opts(options, { query: this.q(query), path: { urlItemId } }),
    );
  }
}
