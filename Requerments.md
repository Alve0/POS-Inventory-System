# Centralized Shopping Mall Management, POS & Inventory System

**Document Version:** 1.0  
**Project Type:** Physical Shopping Mall Management System  
**Architecture:** Modular Monolith  
**Development Approach:** Backend First  
**Initial Technology Stack:** Node.js, TypeScript, Express.js, PostgreSQL, Prisma, Docker  
**API Version:** `/api/v1`

---

## 1. Project Overview

### 1.1 Purpose

Develop a centralized backend system for managing the operations of a physical shopping mall containing multiple independent sellers.

The platform will provide centralized product management, inventory management, cashier operations, point-of-sale transactions, seller management, financial tracking, and administrative reporting.

Unlike a traditional e-commerce marketplace, customers do not need to purchase products through an online shopping cart.

Instead, customers visit the physical shopping mall and purchase products through centralized cashier counters.

A single transaction may contain products belonging to multiple sellers.

### 1.2 Business Objectives

1. Allow multiple sellers to operate within one shopping mall.
2. Maintain a centralized product catalog.
3. Allow sellers to manage their own product information and pricing.
4. Centralize physical inventory management.
5. Allow authorized inventory employees to receive and manage stock.
6. Support centralized cashier operations.
7. Allow one cashier transaction to include products from multiple sellers.
8. Generate one receipt for each completed transaction.
9. Maintain seller-specific sales records.
10. Track payments, refunds, expenses and seller balances.
11. Give administrators complete operational visibility.
12. Maintain an auditable history of important operations.

### 1.3 System Scope

The initial release will include:

- Authentication and authorization.
- User and employee management.
- Seller management.
- Product management.
- Central inventory management.
- Stock receiving and adjustments.
- Cashier and POS management.
- Sales and receipts.
- Payment recording.
- Refund management.
- Seller financial summaries.
- Reports and dashboards.
- Audit logs.

Online shopping, delivery management, customer accounts and external payment gateway integrations are not required for the initial release.

---

## 2. User Roles and Permissions

The system uses role-based access control (RBAC) with additional resource-level permissions.

### 2.1 Mall Owner / Super Admin

The highest authority in the system.

Permissions:

- Access all system information.
- Create and manage administrators.
- Register, approve, suspend and deactivate sellers.
- Manage all products.
- Manage inventory and warehouses.
- Manage cashier accounts and assignments.
- View all sales and transactions.
- Approve sensitive refunds.
- Manage financial records.
- View seller balances and financial reports.
- Access audit logs.
- Configure mall-wide settings.

### 2.2 Mall Administrator

Manages daily mall operations.

Permissions:

- Manage seller accounts.
- Approve product listings.
- Manage employees.
- Manage cashier assignments.
- Manage inventory operations.
- Monitor POS transactions.
- View sales reports.
- Handle operational refunds with appropriate permissions.

Some financial and security-sensitive operations may remain restricted to the owner.

### 2.3 Seller

Each seller represents an independent business operating inside the mall.

Permissions:

- View and update their business profile.
- Create and manage their own products.
- Update product prices.
- Submit stock-related requests.
- View their own stock information.
- View sales of their own products.
- View their seller-specific financial summaries.
- Request or manage cashier assignments within their authorized scope.
- View relevant transaction history.

Restrictions:

- Cannot modify another seller's products.
- Cannot directly modify physical stock.
- Cannot access other sellers' financial information.
- Cannot approve their own stock adjustments.
- Cannot modify completed sales records.

### 2.4 Cashier

Cashiers are mall employees who operate centralized POS counters.

Permissions:

- Log in to an assigned cashier account.
- Open and close cashier shifts.
- Search available products.
- Scan product barcodes.
- Add products to a transaction.
- Change quantities within available stock.
- Apply authorized discounts.
- Calculate totals.
- Accept payments.
- Complete transactions.
- Print or reprint receipts according to permission.
- View their own shift and transaction history.

Restrictions:

- Cannot modify product prices without permission.
- Cannot directly modify inventory.
- Cannot delete completed sales.
- Cannot approve unauthorized refunds.
- Cannot access unrestricted financial reports.

A cashier may sell products from any active seller because checkout is centralized.

### 2.5 Inventory Manager

Responsible for the physical stock maintained by the mall.

Permissions:

- View inventory across authorized warehouses.
- Receive stock.
- Confirm stock deliveries.
- Adjust stock with an authorized reason.
- Transfer stock between storage locations.
- Process stock reservations and releases.
- View inventory movements.
- Handle returned products after inspection.

Restrictions:

- Cannot modify seller product ownership.
- Cannot alter completed financial transactions.
- Cannot change stock without creating a movement record.

### 2.6 Shared Cashier Management

Cashier management has two levels:

**Mall administration:**

- Create and deactivate cashier accounts.
- Assign cashiers to POS counters.
- Manage shifts and permissions.
- View all cashier activities.

**Seller management:**

- Request cashier assignments.
- Manage seller-specific cashier access where authorized.
- View the performance and sales associated with their products.

The mall administrator retains final authority over employee accounts, counter assignments and global permissions.

A seller must never be able to grant a cashier access to another seller's restricted information.

---

## 3. Architecture Decisions

### ADR-001: Modular Monolith

Use one Express.js application organized into independent business modules.

Do not start with microservices.

Reason:

- Easier development and debugging.
- Simpler database transactions.
- Less deployment complexity.
- Suitable for the initial scale.
- Allows future extraction of modules if needed.

### ADR-002: PostgreSQL as the Source of Truth

PostgreSQL stores all important business information.

This includes:

- Users.
- Sellers.
- Products.
- Inventory.
- Sales.
- Payments.
- Refunds.
- Financial records.
- Audit logs.

Redis may be introduced later for caching and background job coordination.

### ADR-003: Centralized Inventory

All physical inventory balances are managed centrally.

Sellers may submit stock requests, but only authorized inventory employees or administrators can confirm physical stock changes.

Every change must generate an immutable inventory movement.

### ADR-004: Centralized POS

One sale may contain multiple products from different sellers.

The system maintains:

- One main sale.
- Multiple sale items.
- Seller-specific sale summaries.
- One or more payment records.
- One customer receipt.

### ADR-005: Transactional Sales

Completing a sale must be atomic.

The system must not:

- Deduct stock without recording a sale.
- Record a completed sale without deducting stock.
- Record payment success without recording the financial event.

Use PostgreSQL transactions.

### ADR-006: Financial Precision

Never use JavaScript floating-point numbers for financial calculations.

Use integer minor units or PostgreSQL NUMERIC with an explicitly defined currency scale.

For BDT, monetary calculations should use poisha as the minor unit.

### ADR-007: Append-Only History

Completed sales, inventory movements, financial ledger entries and audit records must not be edited or deleted through ordinary API operations.

Corrections must use reversal or compensating records.

### ADR-008: Object Storage

Product images and documents must be stored in object storage.

Recommended:

- MinIO for local development.
- S3-compatible storage for production.

PostgreSQL stores metadata and object keys, not image binaries.

---

## 4. Functional Requirements

Priority definitions:

- P0: Required for initial release.
- P1: Important enhancement.
- P2: Future enhancement.

### 4.1 Authentication and Access Management

- IAM-001 (P0): Users can log in using email and password.
- IAM-002 (P0): Passwords must be securely hashed.
- IAM-003 (P0): Support access tokens and refresh sessions.
- IAM-004 (P0): Support ADMIN, SELLER, CASHIER and INVENTORY_MANAGER roles.
- IAM-005 (P0): Support explicit permissions in addition to roles.
- IAM-006 (P0): Users can have multiple authorized role assignments.
- IAM-007 (P0): Users can only access resources permitted by their assignments.
- IAM-008 (P0): Suspended users cannot authenticate or perform protected operations.
- IAM-009 (P0): Sensitive actions must be audited.
- IAM-010 (P1): Password reset and email verification.
- IAM-011 (P1): Session revocation and account security history.

### 4.2 Seller Management

- SEL-001 (P0): Admin can register sellers.
- SEL-002 (P0): Admin can approve, suspend and deactivate sellers.
- SEL-003 (P0): Each seller has a unique business profile.
- SEL-004 (P0): Each seller has an associated owner account.
- SEL-005 (P0): Sellers can manage their own business information.
- SEL-006 (P0): Sellers can access only their own products and sales.
- SEL-007 (P0): Sellers can view their stock information.
- SEL-008 (P1): Admin can configure seller commissions.
- SEL-009 (P1): Sellers can view financial statements and settlement history.

### 4.3 Product Management

- CAT-001 (P0): Sellers can create products.
- CAT-002 (P0): Every product belongs to exactly one seller.
- CAT-003 (P0): Products contain name, description, SKU, barcode, price and status.
- CAT-004 (P0): SKU must be unique within a seller.
- CAT-005 (P0): Barcode uniqueness must be enforced according to mall-wide barcode policy.
- CAT-006 (P0): Products support ACTIVE, INACTIVE and ARCHIVED statuses.
- CAT-007 (P0): Only authorized users can approve or publish products.
- CAT-008 (P0): Sellers can update only their own products.
- CAT-009 (P0): Product price changes must be audited.
- CAT-010 (P0): Products can have multiple images.
- CAT-011 (P1): Product categories and subcategories.
- CAT-012 (P1): Product variants such as size and color.
- CAT-013 (P1): Product-specific discount rules.

### 4.4 Central Inventory Management

- INV-001 (P0): The system must maintain centralized inventory.
- INV-002 (P0): Inventory must be tracked by product and storage location.
- INV-003 (P0): Each inventory balance stores physical on-hand and reserved quantities.
- INV-004 (P0): Available stock is calculated as on-hand minus reserved.
- INV-005 (P0): Sellers cannot directly update physical stock.
- INV-006 (P0): Sellers can submit stock receipt requests.
- INV-007 (P0): Inventory managers can confirm stock receipts.
- INV-008 (P0): Authorized staff can perform stock adjustments with reasons.
- INV-009 (P0): Every stock change creates an immutable stock movement.
- INV-010 (P0): Stock cannot become negative.
- INV-011 (P0): Stock movements record actor, quantity, location, reason and timestamp.
- INV-012 (P0): Stock can be reserved during an active POS transaction.
- INV-013 (P0): Completed sales consume reserved stock and reduce on-hand stock.
- INV-014 (P0): Cancelled transactions release reservations.
- INV-015 (P1): Low-stock notifications.
- INV-016 (P1): Stock transfers between locations.
- INV-017 (P1): Inventory counting and reconciliation.

### 4.5 POS and Cashier Management

- POS-001 (P0): Admin can create cashier accounts.
- POS-002 (P0): Admin can assign cashiers to counters.
- POS-003 (P0): Sellers can request authorized cashier assignments.
- POS-004 (P0): A cashier must have an active assignment before opening a shift.
- POS-005 (P0): Cashiers can open and close shifts.
- POS-006 (P0): Each shift records opening cash.
- POS-007 (P0): Cashiers can search products by name, SKU or barcode.
- POS-008 (P0): Cashiers can add multiple products to a sale.
- POS-009 (P0): Products may belong to different sellers in the same sale.
- POS-010 (P0): The system must calculate item totals and the overall sale total.
- POS-011 (P0): The backend must validate current product prices.
- POS-012 (P0): Stock must be verified before completing a sale.
- POS-013 (P0): Authorized discounts may be applied.
- POS-014 (P0): Cashiers can accept supported payment methods.
- POS-015 (P0): A completed sale generates a unique receipt number.
- POS-016 (P0): One receipt represents the overall customer purchase.
- POS-017 (P0): The sale must retain seller-specific item breakdowns.
- POS-018 (P0): Cashiers can view their own transaction history.
- POS-019 (P0): Completed transactions cannot be edited or deleted.
- POS-020 (P1): Support split payments, such as partial cash and mobile payment.
- POS-021 (P1): Support receipt reprinting with audit history.
- POS-022 (P1): Support cashier shift reconciliation and cash variance reports.

### 4.6 Sales Management

- SALE-001 (P0): Each completed POS transaction creates one sale.
- SALE-002 (P0): Each sale can contain multiple sale items.
- SALE-003 (P0): Every sale item references its seller and product.
- SALE-004 (P0): Store product name, SKU and unit price snapshots.
- SALE-005 (P0): Record the cashier, counter and shift.
- SALE-006 (P0): Record sale subtotal, discount, tax and final amount.
- SALE-007 (P0): Record transaction date and receipt number.
- SALE-008 (P0): Seller reports must include only their own sale items.
- SALE-009 (P0): Admin can inspect complete transactions.
- SALE-010 (P0): Sales must support cancellation before final completion.
- SALE-011 (P1): Sales can be filtered by date, seller, cashier and payment method.

### 4.7 Payment Management

- PAY-001 (P0): Support payment recording.
- PAY-002 (P0): Initial payment methods may include CASH, CARD and MOBILE_PAYMENT.
- PAY-003 (P0): Payment records reference their sale.
- PAY-004 (P0): Payment amount and currency must match the sale's outstanding balance.
- PAY-005 (P0): A sale cannot be completed without sufficient confirmed payment.
- PAY-006 (P0): Record payment method, amount, reference and cashier.
- PAY-007 (P0): Support payment failure and cancellation.
- PAY-008 (P0): Duplicate payment submissions must not create duplicate financial effects.
- PAY-009 (P1): Integrate actual payment providers.
- PAY-010 (P1): Support payment reconciliation.

### 4.8 Refund Management

- REF-001 (P0): Authorized administrators can initiate refunds.
- REF-002 (P0): Refunds must reference the original sale and payment.
- REF-003 (P0): Refund amount cannot exceed the refundable amount.
- REF-004 (P0): Refunds require a reason.
- REF-005 (P0): Record the responsible employee and approval.
- REF-006 (P0): Refunds create compensating financial entries.
- REF-007 (P0): Returning physical products does not automatically increase sellable stock.
- REF-008 (P0): Inventory staff must inspect returned products before restocking.
- REF-009 (P1): Support partial refunds and item-level returns.

### 4.9 Seller Financial Management

- FIN-001 (P0): Calculate gross sales for each seller.
- FIN-002 (P0): Calculate discounts and refunds attributable to each seller.
- FIN-003 (P0): Maintain seller-specific financial records.
- FIN-004 (P0): Admin can view all seller balances.
- FIN-005 (P0): Sellers can view only their own financial summaries.
- FIN-006 (P1): Calculate mall commissions.
- FIN-007 (P1): Record seller payouts and settlements.
- FIN-008 (P1): Generate seller statements.

### 4.10 Reporting and Dashboard

Dashboard and report requirements:

- RPT-001 (P0): Admin dashboard shows total and active sellers, total products and inventory, sales, daily and monthly revenue, refunds, sales by seller and cashier, payment-method breakdown, low-stock products, and cashier shift summaries.
- RPT-002 (P0): Seller dashboard shows the seller's own product count, inventory, sold products, gross sales, refunds, pending balance, and recent transactions.
- RPT-003 (P0): Cashier dashboard shows the current shift, opening cash, completed sales, cash and digital payments recorded, and expected closing cash.
- RPT-004 (P0): Inventory dashboard shows products in stock, low-stock products, recent receipts and adjustments, and stock movement history.

---

## 5. Core Database Architecture

The following entities represent the proposed initial logical model.

### 5.1 Identity and Employees

**users**

- id
- name
- email
- password_hash
- phone
- status
- created_at
- updated_at

**roles**

- id
- name
- description

**permissions**

- id
- key
- description

**user_roles**

- id
- user_id
- role_id

**role_permissions**

- role_id
- permission_id

**sellers**

- id
- owner_user_id
- business_name
- business_code
- contact_information
- status
- created_at

**employee_assignments**

- id
- user_id
- seller_id (nullable)
- assignment_type
- status
- assigned_by
- created_at

This allows mall-wide employees and seller-scoped assignments.

### 5.2 Product Catalog

**categories**

- id
- name
- parent_id

**products**

- id
- seller_id
- category_id
- sku
- barcode
- name
- description
- price_minor
- currency
- status
- created_at
- updated_at

**product_media**

- id
- product_id
- media_asset_id
- sort_order

**media_assets**

- id
- object_key
- mime_type
- size_bytes
- uploaded_by
- created_at

### 5.3 Central Inventory

**warehouses**

- id
- name
- code
- address
- status

**inventory_balances**

- id
- product_id
- warehouse_id
- on_hand_quantity
- reserved_quantity
- updated_at

**stock_requests**

- id
- seller_id
- product_id
- warehouse_id
- requested_quantity
- request_type
- status
- reason
- created_at
- reviewed_by

**stock_movements**

- id
- product_id
- warehouse_id
- actor_user_id
- movement_type
- quantity_delta
- reference_type
- reference_id
- reason
- created_at

**stock_reservations**

- id
- product_id
- warehouse_id
- sale_item_id
- quantity
- status
- expires_at
- created_at

### 5.4 Cashier and POS

**pos_counters**

- id
- counter_code
- name
- location
- status

**cashier_assignments**

- id
- cashier_user_id
- counter_id
- seller_id (nullable)
- assigned_by
- status
- created_at

**cashier_shifts**

- id
- cashier_user_id
- counter_id
- opening_cash_minor
- closing_cash_minor
- expected_cash_minor
- cash_variance_minor
- opened_at
- closed_at
- status

### 5.5 Sales

**sales**

- id
- receipt_number
- cashier_user_id
- counter_id
- shift_id
- customer_reference (nullable)
- subtotal_minor
- discount_minor
- tax_minor
- total_minor
- currency
- status
- completed_at
- created_at

**sale_items**

- id
- sale_id
- product_id
- seller_id
- product_name_snapshot
- sku_snapshot
- unit_price_minor
- quantity
- discount_minor
- tax_minor
- line_total_minor

### 5.6 Payments and Refunds

**payments**

- id
- sale_id
- payment_method
- amount_minor
- currency
- reference_number
- status
- received_by
- created_at

**refunds**

- id
- sale_id
- payment_id
- amount_minor
- reason
- status
- requested_by
- approved_by
- created_at

### 5.7 Financial Records

**seller_ledger_entries**

- id
- seller_id
- sale_id
- refund_id
- entry_type
- amount_minor
- currency
- reference
- created_at

**seller_settlements**

- id
- seller_id
- amount_minor
- status
- approved_by
- paid_at
- created_at

**mall_expenses**

- id
- category
- amount_minor
- description
- recorded_by
- created_at

### 5.8 System History

**audit_logs**

- id
- actor_user_id
- action
- resource_type
- resource_id
- request_id
- metadata
- created_at

**sale_status_history**

- id
- sale_id
- old_status
- new_status
- actor_user_id
- reason
- created_at

**idempotency_keys**

- id
- user_id
- operation
- key
- request_hash
- response_reference
- created_at

---

## 6. Main Business Workflows

### 6.1 Seller Registers Products

1. Seller logs in.
2. Seller creates a product.
3. Backend verifies seller status.
4. Backend validates SKU, barcode and price.
5. Product is saved.
6. Admin approval is performed if moderation is enabled.
7. Product becomes available to the POS system.
8. Audit record is created.

### 6.2 Inventory Receives Stock

1. Seller or authorized staff submits a stock request.
2. Inventory manager receives the request.
3. Inventory manager physically verifies the delivered goods.
4. Manager confirms the quantity.
5. Backend opens a database transaction.
6. Inventory balance is increased.
7. Stock movement is created.
8. Stock request becomes RECEIVED.
9. Transaction commits.
10. Audit record is created.

### 6.3 Cashier Opens a Shift

1. Cashier logs in.
2. Backend checks employee status.
3. Backend verifies counter assignment.
4. Backend verifies there is no other active shift for that cashier/counter.
5. Cashier enters opening cash.
6. System creates an active shift.
7. All transactions during the shift are associated with it.

### 6.4 Customer Makes a Purchase

Example:

A customer buys:

| Seller   | Product | Quantity |  Price |
| -------- | ------- | -------: | -----: |
| Seller A | T-shirt |        2 |   ৳500 |
| Seller B | Shoes   |        1 | ৳2,000 |
| Seller C | Watch   |        1 | ৳1,500 |

Total: ৳4,500 before applicable discounts and taxes.

Workflow:

1. Cashier scans the first product.
2. Backend identifies the product and its seller.
3. Cashier scans the remaining products.
4. Backend calculates item totals and seller-specific subtotals.
5. Backend verifies stock availability.
6. Customer confirms the purchase.
7. Backend creates a pending sale.
8. Stock is reserved.
9. Cashier receives payment.
10. Backend verifies the payment amount.
11. Backend executes a database transaction.
12. Sale becomes COMPLETED.
13. Reserved quantities are consumed.
14. Physical on-hand stock is decreased.
15. Stock movement records are created.
16. Seller-specific financial records are created.
17. Receipt number is generated.
18. Receipt is returned to the POS.
19. Transaction commits.

The customer receives one receipt, not three separate receipts.

The mall administrator can see the entire sale, while each seller can see only their own products and financial breakdown.

### 6.5 Transaction Cancellation

1. Cashier requests cancellation before completion.
2. Backend validates the sale status.
3. Backend releases active reservations.
4. Sale becomes CANCELLED.
5. Sale history is recorded.
6. No physical stock deduction occurs.

A completed sale cannot be cancelled by simply changing its status. It must follow the refund or reversal workflow.

### 6.6 Refund and Return

1. Authorized staff locate the original sale.
2. Staff request a refund.
3. Backend checks the original payment and refundable balance.
4. Authorized administrator approves it.
5. Refund record is created.
6. Compensating financial entry is created.
7. Returned products enter inspection.
8. Inventory staff determine whether products can be restocked.
9. Accepted products are returned to sellable stock through a stock receipt movement.

---

## 7. API Architecture

Base URL: `/api/v1`

### 7.1 Authentication

| Method | Endpoint      | Purpose              |
| ------ | ------------- | -------------------- |
| POST   | /auth/login   | Login                |
| POST   | /auth/refresh | Refresh access token |
| POST   | /auth/logout  | Logout               |
| GET    | /auth/me      | Current user         |

### 7.2 Sellers

| Method | Endpoint                  | Purpose              |
| ------ | ------------------------- | -------------------- |
| POST   | /admin/sellers            | Register seller      |
| GET    | /admin/sellers            | List sellers         |
| GET    | /admin/sellers/:id        | Seller details       |
| PATCH  | /admin/sellers/:id/status | Change seller status |
| GET    | /seller/profile           | Own profile          |
| PATCH  | /seller/profile           | Update profile       |
| GET    | /seller/dashboard         | Seller dashboard     |

### 7.3 Products

| Method | Endpoint                   | Purpose               |
| ------ | -------------------------- | --------------------- |
| POST   | /seller/products           | Create product        |
| GET    | /seller/products           | Own products          |
| PATCH  | /seller/products/:id       | Update product        |
| GET    | /products                  | POS product catalog   |
| GET    | /products/:id              | Product details       |
| PATCH  | /admin/products/:id/status | Approve or deactivate |

### 7.4 Inventory

| Method | Endpoint                              | Purpose              |
| ------ | ------------------------------------- | -------------------- |
| GET    | /inventory                            | Inventory overview   |
| GET    | /inventory/:productId                 | Product stock        |
| GET    | /inventory/movements                  | Stock history        |
| POST   | /seller/stock-requests                | Submit stock request |
| GET    | /inventory/stock-requests             | List requests        |
| POST   | /inventory/stock-requests/:id/receive | Receive stock        |
| POST   | /inventory/:id/adjustments            | Adjust inventory     |
| POST   | /inventory/transfers                  | Transfer stock       |

### 7.5 Cashier and Shifts

| Method | Endpoint                        | Purpose         |
| ------ | ------------------------------- | --------------- |
| POST   | /admin/cashiers                 | Create cashier  |
| GET    | /admin/cashiers                 | List cashiers   |
| PATCH  | /admin/cashiers/:id             | Update cashier  |
| POST   | /admin/cashiers/:id/assignments | Assign cashier  |
| GET    | /cashier/assignments            | Own assignments |
| POST   | /cashier/shifts/open            | Open shift      |
| POST   | /cashier/shifts/:id/close       | Close shift     |
| GET    | /cashier/shifts/current         | Current shift   |

### 7.6 POS and Sales

| Method | Endpoint                     | Purpose                  |
| ------ | ---------------------------- | ------------------------ |
| GET    | /pos/products/search         | Search products          |
| POST   | /pos/sales                   | Create pending sale      |
| GET    | /pos/sales/:id               | Sale details             |
| POST   | /pos/sales/:id/items         | Add sale item            |
| PATCH  | /pos/sales/:id/items/:itemId | Update quantity          |
| DELETE | /pos/sales/:id/items/:itemId | Remove item              |
| POST   | /pos/sales/:id/complete      | Complete sale            |
| POST   | /pos/sales/:id/cancel        | Cancel pending sale      |
| GET    | /sales                       | Authorized sales history |
| GET    | /sales/:id/receipt           | Receipt information      |

### 7.7 Payments and Refunds

| Method | Endpoint                   | Purpose         |
| ------ | -------------------------- | --------------- |
| POST   | /sales/:id/payments        | Record payment  |
| GET    | /sales/:id/payments        | Payment history |
| POST   | /admin/sales/:id/refunds   | Request refund  |
| POST   | /admin/refunds/:id/approve | Approve refund  |
| GET    | /admin/refunds             | List refunds    |

### 7.8 Reports and Finance

| Method | Endpoint                 | Purpose                    |
| ------ | ------------------------ | -------------------------- |
| GET    | /admin/dashboard         | Mall dashboard             |
| GET    | /admin/reports/sales     | Overall sales              |
| GET    | /admin/reports/sellers   | Seller performance         |
| GET    | /admin/reports/cashiers  | Cashier performance        |
| GET    | /admin/reports/inventory | Inventory report           |
| GET    | /seller/finance/summary  | Own financial summary      |
| GET    | /seller/finance/ledger   | Own financial history      |
| GET    | /admin/finance/ledger    | Platform financial records |

All protected endpoints must enforce authentication, authorization and resource ownership.

---

## 8. Order and Transaction State Management

The POS transaction must have a controlled state machine.

### Sale Status

- DRAFT
- PENDING_PAYMENT
- COMPLETED
- CANCELLED
- PARTIALLY_REFUNDED
- REFUNDED

### Payment Status

- PENDING
- SUCCEEDED
- FAILED
- REFUNDED
- PARTIALLY_REFUNDED

### Inventory Reservation Status

- ACTIVE
- CONSUMED
- RELEASED
- EXPIRED

### Stock Movement Types

- RECEIPT
- ADJUSTMENT
- RESERVATION
- RELEASE
- SALE
- RETURN
- TRANSFER_IN
- TRANSFER_OUT

### Important Invariants

1. A completed sale must have sufficient confirmed payment.
2. A sale must never consume more stock than available.
3. Each sale item must belong to exactly one seller.
4. A completed sale cannot be modified.
5. A refund cannot exceed the refundable amount.
6. A reservation must be consumed or released exactly once.
7. Each inventory balance must remain nonnegative.
8. Each stock change must have a corresponding movement record.
9. Seller reports must use seller-specific sale items, not the full sale total.
10. Every important state transition must be recorded.

---

## 9. Security Requirements

- Use Argon2id or bcrypt for password hashing.
- Use short-lived access tokens and secure refresh sessions.
- Validate requests using Zod.
- Use server-side RBAC and ownership checks.
- Apply rate limits to authentication and sensitive endpoints.
- Use Helmet and restricted CORS.
- Validate image uploads.
- Never expose storage credentials.
- Never log passwords, tokens or payment secrets.
- Use parameterized database operations.
- Protect all sensitive financial operations.
- Maintain immutable audit records.
- Use idempotency keys for payment and sale completion operations.
- Use database constraints to enforce critical business rules.

---

## 10. Testing Strategy

Testing is mandatory for every business module.

### 10.1 Unit Tests

Test:

- Price calculations.
- Discount calculations.
- Tax calculations.
- Seller financial calculations.
- Permission policies.
- Sale state transitions.
- Payment state transitions.
- Inventory availability.
- Refund limits.

### 10.2 Integration Tests

Use a real PostgreSQL test database.

Test:

- Prisma database operations.
- Foreign key relationships.
- Inventory constraints.
- Database transactions.
- Sale completion.
- Refund operations.
- Stock movement creation.

### 10.3 API Tests

Use Supertest.

Test:

- Authentication.
- Role permissions.
- Seller isolation.
- Cashier assignments.
- Shift opening and closing.
- Product management.
- POS sales.
- Payment recording.
- Refund approval.

### 10.4 Concurrency Tests

Example:

The warehouse has 10 units of a product.

100 cashiers or simultaneous POS requests attempt to purchase one unit each.

Expected:

- Exactly 10 transactions can successfully consume stock.
- The other 90 must fail or remain pending without consuming stock.
- Inventory must never become negative.
- No duplicate stock deduction.
- No orphan reservations.

### 10.5 Mandatory Acceptance Tests

| ID     | Scenario                                | Expected result                 |
| ------ | --------------------------------------- | ------------------------------- |
| AT-001 | Seller A accesses Seller B's products   | Denied                          |
| AT-002 | Seller modifies physical stock          | Denied                          |
| AT-003 | Cashier sells products from 3 sellers   | One sale and one receipt        |
| AT-004 | Cashier sells more stock than available | Rejected                        |
| AT-005 | Sale completes successfully             | Stock decreases exactly once    |
| AT-006 | Sale is cancelled before completion     | Stock reservation released      |
| AT-007 | Same completion request is retried      | No duplicate sale effect        |
| AT-008 | Cashier accesses unassigned counter     | Denied                          |
| AT-009 | Seller requests another seller's sales  | Denied                          |
| AT-010 | Refund exceeds original payment         | Rejected                        |
| AT-011 | Inventory adjustment is performed       | Movement recorded               |
| AT-012 | Cashier closes shift                    | Cash reconciliation generated   |
| AT-013 | Product price changes after sale        | Historical sale price unchanged |
| AT-014 | Refund is retried                       | No duplicate refund effect      |

---

## 11. Recommended Project Structure

```text
src/
├── app.ts
├── server.ts
│
├── config/
│   ├── env.ts
│   └── database.ts
│
├── common/
│   ├── errors/
│   ├── middleware/
│   ├── validation/
│   ├── logger/
│   ├── constants/
│   └── utils/
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── roles/
│   ├── sellers/
│   ├── employees/
│   ├── products/
│   ├── categories/
│   ├── media/
│   ├── warehouses/
│   ├── inventory/
│   ├── stock-requests/
│   ├── cashier/
│   ├── pos/
│   ├── sales/
│   ├── payments/
│   ├── refunds/
│   ├── finance/
│   ├── reports/
│   └── audit/
│
├── jobs/
│   ├── expire-reservations.job.ts
│   └── reconciliation.job.ts
│
├── infrastructure/
│   ├── storage/
│   ├── database/
│   └── notifications/
│
└── tests/
    ├── unit/
    ├── integration/
    ├── api/
    └── concurrency/

prisma/
├── schema.prisma
├── migrations/
└── seed.ts

docs/
├── architecture/
├── adr/
├── api/
├── database/
└── workflows/

docker-compose.yml
Dockerfile
.env.example
README.md
```

### Layer Responsibilities

**Routes**

- Define HTTP endpoints.
- Attach authentication and permission middleware.

**Controllers**

- Handle request and response.
- Call application services.
- Do not contain business logic.

**Services**

- Implement business rules.
- Coordinate workflows.
- Own database transaction boundaries.

**Repositories**

- Encapsulate database access.
- Keep queries organized.
- Support transaction-aware operations.

**Schemas**

- Validate incoming requests.

**Domain**

- Business entities.
- State transitions.
- Financial calculations.
- Inventory rules.
- Permission policies.

**Infrastructure**

- Database connections.
- File storage.
- Background jobs.
- External integrations.

---

## 12. Development Milestones

Development must be incremental. Do not implement the entire system at once.

### Milestone 0 — Project Foundation

Implement:

- Node.js and TypeScript.
- Express.
- PostgreSQL.
- Prisma.
- Docker Compose.
- Environment configuration.
- Error handling.
- Logging.
- Request IDs.
- Health endpoints.
- Initial CI pipeline.

Exit criteria: A fresh clone can start the application and database using documented commands.

### Milestone 1 — Authentication and User Management

Implement:

- Registration or admin-created accounts.
- Login and logout.
- JWT authentication.
- Role-based authorization.
- Permission checks.
- Employee accounts.

Exit criteria: Users can authenticate and unauthorized operations are rejected.

### Milestone 2 — Sellers and Products

Implement:

- Seller creation.
- Seller approval.
- Seller profile.
- Product CRUD.
- Product images.
- Categories.
- Product ownership checks.

Exit criteria: Multiple sellers can manage independent product catalogs.

### Milestone 3 — Central Inventory

Implement:

- Warehouses.
- Inventory balances.
- Stock receipt requests.
- Stock receiving.
- Stock adjustments.
- Stock movement history.
- Database constraints.

Exit criteria: Every stock change is traceable and inventory cannot become negative.

### Milestone 4 — Cashier and POS

Implement:

- POS counters.
- Cashier assignments.
- Cashier shifts.
- Product barcode/search.
- Sale creation.
- Multi-seller transactions.
- Sale calculations.
- Receipt generation.

Exit criteria: One cashier can process a transaction containing products from multiple sellers.

### Milestone 5 — Payments and Financial Management

Implement:

- Payment records.
- Payment methods.
- Sale completion.
- Refund workflow.
- Seller financial ledger.
- Financial summaries.

Exit criteria: Sales and refunds are recorded correctly and financial history remains consistent.

### Milestone 6 — Reporting and Administration

Implement:

- Admin dashboard.
- Seller dashboard.
- Cashier reports.
- Inventory reports.
- Sales reports.
- Audit logs.

Exit criteria: Authorized users can inspect the information relevant to their roles.

### Milestone 7 — Hardening and Release

Implement:

- Concurrency tests.
- Security review.
- Performance tests.
- Backup procedures.
- Error monitoring.
- API documentation.
- Deployment configuration.

Exit criteria: All P0 requirements and acceptance tests pass.

### 12.1 Versioned Implementation TODO

This checklist is the implementation tracker for the functional requirements above. Check an item only after its requirements, tests, and Definition of Done have been satisfied. Requirement IDs are the stable implementation references; grouped IDs share one coherent implementation task and suggested commit.

Target versions are planning targets, not existing tags or releases:

- **v1.0.0:** P0 requirements needed for the initial release.
- **v1.1.0:** P1 important enhancements.
- **v2.0.0:** P2 future enhancements.

Commit entries are proposed commit subjects, not claims that commits have already been created. Keep commits scoped to the listed requirements and include their IDs in the commit subject.

#### Authentication and Access Management

- [ ] **IAM-001–IAM-003** — Email/password login, secure password hashing, access tokens, and refresh sessions. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(iam): implement secure login and token sessions [IAM-001..IAM-003]`
- [ ] **IAM-004–IAM-007** — Supported roles, explicit permissions, multiple role assignments, and assignment-based resource access. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(iam): enforce role and permission assignments [IAM-004..IAM-007]`
- [ ] **IAM-008–IAM-009** — Block suspended accounts and audit sensitive actions. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(iam): block suspended users and audit sensitive actions [IAM-008..IAM-009]`
- [ ] **IAM-010–IAM-011** — Password reset, email verification, session revocation, and account security history. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(iam): add account recovery and session security [IAM-010..IAM-011]`

#### Seller Management

- [ ] **SEL-001–SEL-004** — Admin seller registration and lifecycle controls, unique business profiles, and owner accounts. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(seller): add seller registration and approval [SEL-001..SEL-004]`
- [ ] **SEL-005–SEL-007** — Seller-owned profile updates, seller data isolation, and stock visibility. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(seller): enforce seller ownership and stock access [SEL-005..SEL-007]`
- [ ] **SEL-008–SEL-009** — Commission configuration, seller statements, and settlement history. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(seller): add commissions and settlement statements [SEL-008..SEL-009]`

#### Product Management

- [ ] **CAT-001–CAT-005** — Product creation and ownership, required catalog fields, seller-scoped SKU uniqueness, and barcode policy. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(catalog): add products and enforce identifiers [CAT-001..CAT-005]`
- [ ] **CAT-006–CAT-009** — Product statuses, authorized approval/publication, seller ownership checks, and audited price changes. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(catalog): enforce product lifecycle and ownership [CAT-006..CAT-009]`
- [ ] **CAT-010** — Multiple product images. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(catalog): support product images [CAT-010]`
- [ ] **CAT-011–CAT-013** — Categories and subcategories, product variants, and product-specific discounts. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(catalog): add categories variants and discounts [CAT-011..CAT-013]`

#### Central Inventory Management

- [ ] **INV-001–INV-004** — Centralized, location-based stock balances with on-hand, reserved, and calculated available quantities. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(inventory): add location stock balances [INV-001..INV-004]`
- [ ] **INV-005–INV-008** — Prevent seller stock edits; support stock receipt requests, receipt confirmation, and reasoned adjustments. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(inventory): add controlled stock receiving and adjustments [INV-005..INV-008]`
- [ ] **INV-009–INV-011** — Immutable stock movements, nonnegative stock enforcement, and movement actor/details. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(inventory): record and validate stock movements [INV-009..INV-011]`
- [ ] **INV-012–INV-014** — POS stock reservations, sale consumption, and reservation release on cancellation. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(inventory): reserve and consume stock for sales [INV-012..INV-014]`
- [ ] **INV-015–INV-017** — Low-stock notifications, location transfers, and inventory counting/reconciliation. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(inventory): add alerts transfers and reconciliation [INV-015..INV-017]`

#### POS and Cashier Management

- [ ] **POS-001–POS-006** — Cashier accounts and counter assignments, assignment requests, shift eligibility, and shift opening/closing with opening cash. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(pos): add cashier assignments and shifts [POS-001..POS-006]`
- [ ] **POS-007–POS-013** — Product search, multi-item and multi-seller sales, totals, server-side price and stock checks, and authorized discounts. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(pos): build validated multi-seller checkout [POS-007..POS-013]`
- [ ] **POS-014–POS-019** — Supported payments, unique overall receipts, seller item breakdowns, cashier history, and immutable completed transactions. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(pos): complete sales and generate receipts [POS-014..POS-019]`
- [ ] **POS-020–POS-022** — Split payments, audited receipt reprints, and shift reconciliation/cash variance reports. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(pos): add payment splits and shift reconciliation [POS-020..POS-022]`

#### Sales Management

- [ ] **SALE-001–SALE-007** — Sale and item records, seller/product references, item snapshots, cashier/counter/shift, totals, date, and receipt number. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(sales): persist completed sale details [SALE-001..SALE-007]`
- [ ] **SALE-008–SALE-010** — Seller-scoped sale reporting, admin transaction access, and pre-completion cancellation. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(sales): enforce seller views and cancellation rules [SALE-008..SALE-010]`
- [ ] **SALE-011** — Filter sales by date, seller, cashier, and payment method. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(sales): add transaction report filters [SALE-011]`

#### Payment Management

- [ ] **PAY-001–PAY-008** — Payment recording and methods, sale references and balance validation, confirmed-payment completion, payment details, failure/cancellation, and duplicate-submission protection. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(payments): record and validate sale payments [PAY-001..PAY-008]`
- [ ] **PAY-009–PAY-010** — Payment-provider integrations and payment reconciliation. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(payments): integrate providers and reconciliation [PAY-009..PAY-010]`

#### Refund Management

- [ ] **REF-001–REF-008** — Authorized refunds linked to original sales/payments, refundable-amount limits, reasons, actor/approval records, compensating entries, and inspected returns before restocking. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(refunds): add audited refund workflow [REF-001..REF-008]`
- [ ] **REF-009** — Partial refunds and item-level returns. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(refunds): support partial item returns [REF-009]`

#### Seller Financial Management

- [ ] **FIN-001–FIN-005** — Seller gross sales, attributed discounts/refunds, seller financial records, admin-wide balances, and seller-scoped summaries. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(finance): add seller financial summaries [FIN-001..FIN-005]`
- [ ] **FIN-006–FIN-008** — Mall commissions, seller payouts/settlements, and seller statements. **Priority:** P1 · **Target:** v1.1.0 · **Commit:** `feat(finance): add commissions payouts and statements [FIN-006..FIN-008]`

#### Reporting and Dashboard

- [ ] **RPT-001–RPT-004** — Admin, seller, cashier, and inventory dashboards with the metrics defined in section 4.10; enforce each viewer's access scope. **Priority:** P0 · **Target:** v1.0.0 · **Commit:** `feat(reports): add role-scoped operational dashboards [RPT-001..RPT-004]`

---

## 13. Code Review Standards

Every feature must be reviewed before being considered complete.

Review checklist:

- [ ] Requirements are clearly identified.
- [ ] Request validation exists.
- [ ] Authentication is enforced.
- [ ] Authorization is enforced.
- [ ] Seller isolation is enforced.
- [ ] Database constraints are present.
- [ ] Transactions are used where necessary.
- [ ] Duplicate requests are handled safely.
- [ ] Errors are handled consistently.
- [ ] Audit records are created.
- [ ] Unit tests are included.
- [ ] Integration tests are included.
- [ ] API documentation is updated.
- [ ] No secrets are committed.
- [ ] No unrelated code changes are included.

### Definition of Done

A feature is complete only when:

1. It meets the specified business requirements.
2. Its API is documented.
3. Its database changes are migrated.
4. Its permissions are tested.
5. Its success and failure paths are tested.
6. Its important transaction behavior is verified.
7. Its audit history is correct.
8. It passes code review.

---

## 14. Local Development Environment

Required:

- Node.js LTS.
- TypeScript.
- Express.js.
- PostgreSQL.
- Prisma.
- Docker and Docker Compose.
- MinIO for local image storage.
- Vitest or Jest.
- Supertest.
- Zod.

Suggested scripts:

```json
{
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:integration": "vitest run --config vitest.integration.config.ts",
  "db:migrate": "prisma migrate dev",
  "db:seed": "tsx prisma/seed.ts"
}
```

Environment variables:

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mall_db

ACCESS_TOKEN_SECRET=replace-me
REFRESH_TOKEN_SECRET=replace-me

OBJECT_STORAGE_ENDPOINT=http://localhost:9000
OBJECT_STORAGE_BUCKET=mall-products
OBJECT_STORAGE_ACCESS_KEY=replace-me
OBJECT_STORAGE_SECRET_KEY=replace-me
```

Never commit real credentials.

---

## 15. Initial Demo Scenario

Development seed data should create:

- 1 mall owner.
- 2 mall administrators.
- 3 sellers.
- 2 inventory managers.
- 5 cashiers.
- 3 POS counters.
- 2 warehouses or storage locations.
- 15 products across all sellers.
- Initial stock balances.
- Multiple cashier assignments.
- Example completed and cancelled sales.
- Example payment and refund records.

### Final Demonstration

A reviewer should be able to:

1. Log in as mall owner.
2. Register and approve sellers.
3. Log in as different sellers.
4. Create products for each seller.
5. Receive products into central inventory.
6. Inspect stock movement history.
7. Assign cashiers to POS counters.
8. Open a cashier shift.
9. Scan products from three different sellers.
10. Complete one combined transaction.
11. Generate one receipt.
12. Verify that physical stock decreases correctly.
13. Log in as Seller A and inspect only Seller A's sales.
14. Log in as admin and inspect the entire transaction.
15. Process a refund.
16. Verify seller financial records.
17. Close the cashier shift and inspect reconciliation.

---

## 16. Business Decisions Requiring Confirmation

These are business policies that must be finalized before their respective modules are implemented.

| Question                                       | Initial recommendation                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| Who owns the physical inventory?               | Mall centrally controls inventory records                                     |
| Can sellers directly change stock?             | No                                                                            |
| Can one receipt contain multiple sellers?      | Yes                                                                           |
| Who controls cashier accounts?                 | Mall admin has final authority; sellers receive scoped management permissions |
| Can sellers modify product prices?             | Yes, with audit history                                                       |
| Can cashiers apply discounts?                  | Only with assigned permission                                                 |
| Are payments integrated online?                | No; initially record physical payment methods                                 |
| When is stock deducted?                        | At completed sale                                                             |
| Can completed sales be edited?                 | No                                                                            |
| Who approves refunds?                          | Authorized mall administration                                                |
| Can returned goods immediately re-enter stock? | No; inspection required                                                       |
| Is mall commission implemented?                | Configurable future financial policy                                          |
| Are seller payouts automated?                  | No; initially record financial balances                                       |

**Important:** Tax rules, mall commission, seller settlement schedules, discount policies, barcode rules and exact refund policies should be confirmed with the business owner before production.

---

## 17. Engineering Principle

This project should prioritize five things:

1. **Inventory correctness:** The same physical item cannot be sold twice.
2. **Financial correctness:** Every payment, sale and refund must be traceable.
3. **Access control:** Sellers must never see another seller's private information.
4. **Transaction integrity:** A failed transaction must not leave partial database changes.
5. **Auditability:** Every important operation must have a clear history.

The objective is not to build the largest number of API endpoints.

The objective is to build a reliable shopping mall operating system where sellers, cashiers, inventory managers and administrators can work together without corrupting inventory or financial records.

**End of SRS — Version 1.0**
