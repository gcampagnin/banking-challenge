create schema if not exists clients;

create table if not exists clients."user" (
  user_id uuid primary key,
  name text not null,
  email text not null unique,
  document varchar(11) not null,
  address jsonb default '{}'::jsonb,
  profile_picture_path text
);

create table if not exists clients.account (
  account_id uuid primary key,
  user_id uuid not null references clients."user"(user_id),
  branch integer not null,
  checking_account integer not null
);
