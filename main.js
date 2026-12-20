import JsonStorage from './JsonStorage.js';
import Places from './Places.js';
import PlaceUI from './PlaceUI.js';
import {assertExists, assertInstance, assertPrimitive} from './asserts.js';
import {loadJSON, downloadJSON, createUploader} from './file-io.js';
import {upgradePlaces} from './upgrade-places.js';
import {
  initImportModal,
  initResetModal,
  initUpdateModal,
} from './init-modals.js';

/**
 * @import {Biomes, Place} from './PlaceUI.js';
 * @import {PlacesDatastore} from './init-modals.js';
 * @import {PlacesSnapshot} from './upgrade-places.js';
 */

window.addEventListener('DOMContentLoaded', async () => {
  /**
   * @type {JsonStorage<PlacesDatastore & {places: PlacesSnapshot | Place[]}>}
   */
  const storage = new JsonStorage();
  const biomes = /** @type {Biomes} */ (await loadJSON('biomes.json'));
  const biomeSelect = createBiomeSelect(biomes);
  assertExists(document.getElementById('place-biome')).replaceWith(biomeSelect);

  updateBiomeIcon(biomeSelect.value, '#biome-select-icon', biomes);
  biomeSelect.addEventListener('change', () => {
    updateBiomeIcon(biomeSelect.value, '#biome-select-icon', biomes);
  });

  const container = assertExists(document.getElementById('places-container'));
  const placeUI = new PlaceUI(
    assertExists(document.querySelector('form')),
    biomes,
  );
  placeUI.form.addEventListener('reset', () => {
    updateBiomeIcon('', '#biome-select-icon', biomes);
  });
  const places = new Places(container, placeUI, biomes, storage);
  places.refresh();

  // @ts-ignore: ClipboardJS
  new ClipboardJS('#places-container .btn[data-clipboard-text]');

  const uploader = createUploader('#places-uploader', (event) => {
    const fileReader = assertInstance(event.target, FileReader);
    /** @type {PlacesSnapshot | Place[]} */
    let data = JSON.parse(assertPrimitive(fileReader.result, 'string'));
    if (Array.isArray(data)) data = {places: data, version: ''};

    places.cache = upgradePlaces(data);
    places.refresh();
  });

  const exportButton = assertExists(document.getElementById('export'));
  exportButton.addEventListener('click', () => {
    // TODO(kamoroso94): wait for `window.showSaveFilePicker` support
    downloadJSON(places.cache, 'places.json');
  });

  const placesUiFieldset = assertExists(placeUI.form.querySelector('fieldset'));
  placesUiFieldset.disabled = false;

  initImportModal('import-modal', places, uploader);
  initResetModal('reset-modal', places);
  initUpdateModal('update-modal', storage);
});

/**
 * @param {Biomes} biomes
 * @returns {HTMLSelectElement}
 */
function createBiomeSelect(biomes) {
  const select = document.createElement('select');
  select.classList.add('custom-select');
  select.id = 'place-biome';

  Object.entries(biomes)
    .sort(([, {name: a}], [, {name: b}]) => a.localeCompare(b))
    .forEach(([index, {id, name}]) => {
      const option = document.createElement('option');
      option.setAttribute('name', id);
      option.setAttribute('value', index);
      option.append(name);
      select.add(option);
    });

  const unknownOption = /** @type {HTMLOptionElement} */ (
    select.namedItem('unknown')
  );
  unknownOption.selected = true;
  select.prepend(unknownOption);

  return select;
}

/**
 * @param {string} biomeId
 * @param {string} selector
 * @param {Biomes} biomes
 * @returns {void}
 */
function updateBiomeIcon(biomeId, selector, biomes) {
  const biome = biomes[biomeId];
  /** @type {HTMLElement} */
  const biomeIcon = assertExists(document.querySelector(selector));
  biomeIcon.style.backgroundPosition = biome.icon;
  biomeIcon.title = biome.name;
}
