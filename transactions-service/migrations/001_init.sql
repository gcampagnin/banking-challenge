create schema if not exists banking;

create table if not exists banking.transaction (
  transaction_id uuid primary key,
  sender_user_id uuid not null,
  receiver_user_id uuid not null,
  amount numeric(14,2) not null check (amount > 0),
  description text,
  created_at timestamptz not null default now()
);
