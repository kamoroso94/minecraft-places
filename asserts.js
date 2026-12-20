/**
 * @template T
 * @param {(T | null | undefined)} value
 * @param {string} [message]
 * @returns {T}
 * @throws {TypeError} When `value` is nullish.
 */
export function assertExists(value, message) {
  if (value == null) throw new TypeError(message ?? `Value is ${value}`);
  return value;
}

/**
 * @template T
 * @template {T} U
 * @param {(T | null | undefined)} value
 * @param {new () => U} type
 * @returns {U}
 * @throws {TypeError} When `value` is not an instance of `type`.
 */
export function assertInstance(value, type) {
  if (!(value instanceof type)) {
    throw new TypeError(`Value is not a ${type.name}`);
  }
  return value;
}

/**
 * @typedef {{
 *   'undefined': undefined,
 *   'null': null,
 *   'boolean': boolean,
 *   'number': number,
 *   'bigint': bigint,
 *   'string': string,
 *   'symbol': symbol,
 * }} PrimitiveTypeMap
 */

/**
 * @template {keyof PrimitiveTypeMap} T
 * @param {unknown} value
 * @param {T} type
 * @returns {PrimitiveTypeMap[T]}
 * @throws {TypeError} When `value` is not an instance of `type`.
 */
export function assertPrimitive(value, type) {
  const matched = type === 'null' ? value === null : typeof value === type;
  if (!matched) {
    throw new TypeError(`Value is not a ${type}`);
  }
  return /** @type {PrimitiveTypeMap[T]} */ (value);
}
