export class ErreurDomaine extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
}
