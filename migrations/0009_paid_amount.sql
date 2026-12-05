ALTER TABLE transactions ADD COLUMN paid_amount REAL NOT NULL DEFAULT 0;
-- Despesas já marcadas como pagas ficam com o valor total pago
UPDATE transactions SET paid_amount = amount WHERE paid = 1;
