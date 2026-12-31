# ai-assist-angular-dev
AI assisted UI only to learn UI design , backend auto generated .

- `contract/openapi.yaml`: the API the UI and backend agree on
- `backend/`: Node.js payment search service (generated)
- `postman/`: requests to import into Postman
- `ui/`: bare Angular 22 app (the grid is written by hand)

## Run

Needs Node 22.22.3+ or 24.15+. Use one terminal for each.

    cd backend
    npm install
    npm run dev        # http://localhost:8080

    cd ui
    npm install
    npm start          # http://localhost:4200

`ui/proxy.conf.json` forwards `/api` from the UI's dev server to the backend, so Angular code
calls `/api/payments` with no host name.

## Try the search

    curl "http://localhost:8080/api/payments?paymentId=eq:P0000001"
    curl "http://localhost:8080/api/payments?accountId=eq:A123&valueDate=lt:20261230"
    curl "http://localhost:8080/api/payments?amount=gte:1000&direction=eq:INCOMING&sort=amount,desc&size=5"

Or import `postman/payments.postman_collection.json` into Postman. It has a request for each column
filter, and checks the responses.

| Columns | Operators |
|---|---|
| paymentId, accountId, currency, paymentSource, debitMop, creditMop, status | eq, ne, contains, in |
| amount, valueDate, createdAt | eq, ne, lt, lte, gt, gte |
| direction | eq, ne, in |

The data is 120 made-up payments in `backend/data/payments.json`. There is no database.

## Test

    cd backend && npm test
    cd ui && npm test
