export type Address = { street?: string; city?: string; state?: string; zip?: string }

export type UserProps = {
  id: string
  name: string
  email: string
  document: string
  address?: Address
  profilePicturePath?: string | null
}

export class User {
  constructor(public props: UserProps) {}
  get id(){return this.props.id}
  get name(){return this.props.name}
  get email(){return this.props.email}
  get document(){return this.props.document}
  get address(){return this.props.address}
  get profilePicturePath(){return this.props.profilePicturePath ?? null}
}
