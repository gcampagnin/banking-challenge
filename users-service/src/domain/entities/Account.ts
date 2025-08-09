export type AccountProps = { id:string; userId:string; branch:number; checkingAccount:number }

export class Account {
  constructor(public props: AccountProps){}
  get id(){return this.props.id}
  get userId(){return this.props.userId}
  get branch(){return this.props.branch}
  get checkingAccount(){return this.props.checkingAccount}
}
