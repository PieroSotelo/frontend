# API Contract (Frontend Perspective)

This document summarizes the HTTP endpoints consumed by the frontend, based on `src/shared/api/clientApi.ts` and the analytics services.

> **Note:** Exact backend schemas and status codes could not be validated live against the backend servers during offline verification.

## Core CRUD Endpoints (`api` client)

| Method | Path | Params / Payload | Expected Response | Service / Hook |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | — | `Product[]` | `getProducts` / `useProducts`, `useSales` |
| `POST` | `/api/products` | `ProductPayload` | `Product` | `createProduct` / `useProducts` |
| `PUT` | `/api/products/:id` | `ProductPayload` | `Product` | `updateProduct` / `useProducts` |
| `DELETE` | `/api/products/:id` | — | `void` | `deleteProduct` / `useProducts` |
| `PATCH` | `/api/products/:id/restore` | — | `void` | `restoreProduct` / `useProducts` |
| `GET` | `/api/persons` | — | `Person[]` | `getPersons` / `useCustomers`, `useSales` |
| `POST` | `/api/persons` | `PersonPayload` | `Person` | `createPerson` / `useCustomers` |
| `PUT` | `/api/persons/:id` | `PersonPayload` | `Person` | `updatePerson` / `useCustomers` |
| `DELETE` | `/api/persons/:id` | — | `void` | `deletePerson` / `useCustomers` |
| `PATCH` | `/api/persons/:id/restore` | — | `void` | `restorePerson` / `useCustomers` |
| `GET` | `/api/suppliers` | — | `Supplier[]` | `getSuppliers` / `useSuppliers` |
| `POST` | `/api/suppliers` | `SupplierPayload` | `Supplier` | `createSupplier` / `useSuppliers` |
| `PUT` | `/api/suppliers/:id` | `SupplierPayload` | `Supplier` | `updateSupplier` / `useSuppliers` |
| `GET` | `/api/warehouses` | — | `Warehouse[]` | `getWarehouses` / `useWarehouses`, `useSales` |
| `POST` | `/api/warehouses` | `WarehousePayload` | `Warehouse` | `createWarehouse` / `useWarehouses` |
| `PUT` | `/api/warehouses/:id` | `WarehousePayload` | `Warehouse` | `updateWarehouse` / `useWarehouses` |
| `GET` | `/api/sale-orders` | — | `SaleOrder[]` | `getSaleOrders` / `useSales` |
| `POST` | `/api/sale-orders` | `SaleOrderPayload` | `SaleOrder` | `createSaleOrder` / `useSales` |
| `GET` | `/api/stocks` | — | `Stock[]` | `getStocks` / `useStock` |
| `GET` | `/api/stock-movements` | — | `StockMovement[]` | `getStockMovements` / `useStockMovements` |
