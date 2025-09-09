## 0. Purpose

Compressed, ready-to-use product-domain reference: schema fields, types (Postgres-focused), indexes, relations, DDL, API endpoints, event names, sample payloads, operational pro-tips, things often forgotten. No category/slider/user details.

## 1. Core `products` (canonical)

`products` = product master (abstract item). Key fields (Postgres):
`id UUID PK`, `slug TEXT UNIQUE NOT NULL`, `title TEXT NOT NULL`, `short_description TEXT`, `long_description TEXT`, `highlights JSONB`, `status TEXT DEFAULT 'draft'`, `visibility JSONB`, `is_virtual BOOLEAN DEFAULT FALSE`, `brand TEXT`, `tags TEXT[]`, `seo JSONB`, `search_vector TSVECTOR`, `published_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ DEFAULT now()`, `updated_at TIMESTAMPTZ DEFAULT now()`, `deleted_at TIMESTAMPTZ`, `owner_id UUID`, `external_ids JSONB`, `attributes_schema JSONB`, `metadata JSONB`, `revision INT DEFAULT 1`, `score_metrics JSONB`.

Indexes/constraints: PK on `id`; unique on `slug` (per-locale if needed); GIN on `tags`; GIN on tsvector (title+long\_description); partial index for `status='active'`. Use optimistic locking via `revision` or `updated_at`.

## 2. `product_variants` (SKU level)

Fields: `id UUID PK`, `product_id UUID FK->products(id)`, `sku TEXT NOT NULL`, `barcode TEXT`, `attributes JSONB`, `price NUMERIC(12,2) NOT NULL`, `currency CHAR(3) NOT NULL`, `list_price NUMERIC(12,2)`, `weight NUMERIC(8,3)`, `dimensions JSONB`, `is_active BOOLEAN DEFAULT TRUE`, `is_backorderable BOOLEAN DEFAULT FALSE`, `stock_policy TEXT`, `image_ids UUID[]`, `shipping_class TEXT`, `serializable BOOLEAN DEFAULT FALSE`, `tax_class TEXT`, `created_at/updated_at TIMESTAMPTZ`.

Indexes: unique on `(sku)` scoped per-seller if multi-tenant; GIN on `attributes`.

Note: keep canonical `price` for fast reads; authoritative pricing in `product_prices` if complex.

## 3. Pricing (`product_prices`)

Fields: `id UUID`, `variant_id UUID`, `amount NUMERIC(12,2)`, `currency CHAR(3)`, `type TEXT (base|sale|promo|channel_override)`, `starts_at/ends_at TIMESTAMPTZ`, `source TEXT`, `created_at TIMESTAMPTZ`. Keep current price on variant and precompute channel/currency caches.

## 4. Inventory (`inventory_levels`)

Fields: `id UUID`, `variant_id UUID`, `warehouse_id UUID`, `on_hand INT`, `allocated INT`, `incoming INT`, `safety_stock INT`, `last_reconciled_at TIMESTAMPTZ`. `available = on_hand - allocated` (computed or maintained). Reservation model: atomic DB ops or inventory microservice with optimistic locking; consider Redis for high throughput reservations + reconciliation.

## 5. Media (`product_media`)

Fields: `id UUID`, `product_id UUID`, `variant_id UUID` (one required), `file_key TEXT`, `url TEXT`, `alt_text TEXT`, `position INT`, `meta JSONB {width,height,format,size}`, `focal_point JSONB {x,y}`, `is_primary BOOLEAN`. Store objects in S3/OCI + CDN; store derived sizes at upload; async processing pipeline.

## 6. Reviews / Comments (`product_reviews`)

Fields: `id UUID`, `product_id UUID`, `variant_id UUID`, `author_id UUID`, `rating SMALLINT (1..5)`, `title TEXT`, `body TEXT` (store source + sanitized HTML), `status TEXT (pending|approved|rejected|flagged)`, `helpful_count INT DEFAULT 0`, `reports JSONB`, `parent_id UUID`, `moderation_notes TEXT`, `created_at/updated_at TIMESTAMPTZ`. Moderation: spam filters, profanity, pre-moderation for flagged accounts, `moderation_logs` table.

## 7. Q\&A (`product_questions`)

Fields mirror reviews with `is_answered BOOLEAN`, `answer_count INT`, `accepted_answer_id UUID`.

## 8. Attributes (`attribute_definitions`, `product_attribute_values`)

`attribute_definitions`: `id UUID`, `name TEXT`, `type TEXT (string|number|boolean|select|multi-select)`, `options JSONB`, `searchable BOOLEAN`, `facetable BOOLEAN`.
`product_attribute_values`: `product_id`, `attribute_id`, `value JSONB`. Keep admin-editable definitions; drive UI facets/filters from defs.

## 9. Bundles (`product_bundles`)

Fields: `bundle_id UUID`, `component_product_id UUID`, `component_variant_id UUID`, `quantity INT`, `pricing_mode TEXT (sum|fixed|discount)`.

## 10. Relations (`product_relations`)

Fields: `product_id`, `related_product_id`, `relation_type (upsell|cross|similar)`, `position INT`.

## 11. Digital downloads (`product_downloads`)

Fields: `variant_id`, `file_key`, `max_downloads INT`, `expiration TIMESTAMPTZ`, `license_template TEXT`, `issued_keys JSONB`.

## 12. Compliance/logistics (per product/variant)

Add: `hs_code TEXT`, `country_of_origin TEXT`, `safety_data_sheet_url TEXT`, `hazardous_flag BOOLEAN`, `expiration_date DATE`, `lot_tracking BOOLEAN`, `warranty_period INTERVAL`.

## 13. External listings (`external_listings`)

Fields: `id`, `product_id`, `marketplace TEXT`, `external_id TEXT`, `sync_status TEXT`, `last_sync_at TIMESTAMPTZ`, `errors JSONB`.

## 14. Events & audit

Emit domain events (Kafka/Rabbit): `product.created`, `product.updated`, `variant.created`, `price.changed`, `inventory.reserved`, `inventory.released`, `product.published`, `product.unpublished`. Keep append-only `revision_history` or an event store. Use idempotency tokens in consumers.

## 15. Search & facets

Use OpenSearch/ES. Index product+variants document: `id,slug,title,tags,brand,variants[{sku,attributes,price,available}],facets(attributes),score_metrics`. Provide analyzers per-locale, synonyms, n-grams for autocomplete. Keep search index in sync via events; support incremental reindex endpoints.

## 16. API endpoints (product-only)

`GET /products?filters...&facets...&fields=...&page=...`
`GET /products/:id_or_slug?include=variants,media,reviews`
`POST /products` `PUT /products/:id` `PATCH /products/:id`
`POST /products/bulk` `POST /products/:id/images` `DELETE /products/:id/images/:mid`
`GET /products/:id/reviews` `POST /products/:id/reviews`
`POST /variants/:id/price` `POST /variants/:id/reserve` `POST /variants/:id/release`
Support ETag/If-None-Match, pagination cursors, `fields` selection, and bulk jobs with status endpoints.

## 17. Storage & media flow

Uploads -> object store (S3) -> async worker -> generate sizes + webp -> store derived keys + meta -> CDN. Keep `file_key` canonical in DB and `url` via CDN. Use signed URLs for private files.

## 18. Tech stack (recommended)

Primary DB: PostgreSQL (JSONB, UUID, tsvector). Search: OpenSearch/Elasticsearch. Cache: Redis. Object store: S3 + CDN. Events: Kafka (or RabbitMQ). Optional: separate pricing/inventory microservices if independent scale.

## 19. Operational & scaling pro-tips (compact)

* Read-mostly: maintain denormalized storefront read model (precomputed JSON) updated by events.
* Cache hot fields: primary image, price, availability. Invalidate via product events.
* Inventory reservations: implement TTL-based reservations and reconcile. Use idempotent ops.
* Bulk import: CSV/JSON with preview + partial-failure reporting.
* Backwards-safe migrations: add columns, backfill, flip feature flag.
* Monitoring: product page latency, cache hit ratio, event processing lag, inventory reconciliation failures.
* Tests: unit (pricing logic), integration (events), e2e (reservations & checkout).
* Security: sanitize HTML, validate uploads, rate-limit public writes, audit price/stock changes.

## 20. Security & hygiene

* Sanitize `long_description` and review bodies; store source + sanitized HTML.
* Virus-scan vendor uploads; validate mime/dimensions; limit sizes.
* Audit trails for sensitive changes.
* Enforce tenant-scoped uniqueness (SKU), RBAC for product ops.

## 21. Commonly forgotten (short)

locale & currency, unit-of-measure, rounding rules, promotion precedence, SKU uniqueness scope, fallback images, soft-deletes for historical orders, search synonyms, CDN cache busting, lot/serial support, warranty/docs links, product cloning/templates, ACLs, import column mapping, SEO canonical policies, price history.


## 22. Canonical events (topic : payload keys)

`product.created` `{product_id, snapshot, actor, ts, correlation_id}`
`product.updated` `{product_id, diff, actor, ts, correlation_id}`
`variant.price.changed` `{variant_id, old, new, actor, ts}`
`inventory.reserved` `{variant_id, quantity, reservation_id, expires_at, order_id?, ts}`
`inventory.released` `{variant_id, quantity, reservation_id, reason, ts}`
`product.published` `{product_id, channel, ts}`

## 23. Quick pro tips (bullet)

* Denormalized storefront JSON for reads.
* Event-driven reindex & cache invalidation.
* Price & inventory as separate services at scale.
* Reservation TTL + reconcile.
* Feature flags for heavy features.
* CSV import with mapping + dry-run.
* Keep image transforms async.

