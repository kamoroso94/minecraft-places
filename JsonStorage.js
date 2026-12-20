/** @template T */
export default class JsonStorage {
  // TODO: Add namespacing
  /** @param {Storage} [storage] */
  constructor(storage = window.localStorage) {
    this.storage = storage;
  }

  /** @returns {number} */
  get length() {
    return this.storage.length;
  }

  /**
   * @param {number} n
   * @returns {string | null}
   */
  key(n) {
    return this.storage.key(n);
  }

  /**
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    return this.storage.getItem(key) !== null;
  }

  /**
   * @template {keyof T} K
   * @param {K} key
   * @returns {T[K] | null}
   */
  get(key) {
    const rawItem = this.storage.getItem(String(key));
    return rawItem ? JSON.parse(rawItem) : null;
  }

  /**
   * @template {keyof T} K
   * @param {K} key
   * @param {T[K]} value
   * @returns {void}
   */
  set(key, value) {
    this.storage.setItem(String(key), JSON.stringify(value));
  }

  /**
   * @template {keyof T} K
   * @param {K} key
   * @returns {void}
   */
  remove(key) {
    this.storage.removeItem(String(key));
  }

  /** @returns {void} */
  clear() {
    this.storage.clear();
  }
}
