# Third-party content notices

## Tatoeba Mandarin–English sentence pairs

`data/corpus-examples.json` contains 2,757 unique selected Mandarin–English
sentence pairs from two distributions of the Tatoeba Project.

- Sources:
  - ManyThings filtered export: <https://www.manythings.org/anki/>, snapshot
    2026-02-13
  - OPUS Tatoeba v2026-07-08:
    <https://opus.nlpl.eu/datasets/Tatoeba>
- License: Creative Commons Attribution 2.0 France
- General attribution: Tatoeba contributors, ManyThings, and OPUS

Each imported example retains source-specific attribution. ManyThings rows keep
their Tatoeba sentence IDs and contributor names; OPUS rows keep the aligned-pair
position and corpus release. Chinese sentences were converted to simplified
characters with `opencc-js`; displayed pinyin was generated with `pinyin-pro`.
Imported examples are marked `corpus-draft` and must not be represented as
teacher-verified content.

The Tatoeba corpus can contain errors. The import script therefore rejects
unusually long, unsafe, or ambiguous matches and gives existing CFZ editorial
examples priority over corpus examples.
