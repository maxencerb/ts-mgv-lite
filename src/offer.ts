import type { Tick } from "./tick";

/**
 * Describes a limit offer resting at a specific `Tick`.
 *
 * Linked-list style `prev`/`next` pointers support per-tick ordering.
 * `send` and `receive` are bigint amounts; `expiry` is a timestamp-like bigint.
 */
export class Offer {
  public prev: number;
  public next: number;
  public receive: bigint;

  constructor(
    public tick: Tick,
    public send: bigint,
    public expiry: bigint,
    public owner: string,
    public provision: bigint = 0n
  ) {
    this.prev = 0;
    this.next = 0;
    this.receive = 0n;
  }
}
