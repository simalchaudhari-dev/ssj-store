/** Thrown by userRepo.create / update when the email or mobile number already belongs to another account. */
export class UniqueViolation extends Error {
  constructor(field) { super(`Duplicate ${field}`); this.field = field; }
}
