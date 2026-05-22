-- ============================================================
--  schema.sql  --  OptiFinance Platform
--  "Intelligent Business Optimization"
--  Engine: MySQL 8.0+   Charset: utf8mb4   Multi-tenant
--  Run:  mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS optifinance_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE optifinance_db;

-- ── 1. Subscription Plans ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id              INT            PRIMARY KEY AUTO_INCREMENT,
  plan_name       VARCHAR(50)    NOT NULL DEFAULT 'standard',
  amount_rwf      DECIMAL(10,2)  NOT NULL DEFAULT 5000.00,
  duration_days   INT            NOT NULL DEFAULT 30,
  status          ENUM('trial','active','expired','suspended') NOT NULL DEFAULT 'trial',
  start_date      DATE           NOT NULL,
  end_date        DATE           NOT NULL,
  paid_at         DATETIME,
  payment_ref     VARCHAR(100),
  created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 2. Businesses ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS businesses (
  id                  INT            PRIMARY KEY AUTO_INCREMENT,
  name                VARCHAR(255)   NOT NULL,
  type                VARCHAR(100)   NOT NULL,
  currency            VARCHAR(10)    NOT NULL DEFAULT 'RWF',
  address             TEXT,
  tax_id              VARCHAR(50),
  phone               VARCHAR(30),
  email               VARCHAR(255),
  whatsapp_number     VARCHAR(30),
  logo_url            VARCHAR(500),
  subscription_id     INT,
  is_verified         BOOLEAN        NOT NULL DEFAULT FALSE,
  -- Locale
  timezone            VARCHAR(60)    NOT NULL DEFAULT 'Africa/Kigali',
  date_format         VARCHAR(20)    NOT NULL DEFAULT 'DD/MM/YYYY',
  language            VARCHAR(10)    NOT NULL DEFAULT 'en',
  -- Blockchain
  contract_address    VARCHAR(100),
  blockchain_network  VARCHAR(30)    DEFAULT 'localhost',
  created_at          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 3. Users ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                    INT             PRIMARY KEY AUTO_INCREMENT,
  full_name             VARCHAR(255)    NOT NULL,
  email                 VARCHAR(255)    NOT NULL UNIQUE,
  phone                 VARCHAR(30)     NOT NULL,
  password_hash         VARCHAR(255)    NOT NULL,
  role                  ENUM('admin','manager','employee') NOT NULL DEFAULT 'employee',
  avatar_url            VARCHAR(500),
  business_id           INT,
  is_active             BOOLEAN         NOT NULL DEFAULT FALSE,
  verification_status   ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  reset_token           VARCHAR(128),
  reset_token_expires   DATETIME,
  last_login            DATETIME,
  created_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE SET NULL,
  INDEX idx_email       (email),
  INDEX idx_business    (business_id),
  INDEX idx_reset_token (reset_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 4. Verification Codes (4-digit, sent to admin) ────────────
CREATE TABLE IF NOT EXISTS verification_codes (
  id              INT             PRIMARY KEY AUTO_INCREMENT,
  user_id         INT             NOT NULL,
  code            CHAR(4)         NOT NULL,
  sent_to         INT             NOT NULL,   -- admin user id
  expires_at      DATETIME        NOT NULL,
  used            BOOLEAN         NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)   REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sent_to)   REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_code (user_id, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 5. Products / Inventory ───────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id            INT             PRIMARY KEY AUTO_INCREMENT,
  business_id   INT             NOT NULL,
  name          VARCHAR(255)    NOT NULL,
  category      VARCHAR(100)    NOT NULL,
  sku           VARCHAR(60)     NOT NULL,
  buy_price     DECIMAL(15,2)   NOT NULL,
  sell_price    DECIMAL(15,2)   NOT NULL,
  min_price     DECIMAL(15,2),                  -- minimum negotiation floor
  quantity      INT             NOT NULL DEFAULT 0,
  reorder_level INT             NOT NULL DEFAULT 5,
  description   TEXT,
  supplier      VARCHAR(255),
  image_url     VARCHAR(500),
  is_active     BOOLEAN         NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  UNIQUE KEY uq_sku_biz (sku, business_id),
  INDEX idx_category    (category),
  INDEX idx_business    (business_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 6. Price Rules (admin sets negotiation floors) ────────────
CREATE TABLE IF NOT EXISTS price_rules (
  id            INT             PRIMARY KEY AUTO_INCREMENT,
  business_id   INT             NOT NULL,
  product_id    INT             NOT NULL,
  min_price     DECIMAL(15,2)   NOT NULL,
  max_discount_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  notes         TEXT,
  set_by        INT             NOT NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id)  REFERENCES products(id)   ON DELETE CASCADE,
  FOREIGN KEY (set_by)      REFERENCES users(id)       ON DELETE RESTRICT,
  UNIQUE KEY uq_rule_product (business_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 7. Sales (with blockchain hashing) ───────────────────────
CREATE TABLE IF NOT EXISTS sales (
  id              INT             PRIMARY KEY AUTO_INCREMENT,
  business_id     INT             NOT NULL,
  recorded_by     INT             NOT NULL,
  customer_name   VARCHAR(255),
  customer_phone  VARCHAR(30),
  total_amount    DECIMAL(15,2)   NOT NULL,
  discount_total  DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
  payment_method  ENUM('cash','bank','mobile_money','card') DEFAULT 'cash',
  notes           TEXT,
  sale_date       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- Blockchain immutability
  data_hash       VARCHAR(128),
  chain_tx_hash   VARCHAR(70),
  chain_record_id VARCHAR(80),
  chain_verified  BOOLEAN         NOT NULL DEFAULT FALSE,
  -- Offline sync
  offline_id      VARCHAR(100),
  synced_at       DATETIME,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id)      ON DELETE RESTRICT,
  INDEX idx_business_date (business_id, sale_date),
  INDEX idx_offline_id    (offline_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 8. Sale Items (line items, price negotiation) ────────────
CREATE TABLE IF NOT EXISTS sale_items (
  id                  INT             PRIMARY KEY AUTO_INCREMENT,
  sale_id             INT             NOT NULL,
  product_id          INT             NOT NULL,
  quantity            INT             NOT NULL,
  original_price      DECIMAL(15,2)   NOT NULL,  -- catalog price
  negotiated_price    DECIMAL(15,2)   NOT NULL,  -- final agreed price
  discount_pct        DECIMAL(5,2)    NOT NULL DEFAULT 0.00,
  line_total          DECIMAL(15,2)   NOT NULL,
  FOREIGN KEY (sale_id)    REFERENCES sales(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX idx_sale    (sale_id),
  INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 9. Price Negotiations Log ────────────────────────────────
CREATE TABLE IF NOT EXISTS price_negotiations (
  id              INT             PRIMARY KEY AUTO_INCREMENT,
  sale_item_id    INT             NOT NULL,
  product_id      INT             NOT NULL,
  min_price       DECIMAL(15,2)   NOT NULL,
  original_price  DECIMAL(15,2)   NOT NULL,
  requested_price DECIMAL(15,2)   NOT NULL,
  final_price     DECIMAL(15,2)   NOT NULL,
  approved        BOOLEAN         NOT NULL DEFAULT TRUE,
  negotiated_by   INT             NOT NULL,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sale_item_id)  REFERENCES sale_items(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id)    REFERENCES products(id)   ON DELETE RESTRICT,
  FOREIGN KEY (negotiated_by) REFERENCES users(id)      ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 10. Expenses ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id              INT             PRIMARY KEY AUTO_INCREMENT,
  business_id     INT             NOT NULL,
  category        VARCHAR(100)    NOT NULL,
  description     TEXT,
  amount          DECIMAL(15,2)   NOT NULL,
  payment_method  ENUM('cash','bank','mobile_money','card') DEFAULT 'cash',
  receipt_url     VARCHAR(500),
  expense_date    DATE            NOT NULL,
  recorded_by     INT             NOT NULL,
  data_hash       VARCHAR(128),
  chain_tx_hash   VARCHAR(70),
  offline_id      VARCHAR(100),
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id)      ON DELETE RESTRICT,
  INDEX idx_business_date (business_id, expense_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 11. Uploads ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS uploads (
  id            INT             PRIMARY KEY AUTO_INCREMENT,
  business_id   INT,
  uploaded_by   INT             NOT NULL,
  entity_type   VARCHAR(50)     NOT NULL,
  entity_id     INT,
  file_name     VARCHAR(255)    NOT NULL,
  file_path     VARCHAR(500)    NOT NULL,
  file_size     INT             NOT NULL,
  mime_type     VARCHAR(80)     NOT NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE SET NULL,
  FOREIGN KEY (uploaded_by) REFERENCES users(id)      ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 12. Notifications ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          INT           PRIMARY KEY AUTO_INCREMENT,
  business_id INT           NOT NULL,
  user_id     INT,
  type        ENUM('info','success','warning','error') NOT NULL DEFAULT 'info',
  title       VARCHAR(255)  NOT NULL,
  message     TEXT          NOT NULL,
  is_read     BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE SET NULL,
  INDEX idx_user_read (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 13. WhatsApp Logs ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS whatsapp_logs (
  id            INT             PRIMARY KEY AUTO_INCREMENT,
  business_id   INT,
  sent_by       INT,
  to_phone      VARCHAR(30)     NOT NULL,
  message_type  VARCHAR(50)     NOT NULL,  -- 'verification', 'report', 'alert', 'notification'
  message_body  TEXT            NOT NULL,
  status        ENUM('sent','delivered','failed','pending') NOT NULL DEFAULT 'pending',
  provider_sid  VARCHAR(100),
  sent_at       DATETIME,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE SET NULL,
  FOREIGN KEY (sent_by)     REFERENCES users(id)      ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 14. Offline Sync Queue ────────────────────────────────────
CREATE TABLE IF NOT EXISTS sync_queue (
  id            BIGINT          PRIMARY KEY AUTO_INCREMENT,
  business_id   INT             NOT NULL,
  user_id       INT             NOT NULL,
  operation     VARCHAR(50)     NOT NULL,  -- 'create_sale', 'create_expense', etc.
  payload       JSON            NOT NULL,
  offline_id    VARCHAR(100)    NOT NULL,
  processed     BOOLEAN         NOT NULL DEFAULT FALSE,
  error_msg     TEXT,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  synced_at     DATETIME,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
  INDEX idx_business_processed (business_id, processed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 15. Business Analytics Cache (AI predictions) ────────────
CREATE TABLE IF NOT EXISTS business_analytics (
  id                INT             PRIMARY KEY AUTO_INCREMENT,
  business_id       INT             NOT NULL,
  prediction_type   VARCHAR(50)     NOT NULL, -- 'sales', 'profit', 'price', 'inventory'
  period            VARCHAR(20)     NOT NULL, -- '2025-05', '2025-Q2'
  data              JSON            NOT NULL,
  confidence_score  DECIMAL(5,2),
  generated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  INDEX idx_business_type (business_id, prediction_type),
  INDEX idx_period        (period)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 16. Blockchain Records ────────────────────────────────────
CREATE TABLE IF NOT EXISTS blockchain_records (
  id              BIGINT          PRIMARY KEY AUTO_INCREMENT,
  business_id     INT             NOT NULL,
  record_type     VARCHAR(50)     NOT NULL,  -- 'sale', 'expense', 'user_action'
  entity_id       INT             NOT NULL,
  entity_table    VARCHAR(50)     NOT NULL,
  data_hash       VARCHAR(128)    NOT NULL,
  prev_hash       VARCHAR(128),
  block_number    BIGINT,
  tx_hash         VARCHAR(70),
  verified        BOOLEAN         NOT NULL DEFAULT FALSE,
  recorded_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  UNIQUE KEY uq_data_hash (data_hash),
  INDEX idx_entity   (entity_table, entity_id),
  INDEX idx_business (business_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 17. System Configuration ─────────────────────────────────
CREATE TABLE IF NOT EXISTS system_config (
  id                  INT           PRIMARY KEY AUTO_INCREMENT,
  business_id         INT           NOT NULL UNIQUE,
  app_name            VARCHAR(100)  NOT NULL DEFAULT 'OptiFinance',
  logo_url            VARCHAR(500),
  currency            VARCHAR(10)   NOT NULL DEFAULT 'RWF',
  tax_rate            DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
  fiscal_year_start   TINYINT       NOT NULL DEFAULT 1,
  low_stock_threshold INT           NOT NULL DEFAULT 5,
  notify_low_stock    BOOLEAN       NOT NULL DEFAULT TRUE,
  notify_new_sale     BOOLEAN       NOT NULL DEFAULT TRUE,
  notify_new_user     BOOLEAN       NOT NULL DEFAULT TRUE,
  whatsapp_enabled    BOOLEAN       NOT NULL DEFAULT FALSE,
  whatsapp_number     VARCHAR(30),
  blockchain_enabled  BOOLEAN       NOT NULL DEFAULT FALSE,
  blockchain_network  VARCHAR(30)   DEFAULT 'localhost',
  contract_address    VARCHAR(100),
  smtp_host           VARCHAR(255),
  smtp_port           SMALLINT,
  smtp_user           VARCHAR(255),
  smtp_password       VARCHAR(255),
  smtp_from           VARCHAR(255),
  timezone            VARCHAR(60)   NOT NULL DEFAULT 'Africa/Kigali',
  date_format         VARCHAR(20)   NOT NULL DEFAULT 'DD/MM/YYYY',
  language            VARCHAR(10)   NOT NULL DEFAULT 'en',
  ai_enabled          BOOLEAN       NOT NULL DEFAULT TRUE,
  offline_sync_enabled BOOLEAN      NOT NULL DEFAULT TRUE,
  updated_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 18. Audit Log ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
  id          BIGINT        PRIMARY KEY AUTO_INCREMENT,
  business_id INT,
  user_id     INT,
  action      VARCHAR(100)  NOT NULL,
  entity_type VARCHAR(50),
  entity_id   INT,
  old_values  JSON,
  new_values  JSON,
  ip_address  VARCHAR(45),
  user_agent  VARCHAR(500),
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_business (business_id),
  INDEX idx_user     (user_id),
  INDEX idx_entity   (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Seed: 30-day trial subscription ──────────────────────────
INSERT IGNORE INTO subscriptions (id, plan_name, amount_rwf, duration_days, status, start_date, end_date, paid_at)
VALUES (1, 'trial', 0, 30, 'trial', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), NOW());

INSERT IGNORE INTO businesses (id, name, type, currency, address, tax_id, email, phone, whatsapp_number, subscription_id, is_verified)
VALUES (1, 'Demo Business', 'Retail', 'RWF', 'KG 123 St, Kigali', 'RW-TAX-001', 'admin@optifinance.rw', '+250700000000', '+250700000000', 1, TRUE);

-- Password: Admin@1234  (bcrypt $2a$12$)
INSERT IGNORE INTO users (id, full_name, email, phone, password_hash, role, business_id, is_active, verification_status)
VALUES (1, 'Admin User', 'admin@optifinance.rw', '+250700000000',
        '$2a$12$v9YFpTKJuv6VHcLt/2uoEuVGcXKqpVlHsEU8iIk7F8JbEj3Q0lVQi',
        'admin', 1, TRUE, 'verified');

INSERT IGNORE INTO system_config (business_id) VALUES (1);
