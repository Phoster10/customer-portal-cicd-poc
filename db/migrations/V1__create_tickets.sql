CREATE TABLE tickets (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(120)  NOT NULL,
  description VARCHAR(2000) NOT NULL DEFAULT '',
  status      VARCHAR(20)   NOT NULL DEFAULT 'open',
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
