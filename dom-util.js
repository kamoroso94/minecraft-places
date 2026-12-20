import {assertInstance} from './asserts.js';

/** @import {Biome} from './PlaceUI.js'; */

/**
 * @param {string} name
 * @param {string} [variant]
 * @returns {HTMLButtonElement}
 */
export function createIconButton(name, variant) {
  const button = document.createElement('button');
  button.setAttribute('type', 'button');
  button.classList.add('btn');
  button.classList.toggle(`btn-${variant}`, !!variant);

  const icon = document.createElement('span');
  icon.classList.add('fas', `fa-${name}`);
  button.append(icon);

  return button;
}

/**
 * @param {Biome} biome
 * @returns {DocumentFragment}
 */
export function createBiomeTag(biome) {
  const frag = document.createDocumentFragment();
  const icon = document.createElement('span');
  icon.classList.add('biome-icon', 'mr-2');
  icon.style.backgroundPosition = biome.icon;
  icon.title = biome.name;
  frag.append(icon);
  frag.append(biome.name);
  return frag;
}

/**
 * Creates an object for accessing the controls in the given `form`.
 *
 * @template {{
 *   [controlName: string]:
 *     HTMLButtonElement | HTMLInputElement | HTMLSelectElement;
 * }} T
 * @param {HTMLFormElement} form
 * @param {{[K in keyof T]: new () => T[K]}} shape
 * @returns {T}
 */
export function createFormControls(form, shape) {
  const properties = Object.entries(shape).map(([name, type]) => [
    name,
    {
      enumerable: true,
      get: () => assertInstance(form.elements.namedItem(name), type),
    },
  ]);
  return Object.defineProperties(
    Object.create(null),
    Object.fromEntries(properties),
  );
}
