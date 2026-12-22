# oni-ocfl

A Node.js library for preparing language data collections as [RO-Crate](https://www.researchobject.org/ro-crate/) directories. It is used in corpus-tools at [LDaCA](https://www.ldaca.edu.au/): a corpus-tool builds one or more RO-Crates (a collection, and optionally its member objects) with stable ARCP identifiers, and this library writes each one out as a plain RO-Crate directory, ready for an Oni ingest script.

Version 2 no longer writes an [OCFL](https://ocfl.io/) repository (see [issue 12](https://github.com/Language-Research-Technology/oni-ocfl/issues/12)). Code written for version 1 keeps working: `addToRepo()` is an alias of `writeCrate()`, and `-r, --repo-path` is an alias of `-o, --output-dir`.

## Installation

This library is used as a GitHub dependency (not published to npm):

```json
"oni-ocfl": "github:Language-Research-Technology/oni-ocfl#2.0.0"
```

In your `package.json`:

```json
{
  "dependencies": {
    "oni-ocfl": "github:Language-Research-Technology/oni-ocfl#2.0.0"
  }
}
```

Then run:

```bash
npm install
```

## Usage

```js
const { Collector, generateArcpId, Provenance } = require('oni-ocfl');
```

## Modules

### `Collector`

The main class for building RO-Crate directories for a collection. It creates `CollectionObject` instances and writes each one to its own directory under the output directory.

```js
const collector = new Collector({
  outputDir: './output',
  namespace: 'my-collection',
  dataDir: './data',
  templateCrateDir: './template'
});

await collector.connect(); // Makes sure the output directory exists
```

You can also use the static factory method:

```js
const collector = await Collector.create({ outputDir: './output', namespace: 'my-collection' });
```

#### Output

Each object is written to `<outputDir>/<directory named after its @id>`: the `@id` with every run of characters other than letters, digits, `.`, `_` and `-` replaced by `_`. For example `arcp://name,my-collection/item/1` is written to `output/arcp_name_my-collection_item_1/`:

```
output/
  arcp_name_my-collection/            the collection
    ro-crate-metadata.json
    ro-crate-preview.html
  arcp_name_my-collection_item_1/     a member object, with its files
    ro-crate-metadata.json
    ro-crate-preview.html
    audio.wav
```

Writing an object again replaces its directory. Two different `@id`s that would get the same directory name are an error. `collector.outputPathFor(id)` gives the directory for an `@id`.

#### `collector.newObject(cratePath, crate?)`

Creates a new `CollectionObject`. Pass a directory path to load the RO-Crate metadata from disk, or pass the crate directly: an `ROCrate` instance, or a plain JSON-LD object (`{"@context": ..., "@graph": [...]}`). A crate made with a different copy of the `ro-crate` library than this one is converted, so validation works. The directory path is still where files named in the crate are copied from:

```js
// Load from disk
const obj = collector.newObject('./path/to/crate-dir');

// Pass an ROCrate instance directly
const { ROCrate } = require('ro-crate');
const crate = new ROCrate(myJson, { alwaysAsArray: true, resolveLinks: true });
const obj = collector.newObject('./path/to/crate-dir', crate);
```

#### `CollectionObject`

Represents a single RO-Crate being built. Key methods:

- **`mintArcpId(paths, id?)`** — Assigns an ARCP identifier to the root dataset (see `generateArcpId` below).
- **`importFile(source, target, entityProps?)`** — Queues a local file or directory to be copied into the crate directory as `target`.
- **`addFile(entity, srcDir, filePath?, addToRootHasPart?)`** — Copies a file into the temp directory and adds it to the crate.
- **`writeCrate(ignoreFilesInCrate?, files?)`** — Validates the crate and writes it, with all its files, to its RO-Crate directory. Returns the directory's path (also in `obj.outputPath`). Every `File` entity with a relative `@id` that wasn't queued with `importFile` is copied from the data directory. Throws if the crate isn't valid.
- **`addToRepo(...)`** — Deprecated alias of `writeCrate`.

```js
const obj = collector.newObject(collector.templateCrateDir);
obj.mintArcpId(['corpus', 'my-dataset']);

obj.crate.rootDataset.name = 'My Dataset';
obj.crate.rootDataset.description = 'A language corpus';
obj.crate.rootDataset.datePublished = '2024';
obj.crate.rootDataset.license = 'cc-by-4.0';

await obj.writeCrate();
```

To write a collection and its member objects, make and write one `CollectionObject` for each.

### `generateArcpId(namespace, paths)`

Generates an [ARCP](https://www.iana.org/assignments/uri-schemes/prov/arcp) URI used as the `@id` of an RO-Crate root dataset. ARCP URIs provide stable, namespace-scoped identifiers for objects in a collection.

```js
const { generateArcpId } = require('oni-ocfl');

const id = generateArcpId('my-collection', ['corpus', 'dataset-1']);
// => 'arcp://name,my-collection/corpus/dataset-1'
```

### `Provenance`

Records software provenance in the RO-Crate by adding a `SoftwareSourceCode` entity and a `CreateAction` entity. It reads metadata from the calling package's `package.json` (which must have `repository.url` and `description` fields).

```js
const { Provenance } = require('oni-ocfl');

const prov = new Provenance({
  name: 'my-corpus-tool',
  description: 'Tool for ingesting my corpus',
  repository: { url: 'https://github.com/my-org/my-corpus-tool' }
});
// prov.scriptTool  — SoftwareSourceCode entity added to the crate
// prov.createAction — CreateAction entity added to the crate
```

`Provenance` is instantiated automatically by `Collector` using the main process `package.json`. The entities are injected into every crate written by `writeCrate()`.

## CLI Options

`Collector` integrates with [Commander](https://github.com/tj/commander.js) and accepts command-line arguments that override constructor options:

| Flag | Description |
|------|-------------|
| `-o, --output-dir` | Directory to write the RO-Crate directories to (default `./output`) |
| `-r, --repo-path` | Deprecated: same as `--output-dir` |
| `-n, --repo-name`, `-z, --repo-scratch` | Ignored (accepted so version 1 scripts still run) |
| `-s, --namespace` | Namespace for ARCP IDs |
| `-d, --data-dir` | Directory of data files |
| `-t, --template` | RO-Crate directory to use as base template |
| `-p, --temp-path` | Temporary directory path |
| `--vx, --validate-with-excel` | Excel file for crate validation |
| `--vm, --validate-with-mode` | Path or URL to an RO-Crate mode file for validation |
| `-D, --debug` | Enable debug mode |

## Tests

### Run all tests

```bash
npm test
```

### Run a single test file

Select a `*.spec.js` file in VS Code and use:

```
Current file run all tests
```

## Docs

[docs](./docs.md)

