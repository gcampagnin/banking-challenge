export type SignUpInput = { name:string; email:string; document:string }
export type SignUpOutput = { userId:string }
export type CreateAccountInput = { userId:string; branch:number; checkingAccount:number }
export type CreateAccountOutput = { accountId:string }