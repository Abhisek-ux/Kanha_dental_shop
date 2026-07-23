# Tests

## Running

```bash
npm test              # run everything
npm run test:unit     # fast, no external dependencies — pure business logic
npm run test:integration  # full HTTP request/response cycle against a real in-memory MongoDB
```

## Structure

- **`tests/unit/`** — pure business logic, no database or network involved. These run instantly
  and cover the exact functions that had real bugs found during development this session:
  `Product.calculateBulkPrice` (tiered pricing), `Coupon.isValidFor`/`calculateDiscount`,
  the CSV export utility, and JWT token generation/verification.

- **`tests/integration/`** — full request/response tests using `supertest` against the real
  Express app (imported from `src/server.js` without starting an actual server or socket
  connection — see the `isMainModule` guard at the bottom of `server.js`), backed by an
  in-memory MongoDB via `mongodb-memory-server`. These exercise real API contracts, including
  a regression test for the bulk-pricing bug found earlier this session (where the backend
  silently ignored bulk pricing tiers when actually creating an order).

## Known limitation: integration tests need internet access the first time

`mongodb-memory-server` downloads a real `mongod` binary from `fastdl.mongodb.org` the first
time it runs on a machine (cached afterward). In the sandboxed environment these tests were
*written* in, that domain isn't reachable, so the integration suite could be written and
syntax-checked but not actually executed there — this is the same restriction that applied to
`npm run seed` needing a real MongoDB connection earlier in the project's development.

**On your own machine, with normal internet access, `npm run test:integration` should just
work.** If it doesn't (e.g. a corporate proxy blocking the download), you can point
`mongodb-memory-server` at a version you already have cached, or run the integration tests
against a real local MongoDB instance instead by adapting `tests/helpers/testDb.js` to connect
to `mongodb://localhost:27017/kanha_test` rather than spinning up an in-memory instance.

The unit test suite has no such dependency and was fully run and verified (29/29 passing).
