# collection-prep

A Node.js library for preparing language data collections as [RO-Crate](https://www.researchobject.org/ro-crate/) directories. It is used in corpus-tools at [LDaCA](https://www.ldaca.edu.au/): a corpus-tool builds one or more RO-Crates (a collection, and optionally its member objects) with stable ARCP identifiers, and this library validates each one and writes it out as a plain RO-Crate directory, with its files and an HTML preview, ready for an Oni ingest script.

collection-prep replaces [oni-ocfl](https://github.com/Language-Research-Technology/oni-ocfl). It has the same interface, so corpus-tools can move over one at a time: see [Moving from oni-ocfl](#moving-from-oni-ocfl).

## Installation

This library is used as a GitHub dependency (it is not published to npm). In your `package.json`:

```json
{
  "dependencies": {
    "collection-prep": "github:Language-Research-Technology/collection-prep#2.0.0"
  }
}
```

Then run:

```bash
npm install
```

## Usage

```js
const { Collector, generateArcpId, Provenance } = require('collection-prep');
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

The preview, `ro-crate-preview.html`, is made by [ro-crate-static-site](https://github.com/crate-works/ro-crate-static-site).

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

- **`mintArcpId(paths, id?)`**: assigns an ARCP identifier to the root dataset (see `generateArcpId` below).
- **`importFile(source, target, entityProps?)`**: queues a local file or directory to be copied into the crate directory as `target`.
- **`addFile(entity, srcDir, filePath?, addToRootHasPart?)`**: copies a file into the temp directory and adds it to the crate.
- **`writeCrate(ignoreFilesInCrate?, files?)`**: validates the crate and writes it, with all its files, to its RO-Crate directory. Returns the directory's path (also in `obj.outputPath`). Every `File` entity with a relative `@id` that wasn't queued with `importFile` is copied from the data directory. Throws if the crate isn't valid.
- **`addToRepo(...)`**: deprecated alias of `writeCrate`, kept for code written for oni-ocfl.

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
const { generateArcpId } = require('collection-prep');

const id = generateArcpId('my-collection', ['corpus', 'dataset-1']);
// => 'arcp://name,my-collection/corpus/dataset-1'
```

### `Provenance`

Records software provenance in the RO-Crate by adding a `SoftwareSourceCode` entity and a `CreateAction` entity. It reads metadata from the calling package's `package.json` (which must have `repository.url` and `description` fields).

```js
const { Provenance } = require('collection-prep');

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
| `-s, --namespace` | Namespace for ARCP IDs |
| `-d, --data-dir` | Directory of data files |
| `-t, --template` | RO-Crate directory to use as base template |
| `-c, --collection-name` | Name of the collection, if it is not in the template |
| `-x, --excel` | Excel file |
| `-p, --temp-path` | Temporary directory path |
| `-m, --multiple` | Output multiple objects rather than a single object |
| `--vx, --validate-with-excel` | Excel file for crate validation |
| `--vm, --validate-with-mode` | Path or URL to an RO-Crate mode file for validation |
| `--sf` | Run Siegfried on the files in the crate and write its output to a file in the data directory |
| `-D, --debug` | Enable debug mode |
| `-r, --repo-path` | Deprecated: same as `--output-dir` |
| `-n, --repo-name`, `-z, --repo-scratch` | Ignored |

The last three are accepted so that scripts written for oni-ocfl still run.

## Moving from oni-ocfl

collection-prep 2.0.0 is oni-ocfl 2.0.0 under a new name: the same classes, methods and command-line options. To move a corpus-tool over:

1. In its `package.json`, replace the `oni-ocfl` dependency with `"collection-prep": "github:Language-Research-Technology/collection-prep#2.0.0"`, and run `npm install`.
2. Change `require('oni-ocfl')` to `require('collection-prep')`.

If the tool used oni-ocfl 1.x, also:

- Look for its output in the output directory (`-o`), where each object is written as a plain RO-Crate directory (see [Output](#output)), and point whatever reads it there.
- Optionally, rename `addToRepo()` to `writeCrate()` and `-r, --repo-path` to `-o, --output-dir`. The old names still work.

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
