import {assertExists} from './asserts.js';
import {createFormControls} from './dom-util.js';

/**
 * @typedef {object} Place
 * @property {string} title
 * @property {string} xyz
 * @property {string} biome
 */

/** @typedef {{[biomeId: string]: Biome}} Biomes */

/**
 * @typedef {object} Biome
 * @property {string} icon
 * @property {string} id
 * @property {string} name
 */

/**
 * @typedef {{
 *   'place-btn-submit': HTMLButtonElement;
 *   'place-btn-secondary': HTMLButtonElement;
 *   'place-title': HTMLInputElement;
 *   'place-x': HTMLInputElement;
 *   'place-y': HTMLInputElement;
 *   'place-z': HTMLInputElement;
 *   'place-biome': HTMLSelectElement;
 * }} PlaceFormControls
 */

/**
 * @param {string} biomeId
 * @param {string} selector
 * @param {Biomes} biomes
 * @returns {void}
 */
export function updateBiomeIcon(biomeId, selector, biomes) {
  const biome = biomes[biomeId];
  /** @type {HTMLElement} */
  const biomeIcon = assertExists(document.querySelector(selector));
  biomeIcon.style.backgroundPosition = biome.icon;
  biomeIcon.title = biome.name;
}

export default class PlaceUI extends EventTarget {
  /** @type {HTMLFormElement} */
  form;
  /** @type {PlaceFormControls} */
  controls;
  /** @type {HTMLHeadingElement} */
  title;
  /** @type {HTMLButtonElement} */
  submitBtn;
  /** @type {HTMLButtonElement} */
  secondBtn;
  /** @type {'add' | 'edit'} */
  mode;
  /** @type {Biomes} */
  biomes;

  /**
   * @param {HTMLFormElement} form
   * @param {Biomes} biomes
   */
  constructor(form, biomes) {
    super();
    this.form = form;
    this.controls = createFormControls(this.form, {
      'place-btn-submit': HTMLButtonElement,
      'place-btn-secondary': HTMLButtonElement,
      'place-title': HTMLInputElement,
      'place-x': HTMLInputElement,
      'place-y': HTMLInputElement,
      'place-z': HTMLInputElement,
      'place-biome': HTMLSelectElement,
    });
    this.title = assertExists(this.form.querySelector('h3'));
    this.submitBtn = this.controls['place-btn-submit'];
    this.secondBtn = this.controls['place-btn-secondary'];
    this.mode = 'add';
    this.biomes = biomes;

    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      const place = getPlace(this.controls);
      const index =
        this.mode === 'edit'
          ? Number(assertExists(this.form.dataset.index))
          : undefined;
      /** @type {{place: Place, index?: number}} */
      const detail = {place, index};
      const placeFormEvent = new CustomEvent(this.mode, {detail});
      this.dispatchEvent(placeFormEvent);
      this.renderAdd();
    });

    this.secondBtn.addEventListener('click', () => {
      if (this.mode === 'add') {
        this.form.reset();
      } else {
        this.renderAdd();
      }
    });
  }

  /** @returns {void} */
  renderAdd() {
    this.mode = 'add';
    delete this.form.dataset.index;
    this.form.reset();
    this.title.textContent = 'Add New Place';

    this.submitBtn.textContent = 'Add';
    this.secondBtn.textContent = 'Clear';
  }

  /**
   * @param {Place} place
   * @param {number} index
   * @returns {void}
   */
  renderEdit(place, index) {
    this.mode = 'edit';
    this.form.dataset.index = `${index}`;
    this.title.textContent = 'Edit Place';

    this.controls['place-title'].value = place.title;

    const [x, y, z] = parseXYZ(place.xyz);
    this.controls['place-x'].value = x;
    this.controls['place-y'].value = y;
    this.controls['place-z'].value = z;

    const biomeName = this.biomes[place.biome].id;
    const biomeOption = assertExists(
      this.controls['place-biome'].namedItem(biomeName),
    );
    biomeOption.selected = true;
    updateBiomeIcon(place.biome, '#biome-select-icon', this.biomes);

    this.submitBtn.textContent = 'Save';
    this.secondBtn.textContent = 'Cancel';

    this.title.scrollIntoView({block: 'start', behavior: 'smooth'});
    this.controls['place-title'].focus();
  }
}

/**
 * @param {PlaceFormControls} controls
 * @returns {Place}
 */
function getPlace(controls) {
  const y = controls['place-y'].value || '~';
  return {
    title: controls['place-title'].value,
    xyz: `${controls['place-x'].value} ${y} ${controls['place-z'].value}`,
    biome: controls['place-biome'].value,
  };
}

/**
 * @param {string} xyz
 * @returns {string[]}
 */
function parseXYZ(xyz) {
  return xyz.split(' ').map((x) => (x !== '~' ? x : ''));
}
