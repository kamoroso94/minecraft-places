import {assertExists, assertInstance} from './asserts.js';
import {createIconButton, createBiomeTag} from './dom-util.js';
import {createDefaultPlaces, upgradePlaces} from './upgrade-places.js';

/**
 * @import JsonStorage from './JsonStorage.js';
 * @import PlaceUI, {Biomes, Place} from './PlaceUI.js';
 * @import {PlacesSnapshot} from './upgrade-places.js';
 */

export default class Places {
  /** @type {HTMLElement} */
  container;
  /** @type {PlaceUI} */
  placeUI;
  /** @type {Biomes} */
  biomes;
  /** @type {JsonStorage<{places: PlacesSnapshot | Place[]}>} */
  storage;

  /** @type {(event: Event) => void} */
  moveUp;
  /** @type {(event: Event) => void} */
  moveDown;
  /** @type {(event: Event) => void} */
  edit;
  /** @type {(event: Event) => void} */
  remove;

  /**
   * @param {HTMLElement} container
   * @param {PlaceUI} placeUI
   * @param {Biomes} biomes
   * @param {JsonStorage<{places: PlacesSnapshot | Place[]}>} storage
   */
  constructor(container, placeUI, biomes, storage) {
    this.container = container;
    this.placeUI = placeUI;
    this.biomes = biomes;
    this.storage = storage;

    let data = storage.get('places') ?? createDefaultPlaces();
    if (Array.isArray(data)) data = {places: data, version: ''};

    this.cache = upgradePlaces(data);

    placeUI.addEventListener('add', (event) => {
      const {place} = /** @type {CustomEvent<{place: Place}>} */ (event).detail;
      this.add(place);
    });
    placeUI.addEventListener('edit', (event) => {
      const {place, index} =
        /** @type {CustomEvent<{place: Place, index: number}>} */ (event)
          .detail;
      this.replace(index, place);
    });

    this.moveUp = (event) => {
      const button = assertInstance(event.target, HTMLButtonElement);
      const row = button.closest('tr');
      const rowAbove = row?.previousElementSibling;
      if (!rowAbove) return;

      const index = row.rowIndex - 1;
      arraySwap(index, index - 1, this.cache.places);
      this.storage.set('places', this.cache);
      rowAbove.before(row);
    };
    this.moveDown = (event) => {
      const button = assertInstance(event.target, HTMLButtonElement);
      const row = button.closest('tr');
      const rowBelow = row?.nextElementSibling;
      if (!rowBelow) return;

      const index = row.rowIndex - 1;
      arraySwap(index, index + 1, this.cache.places);
      this.storage.set('places', this.cache);
      rowBelow.after(row);
    };
    this.edit = (event) => {
      const button = assertInstance(event.target, HTMLButtonElement);
      const row = button.closest('tr');
      if (!row) return;

      const index = row.rowIndex - 1;
      this.placeUI.renderEdit(this.cache.places[index], index);
    };
    this.remove = (event) => {
      const button = assertInstance(event.target, HTMLButtonElement);
      const row = button.closest('tr');
      if (!row) return;

      const index = row.rowIndex - 1;
      this.cache.places.splice(index, 1);
      this.storage.set('places', this.cache);
      row.remove();

      if (this.container.childElementCount === 0) {
        this.container.append(createEmptyPlace());
      }
    };
  }

  /** @returns {void} */
  refresh() {
    this.storage.set('places', this.cache);

    const content = !this.isEmpty() ? renderPlaces(this) : createEmptyPlace();
    this.container.replaceChildren(content);
  }

  /**
   * @param {Place} place
   * @returns {void}
   */
  add(place) {
    this.cache.places.push(place);
    this.storage.set('places', this.cache);

    const firstRow = this.container.firstElementChild;
    if (firstRow instanceof HTMLTableRowElement && firstRow.dataset.empty) {
      this.container.replaceChildren();
    }
    this.container.append(renderPlace(this.size() - 1, this));
  }

  /**
   * @param {number} index
   * @param {Place} place
   * @returns {void}
   */
  replace(index, place) {
    this.cache.places[index] = place;
    this.storage.set('places', this.cache);
    const placeRow = renderPlace(index, this);
    this.container.children[index].replaceWith(placeRow);
  }

  /** @returns {boolean} */
  isEmpty() {
    return this.cache.places.length === 0;
  }

  /** @returns {void} */
  clear() {
    this.cache.places = [];
    this.refresh();
  }

  /**
   * @param {number} index
   * @returns {Place}
   */
  item(index) {
    return this.cache.places[index];
  }

  /** @returns {number} */
  size() {
    return this.cache.places.length;
  }
}

/** @returns {HTMLTableRowElement} */
function createEmptyPlace() {
  const row = document.createElement('tr');
  const empty = row.insertCell();
  empty.setAttribute('colspan', '4');
  empty.classList.add('text-muted');
  empty.dataset.empty = 'true';
  empty.append('No places yet.');
  return row;
}

/**
 * @param {Places} places
 * @returns {DocumentFragment}
 */
function renderPlaces(places) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < places.size(); i++) {
    frag.append(renderPlace(i, places));
  }
  return frag;
}

/**
 * @param {number} index
 * @param {Places} places
 * @returns {HTMLTableRowElement}
 */
function renderPlace(index, places) {
  const place = places.item(index);
  const row = document.createElement('tr');
  const title = document.createElement('th');
  title.setAttribute('scope', 'row');
  title.append(place.title);
  row.append(title);
  row.insertCell().append(place.xyz);
  row.insertCell().append(createBiomeTag(places.biomes[place.biome]));
  row.insertCell().append(createOptions(index, places));
  return row;
}

/**
 * @param {number} index
 * @param {Places} places
 * @returns {HTMLDivElement}
 */
function createOptions(index, places) {
  const place = places.item(index);

  const group = document.createElement('div');
  group.classList.add('btn-group');

  const upButton = createIconButton('chevron-up');
  upButton.title = 'Move up';
  upButton.addEventListener('click', places.moveUp);
  const downButton = createIconButton('chevron-down');
  downButton.title = 'Move down';
  downButton.addEventListener('click', places.moveDown);
  const copyButton = createIconButton('copy');
  copyButton.dataset.clipboardText = place.xyz;
  copyButton.title = 'Copy';
  const editButton = createIconButton('edit');
  editButton.title = 'Edit';
  editButton.addEventListener('click', places.edit);
  const deleteButton = createIconButton('trash', 'danger');
  deleteButton.title = 'Delete';
  deleteButton.addEventListener('click', places.remove);
  group.append(upButton, downButton, copyButton, editButton, deleteButton);

  return group;
}

/**
 * @template T
 * @param {number} i
 * @param {number} j
 * @param {T[]} array
 * @returns {void}
 */
function arraySwap(i, j, array) {
  const temp = array[i];
  array[i] = array[j];
  array[j] = temp;
}
