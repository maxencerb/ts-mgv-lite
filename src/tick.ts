/**
 * Represents a logarithmic price tick.
 *
 * A `Tick` stores an integer value on a log scale defined by `RESOLUTION`.
 * Conversions:
 * - from a floating price to a tick: ceil(log_RESOLUTION(price))
 * - to a fixed-point price: RESOLUTION^value scaled by 2^128
 *
 * It also provides helpers to convert between outbound and inbound amounts
 * using fixed-point math.
 */
export class Tick {
  static readonly RESOLUTION = 1.00001;
  static readonly MAX_VALUE = 2n ** 23n;
  static readonly MIN_VALUE = -(2n ** 23n);

  private constructor(public value: bigint) {
    if (value < Tick.MIN_VALUE || value > Tick.MAX_VALUE) {
      throw new RangeError("Tick value out of range");
    }
  }

  static fromPrice(price: number): Tick {
    const value = Math.ceil(Math.log(price) / Math.log(Tick.RESOLUTION));
    return new Tick(BigInt(value));
  }

  /**
   * Returns the price for this tick as a 2^128 fixed-point bigint.
   */
  toPrice(): bigint {
    return BigInt(
      Math.ceil(Math.pow(Tick.RESOLUTION, Number(this.value)) * 2 ** 128)
    );
  }

  /**
   * Converts an outbound amount (scaled as bigint) to the inbound amount
   * at this tick using 2^128 fixed-point math.
   */
  inboundFromOutbound(outbound: bigint): bigint {
    return (outbound << 128n) / this.toPrice();
  }

  /**
   * Maps the tick value into a non-negative index space suitable for bitmaps.
   */
  index(): bigint {
    return this.value + Tick.MAX_VALUE;
  }
}
