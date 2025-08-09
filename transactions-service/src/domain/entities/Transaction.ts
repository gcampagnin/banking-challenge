export type TransactionProps = {
  id: string
  senderUserId: string
  receiverUserId: string
  amount: number
  description?: string | null
  createdAt?: Date
}

export class Transaction {
  constructor(public props: TransactionProps) {}
  get id(){return this.props.id}
  get senderUserId(){return this.props.senderUserId}
  get receiverUserId(){return this.props.receiverUserId}
  get amount(){return this.props.amount}
  get description(){return this.props.description ?? null}
  get createdAt(){return this.props.createdAt ?? new Date()}
}
