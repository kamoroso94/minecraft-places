import {assertExists, assertInstance} from './asserts.js';

/**
 * @import Places from './Places.js';
 * @import JsonStorage from './JsonStorage.js';
 */

/**
 * @typedef {{
 *   version: string;
 *   'update-seen': boolean;
 * }} PlacesDatastore
 */

/**
 * @param {string} id
 * @param {Places} places
 * @param {HTMLInputElement} uploader
 * @returns {void}
 */
export function initImportModal(id, places, uploader) {
  // @ts-ignore: jQuery
  $(`#${id}`).on('show.bs.modal', (event) => {
    if (!places.isEmpty()) return;
    event.preventDefault();
    uploader.click();
  });

  const importModalButton = assertExists(document.getElementById(`${id}-btn`));
  importModalButton.addEventListener('click', () => uploader.click());
}

/**
 * @param {string} id
 * @param {Places} places
 * @returns {void}
 */
export function initResetModal(id, places) {
  // @ts-ignore: jQuery
  $(`#${id}`).on('show.bs.modal', (event) => {
    if (!places.isEmpty()) return;
    event.preventDefault();
  });

  const resetModalButton = assertExists(document.getElementById(`${id}-btn`));
  resetModalButton.addEventListener('click', () => places.clear());
}

/**
 * @param {string} id
 * @param {JsonStorage<PlacesDatastore>} storage
 * @returns {void}
 */
export function initUpdateModal(id, storage) {
  const currentVersion = assertInstance(
    document.head.querySelector('meta[name="version"]'),
    HTMLMetaElement,
  ).content;
  const cachedVersion = storage.get('version') ?? '';

  storage.set('version', currentVersion);
  assertExists(document.getElementById(`${id}-version`)).textContent =
    currentVersion;

  const trigger = assertExists(
    document.querySelector(`[data-target="#${id}"]`),
  );
  const updateIcon = assertExists(trigger.querySelector('.fa-gift'));
  trigger.addEventListener('click', () => {
    storage.set('update-seen', true);
    updateIcon.classList.remove('wiggle');
  });

  // e.g., in version A.B, tease if B has changed
  // i.e, don't care about upgrading from 1.1 to 1.1.1
  if (compareVersions(currentVersion, cachedVersion, 2) > 0) {
    storage.set('update-seen', false);
  }
  updateIcon.classList.toggle('wiggle', !storage.get('update-seen'));
}

/**
 * @param {string} ver1
 * @param {string} ver2
 * @param {number} maxLen
 * @returns {number}
 */
function compareVersions(ver1, ver2, maxLen) {
  /** @type {(v: string) => number[]} */
  const parseVersion = (v) => v.split('.', maxLen).map((x) => +x);
  const ver1Arr = parseVersion(ver1);
  const ver2Arr = parseVersion(ver2);

  const len = Math.max(ver1Arr.length, ver2Arr.length);
  for (let i = 0; i < len; i++) {
    if (i === ver1Arr.length) return -1;
    if (i === ver2Arr.length) return 1;
    if (ver1Arr[i] < ver2Arr[i]) return -1;
    if (ver1Arr[i] > ver2Arr[i]) return 1;
  }

  return 0;
}
