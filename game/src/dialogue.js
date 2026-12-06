// Every line of dialogue in the game, picked by story stage and by what the player
// just did. Ibu Sari remembers: what she says depends on how far the puzzle has gone,
// and the cat's hint only makes sense once the clue has been heard.
import { STAGE } from './config.js';

export const LINES = {
  intro: {
    speaker: 'Raka',
    text: 'Senja di warung ini selalu wangi kopi… tapi ada surat yang harus kusampaikan.',
  },
  sariFirst: {
    speaker: 'Ibu Sari',
    text: 'Raka, nak… resep kopi almarhum suamiku hilang. Kuncinya ada di tempat musik beristirahat.',
  },
  sariClue: {
    speaker: 'Ibu Sari',
    text: 'Cari di tempat musik beristirahat, nak. Radio tua itu menyimpan lebih dari lagu.',
  },
  sariKey: {
    speaker: 'Ibu Sari',
    text: 'Kunci kuningan itu! Peti kayu di pojok pasti menyimpan resepnya. Cepat, nak.',
  },
  sariRecipe: {
    speaker: 'Ibu Sari',
    text: 'Itu… halaman resepnya! Biar ibu seduh Kopi Senja-nya sekarang juga.',
  },
  sariDone: {
    speaker: 'Ibu Sari',
    text: 'Kopi Senja ini untukmu, Raka. Suamiku pasti senang ada yang mengingat resepnya.',
  },
  letterRead: {
    speaker: 'Ibu Sari',
    text: 'Surat ini… dari anakku di kota. Terima kasih sudah mengantarnya, nak.',
  },
  radioQuiet: {
    speaker: 'Raka',
    text: 'Radio tua itu diam. Mungkin Ibu Sari tahu kenapa ia tak lagi bersuara.',
  },
  radioKey: {
    speaker: 'Raka',
    text: 'Di balik radio… Kunci Kuningan! Pasti ini kunci peti kayu itu.',
  },
  radioSong: {
    speaker: 'Radio Tua',
    text: 'Kresek… kresek… lalu sebuah lagu lama mengalun pelan dari radio itu.',
  },
  chestLocked: {
    speaker: 'Raka',
    text: 'Peti kayu itu terkunci rapat. Butuh kunci kuningan untuk membukanya.',
  },
  chestOpen: {
    speaker: 'Raka',
    text: 'Kunci berputar… di dalam peti: Halaman Resep kopi suami Ibu Sari!',
  },
  chestEmpty: {
    speaker: 'Raka',
    text: 'Peti itu kini kosong, hanya bau kayu tua dan kenangan.',
  },
  catPet: {
    speaker: 'Mochi',
    text: 'Mochi mengeong pelan, lalu menggosokkan kepalanya ke tanganmu. Meong.',
  },
  catHint: {
    speaker: 'Mochi',
    text: 'Mochi menatap radio tua itu, lalu kembali menatapmu. Seolah berkata: di sana.',
  },
  catCoin: {
    speaker: 'Mochi',
    text: 'Mochi menjilat koin tembaga itu, lalu mendengkur puas di atas konter.',
  },
  catDone: {
    speaker: 'Mochi',
    text: 'Mochi melompat ke pangkuan Ibu Sari, mendengkur diiringi aroma Kopi Senja.',
  },
  coinSari: {
    speaker: 'Ibu Sari',
    text: 'Simpan saja koinmu, nak. Kopi di warung ini dibayar dengan cerita, bukan uang.',
  },
  keySari: {
    speaker: 'Ibu Sari',
    text: 'Kunci itu membuka peti di pojok, nak. Resepnya ada di dalam.',
  },
  wrongUse: {
    speaker: 'Raka',
    text: 'Benda ini sepertinya tidak cocok dipakai di sana.',
  },
  ending: {
    speaker: 'Ibu Sari',
    text: 'Kopi Senja terseduh. Warung ini kembali bernyanyi — terima kasih, Raka.',
  },
};

/**
 * The line shown when Raka simply walks up to a hotspot with nothing selected.
 * The cat and the radio answer differently once the clue has been heard.
 */
export function lineForHotspot(id, stage) {
  if (id === 'sari') {
    if (stage === STAGE.NEW) return LINES.sariFirst;
    if (stage === STAGE.CLUE) return LINES.sariClue;
    if (stage === STAGE.KEY) return LINES.sariKey;
    if (stage === STAGE.RECIPE) return LINES.sariRecipe;
    return LINES.sariDone;
  }
  if (id === 'radio') {
    if (stage === STAGE.NEW) return LINES.radioQuiet;
    if (stage >= STAGE.KEY) return LINES.radioSong;
    return LINES.radioKey;
  }
  if (id === 'chest') {
    if (stage === STAGE.KEY) return LINES.chestOpen;
    if (stage >= STAGE.RECIPE) return LINES.chestEmpty;
    return LINES.chestLocked;
  }
  if (id === 'cat') {
    if (stage === STAGE.DONE) return LINES.catDone;
    if (stage === STAGE.CLUE) return LINES.catHint;
    return LINES.catPet;
  }
  return LINES.intro;
}
