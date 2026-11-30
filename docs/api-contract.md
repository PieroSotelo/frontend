# API Contract (Frontend Perspective)

This document summarizes the HTTP endpoints consumed by the frontend, based on `src/shared/api/clientApi.ts` and the analytics services.

> **Note:** Exact backend schemas and status codes could not be validated live against the backend servers during offline verification.

## Core CRUD Endpoints (`api` client)

| Method | Path | Params / Payload | Expected Response | Service / Hook |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | — | `Product[]` | `getProducts` / `useProducts`, `useSales` |
| `POST` | `/api/products` | `ProductPayload` | `Product` | `createProduct` / `useProducts` |
| `PUT` | `/api/products/:id` | `ProductPayload` | `Product` | `updateProduct` / `useProducts` |
| `PATCH` | `/api/products/:id/delete` | — | `Product` | `deleteProduct` / `useProducts` |
| `PATCH` | `/api/products/:id/restore` | — | `Product` | `restoreProduct` / `useProducts` |
| `GET` | `/api/person` | — | `Person[]` | `getPersons` / `useCustomers`, `useSales` |
| `POST` | `/api/person/save` | `PersonPayload` | `Person` | `createPerson` / `useCustomers` |
| `PUT` | `/api/person/update/:id` | `PersonPayload` | `Person` | `updatePerson` / `useCustomers` |
| `PATCH` | `/api/person/delete/:id` | — | `Person` | `deletePerson` / `useCustomers` |
| `PATCH` | `/api/person/restore/:id` | — | `Person` | `restorePerson` / `useCustomers` |
| `GET` | `/api/suppliers` | — | `Supplier[]` | `getSuppliers` / `useSuppliers` |
| `POST` | `/api/suppliers` | `SupplierPayload` | `Supplier` | `createSupplier` / `useSuppliers` |
| `PUT` | `/api/suppliers/:id` | `SupplierPayload` | `Supplier` | `updateSupplier` / `useSuppliers` |
| `PATCH` | `/api/suppliers/:id/delete` | — | `Supplier` | `deleteSupplier` / `useSuppliers` |
| `PATCH` | `/api/suppliers/:id/restore` | — | `Supplier` | `restoreSupplier` / `useSuppliers` |
| `GET` | `/api/warehouses` | — | `Warehouse[]` | `getWarehouses` / `useWarehouses`, `useSales` |
| `POST` | `/api/warehouses` | `WarehousePayload` | `Warehouse` | `createWarehouse` / `useWarehouses` |
| `PUT` | `/api/warehouses/:id` | `WarehousePayload` | `Warehouse` | `updateWarehouse` / `useWarehouses` |
| `PATCH` | `/api/warehouses/:id/delete` | — | `Warehouse` | `deleteWarehouse` / `useWarehouses` |
| `PATCH` | `/api/warehouses/:id/restore` | — | `Warehouse` | `restoreWarehouse` / `useWarehouses` |
| `GET` | `/api/sale-orders` | — | `SaleOrder[]` | `getSaleOrders` / `useSales` |
| `POST` | `/api/sale-orders` | `SaleOrderPayload` | `SaleOrder` | `createSaleOrder` / `useSales` |
| `GET` | `/api/stocks` | — | `Stock[]` | `getStocks` / `useStock` |
| `POST` | `/api/stocks` | `StockPayload` | `Stock` | `createStock` / `useStock` |
| `PUT` | `/api/stocks/:id` | `StockPayload` | `Stock` | `updateStock` / `useStock` |
| `GET` | `/api/v1/stock-movements` | — | `StockMovement[]` | `getStockMovements` / `useStockMovements` |
| `POST` | `/api/v1/stock-movements` | `StockMovementPayload` | `StockMovement` | `createStockMovement` / `useStockMovements` |
