# API Contract

This document summarizes the HTTP endpoints consumed by the frontend (`src/shared/api/clientApi.ts`, `src/app/dashboardAnalyticsService.ts`, and feature analytics services) and their alignment with the Spring WebFlux backend and FastAPI analytics service.

## Core CRUD Endpoints (`api` client)

| Method | Path | Params / Payload | Status | Expected Response | Service / Hook |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | — | `200` | `Product[]` | `getProducts` / `useProducts`, `useSales`, `useStock`, `useStockMovements` |
| `POST` | `/api/products` | `ProductPayload` | `201` | `Product` | `createProduct` / `useProducts` |
| `PUT` | `/api/products/:id` | `ProductPayload` | `200` | `Product` | `updateProduct` / `useProducts` |
| `PATCH` | `/api/products/:id/delete` | — | `200` | `Product` | `deleteProduct` / `useProducts` |
| `PATCH` | `/api/products/:id/restore` | — | `200` | `Product` | `restoreProduct` / `useProducts` |
| `GET` | `/api/categories` | — | `200` | `Category[]` | `getCategories` / `useProductOptions` |
| `GET` | `/api/people` | — | `200` | `Person[]` | `getPersons` / `useCustomers`, `useSales`, `useStockMovements` |
| `GET` | `/api/people/export/excel` | — (`responseType: blob`) | `200` | `Blob` | `exportPersonsExcel` / `CustomersPage` |
| `POST` | `/api/people/save` | `PersonPayload` | `201` | `Person` | `createPerson` / `useCustomers` |
| `PUT` | `/api/people/update/:id` | `PersonPayload` | `200` | `Person` | `updatePerson` / `useCustomers` |
| `PATCH` | `/api/people/delete/:id` | — | `200` | `Person` | `deletePerson` / `useCustomers` |
| `PATCH` | `/api/people/restore/:id` | — | `200` | `Person` | `restorePerson` / `useCustomers` |
| `GET` | `/api/suppliers` | — | `200` | `Supplier[]` | `getSuppliers` / `useSuppliers`, `useProductOptions` |
| `POST` | `/api/suppliers` | `SupplierPayload` | `201` | `Supplier` | `createSupplier` / `useSuppliers` |
| `PUT` | `/api/suppliers/:id` | `SupplierPayload` | `200` | `Supplier` | `updateSupplier` / `useSuppliers` |
| `PATCH` | `/api/suppliers/:id/delete` | — | `200` | `Supplier` | `deleteSupplier` / `useSuppliers` |
| `PATCH` | `/api/suppliers/:id/restore` | — | `200` | `Supplier` | `restoreSupplier` / `useSuppliers` |
| `GET` | `/api/warehouses` | — | `200` | `Warehouse[]` | `getWarehouses` / `useWarehouses`, `useSales`, `useStock`, `useStockMovements` |
| `POST` | `/api/warehouses` | `WarehousePayload` | `201` | `Warehouse` | `createWarehouse` / `useWarehouses` |
| `PUT` | `/api/warehouses/:id` | `WarehousePayload` | `200` | `Warehouse` | `updateWarehouse` / `useWarehouses` |
| `PATCH` | `/api/warehouses/:id/delete` | — | `200` | `Warehouse` | `deleteWarehouse` / `useWarehouses` |
| `PATCH` | `/api/warehouses/:id/restore` | — | `200` | `Warehouse` | `restoreWarehouse` / `useWarehouses` |
| `GET` | `/api/sale-orders` | — | `200` | `SaleOrder[]` | `getSaleOrders` / `useSales` |
| `POST` | `/api/sale-orders` | `SaleOrderPayload` | `201` | `SaleOrder` | `createSaleOrder` / `useSales` |
| `GET` | `/api/stocks` | — | `200` | `Stock[]` | `getStocks` / `useStock` |
| `POST` | `/api/stocks` | `StockPayload` | `201` | `Stock` | `createStock` / `useStock` |
| `PUT` | `/api/stocks/:id` | `StockPayload` | `200` | `Stock` | `updateStock` / `useStock` |
| `GET` | `/api/v1/stock-movements` | — | `200` | `StockMovement[]` | `getStockMovements` / `useStockMovements` |
| `POST` | `/api/v1/stock-movements` | `StockMovementPayload` | `201` | `StockMovement` | `createStockMovement` / `useStockMovements` |

## Analytics Endpoints (`analyticsApi` client, base `/analytics`)

| Method | Path | Query Params | Status | Expected Response | Service |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/products/analytics/category-summary` | — | `200` | `ProductCategorySummary[]` | `getProductAnalytics` |
| `GET` | `/products/analytics/supplier-summary` | — | `200` | `ProductSupplierSummary[]` | `getProductAnalytics` |
| `GET` | `/products/analytics/price-range-summary` | — | `200` | `ProductPriceRangeSummary[]` | `getProductAnalytics` |
| `GET` | `/products/analytics/inventory-summary` | — | `200` | `ProductInventorySummary[]` | `getProductAnalytics` |
| `GET` | `/products/analytics/expiration-summary` | — | `200` | `ProductExpirationSummary[]` | `getProductAnalytics` |
| `GET` | `/products/analytics/expiring-soon` | `days_ahead` (`1..3650`, default `30`) | `200` | `ExpiringProduct[]` | `getExpiringProducts` |
| `GET` | `/products/analytics/sales-summary` | `status`, `date_from`, `date_to` | `200` | `ProductSalesSummary[]` | `getProductSalesSummary` |
| `GET` | `/persons/analytics/role-summary` | — | `200` | `PersonRoleSummary[]` | `getPersonAnalytics` |
| `GET` | `/persons/analytics/location-summary` | — | `200` | `PersonLocationSummary[]` | `getPersonAnalytics` |
| `GET` | `/persons/analytics/role-location-summary` | `role`, `region` | `200` | `PersonRoleLocationSummary[]` | `getPersonAnalytics`, `getRoleLocationAnalytics` |
| `GET` | `/persons/analytics/contact-summary` | — | `200` | `PersonContactSummary[]` | `getPersonAnalytics` |
| `GET` | `/persons/analytics/document-summary` | — | `200` | `PersonDocumentSummary[]` | `getPersonAnalytics` |
| `GET` | `/persons/analytics/registration-trend` | `months` (`1..60`, default `12`) | `200` | `PersonRegistrationTrend` | `getPersonRegistrationTrend` |
| `GET` | `/suppliers/analytics/region-summary` | — | `200` | `SupplierRegionSummary[]` | `getSupplierAnalytics` |
| `GET` | `/suppliers/analytics/province-summary` | — | `200` | `SupplierProvinceSummary[]` | `getSupplierAnalytics` |
| `GET` | `/suppliers/analytics/contacts-summary` | — | `200` | `SupplierContactsSummary[]` | `getSupplierAnalytics` |
| `GET` | `/suppliers/analytics/contact-coverage-summary` | — | `200` | `SupplierContactCoverageSummary[]` | `getSupplierAnalytics` |
| `GET` | `/suppliers/analytics/completeness-summary` | — | `200` | `SupplierCompletenessSummary[]` | `getSupplierAnalytics` |
| `GET` | `/sales/analytics/monthly-summary` | `months` (`1..60`, default `12`) | `200` | `MonthlySalesSummary[]` | `getSalesAnalytics` |
| `GET` | `/sales/analytics/payment-method-summary` | `months` (`1..60`, default `12`) | `200` | `PaymentMethodSummary[]` | `getSalesAnalytics` |
| `GET` | `/stocks/analytics/warehouse-summary` | — | `200` | `StockWarehouseSummary[]` | `getStockAnalytics` |
| `GET` | `/stock-movements/analytics/type-summary` | — | `200` | `MovementTypeSummary[]` | `getMovementAnalytics` |

## Error & Response Validation

- Validation errors (`400` / `422`), missing records (`404`), uniqueness conflicts (`409`), and SQL Server availability errors (`503`) are normalized via `getApiErrorMessage`.
- All response payloads are validated at runtime in `src/shared/api/responseParsers.ts` and the analytics services before entering application state.
