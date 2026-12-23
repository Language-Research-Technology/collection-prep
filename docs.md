## Classes

<dl>
<dt><a href="#CollectionObject">CollectionObject</a></dt>
<dd></dd>
<dt><a href="#Provenance">Provenance</a></dt>
<dd><p>The provenance of a crate, as RO-Crate describes it: a CreateAction whose result is the crate's metadata file,
whose instrument is the tool (a SoftwareSourceCode) that made it, and whose object is what the tool read.</p></dd>
<dt><a href="#CollectionObject">CollectionObject</a></dt>
<dd></dd>
<dt><a href="#Provenance">Provenance</a></dt>
<dd><p>The provenance of a crate, as RO-Crate describes it: a CreateAction whose result is the crate's metadata file,
whose instrument is the tool (a SoftwareSourceCode) that made it, and whose object is what the tool read.</p></dd>
</dl>

## Functions

<dl>
<dt><a href="#asROCrate">asROCrate()</a></dt>
<dd><p>Use an ROCrate instance of this library's ro-crate as is; convert anything else (a plain JSON-LD object, or
a crate made with another copy of the ro-crate library, which fails <code>instanceof ROCrate</code> in the validator).</p></dd>
<dt><a href="#validateWithExcel">validateWithExcel(excelFile, roc)</a></dt>
<dd></dd>
<dt><a href="#validateWithMode">validateWithMode(modeFile, roc)</a></dt>
<dd></dd>
<dt><a href="#webUrl">webUrl()</a></dt>
<dd><p>A repository URL as a web page: &quot;git+https://github.com/org/repo.git&quot; and &quot;git@github.com:org/repo.git&quot;
become &quot;https://github.com/org/repo&quot;</p></dd>
<dt><a href="#gitState">gitState()</a> ⇒ <code>Object</code> | <code>undefined</code></dt>
<dd><p>The git commit of the code in dir, and whether it has uncommitted changes, or undefined if it isn't in git</p></dd>
<dt><a href="#asROCrate">asROCrate()</a></dt>
<dd><p>Use an ROCrate instance of this library's ro-crate as is; convert anything else (a plain JSON-LD object, or
a crate made with another copy of the ro-crate library, which fails <code>instanceof ROCrate</code> in the validator).</p></dd>
<dt><a href="#validateWithExcel">validateWithExcel(excelFile, roc)</a></dt>
<dd></dd>
<dt><a href="#validateWithMode">validateWithMode(modeFile, roc)</a></dt>
<dd></dd>
<dt><a href="#webUrl">webUrl()</a></dt>
<dd><p>A repository URL as a web page: &quot;git+https://github.com/org/repo.git&quot; and &quot;git@github.com:org/repo.git&quot;
become &quot;https://github.com/org/repo&quot;</p></dd>
<dt><a href="#gitState">gitState()</a> ⇒ <code>Object</code> | <code>undefined</code></dt>
<dd><p>The git commit of the code in dir, and whether it has uncommitted changes, or undefined if it isn't in git</p></dd>
</dl>

<a name="CollectionObject"></a>

## CollectionObject
**Kind**: global class  

* [CollectionObject](#CollectionObject)
    * [new CollectionObject(parent, crateDir)](#new_CollectionObject_new)
    * [new CollectionObject(parent, crateDir)](#new_CollectionObject_new)
    * [.importFile(source, target, entityProps)](#CollectionObject+importFile)
    * [.writeFile(f, data)](#CollectionObject+writeFile)
    * [.readFile()](#CollectionObject+readFile)
    * [._processFiles()](#CollectionObject+_processFiles)
    * [.writeCrate([ignoreFilesInCrate], [files])](#CollectionObject+writeCrate) ⇒ <code>Promise.&lt;string&gt;</code>
    * ~~[.addToRepo()](#CollectionObject+addToRepo)~~
    * [.importFile(source, target, entityProps)](#CollectionObject+importFile)
    * [.writeFile(f, data)](#CollectionObject+writeFile)
    * [.readFile()](#CollectionObject+readFile)
    * [._processFiles()](#CollectionObject+_processFiles)
    * [.writeCrate([ignoreFilesInCrate], [files])](#CollectionObject+writeCrate) ⇒ <code>Promise.&lt;string&gt;</code>
    * ~~[.addToRepo()](#CollectionObject+addToRepo)~~

<a name="new_CollectionObject_new"></a>

### new CollectionObject(parent, crateDir)

| Param | Type |
| --- | --- |
| parent | <code>Collector</code> | 
| crateDir | <code>string</code> | 

<a name="new_CollectionObject_new"></a>

### new CollectionObject(parent, crateDir)

| Param | Type |
| --- | --- |
| parent | <code>Collector</code> | 
| crateDir | <code>string</code> | 

<a name="CollectionObject+importFile"></a>

### collectionObject.importFile(source, target, entityProps)
<p>Add a file or directory in the local file system to the queue to be copied into the RO-Crate directory.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type | Description |
| --- | --- | --- |
| source | <code>string</code> |  |
| target | <code>string</code> |  |
| entityProps | <code>object</code> | <p>If specified, a file entity will be created and added to the crate.</p> |

<a name="CollectionObject+writeFile"></a>

### collectionObject.writeFile(f, data)
<p>Write data into a file in the temp dir and add it to the crate</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type |
| --- | --- |
| f | <code>\*</code> | 
| data | <code>\*</code> | 

<a name="CollectionObject+readFile"></a>

### collectionObject.readFile()
<p>The text of a file in this object's crate, from wherever it will be copied from, or undefined.
Used by the preview to show CSV files as tables.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+_processFiles"></a>

### collectionObject.\_processFiles()
<p>Iterate through all the entities in the crate with type File and ensure that the file is imported.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+writeCrate"></a>

### collectionObject.writeCrate([ignoreFilesInCrate], [files]) ⇒ <code>Promise.&lt;string&gt;</code>
<p>Validate the crate and write it out as a plain RO-Crate directory: ro-crate-metadata.json,
ro-crate-preview.html and all the files, in a directory named after the crate's @id under the
collector's output directory (see Collector.outputPathFor). If that directory already exists it is
replaced, so files dropped from the crate don't linger.
By default, all the files defined in the File entities in the crate are copied in automatically.
To avoid that set ignoreFilesInCrate to true, for example, during testing.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
**Returns**: <code>Promise.&lt;string&gt;</code> - <p>the path of the RO-Crate directory written</p>  

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| [ignoreFilesInCrate] | <code>boolean</code> | <code>false</code> | <p>if true then existing File entities in the crate will not be automatically copied, and ROCrate validator will not be validating against the files.</p> |
| [files] | <code>Array.&lt;Array.&lt;string&gt;&gt;</code> |  | <p>If specified, each file in the array of tuple [source,destination][] will be copied in, in addition the to the already existing files added using importFile() method. This is the same as calling importFile() on each of the tuple prior.</p> |

<a name="CollectionObject+addToRepo"></a>

### ~~collectionObject.addToRepo()~~
***Use [writeCrate](writeCrate). Kept so corpus-tools written for oni-ocfl keep working.***

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+importFile"></a>

### collectionObject.importFile(source, target, entityProps)
<p>Add a file or directory in the local file system to the queue to be copied into the RO-Crate directory.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type | Description |
| --- | --- | --- |
| source | <code>string</code> |  |
| target | <code>string</code> |  |
| entityProps | <code>object</code> | <p>If specified, a file entity will be created and added to the crate.</p> |

<a name="CollectionObject+writeFile"></a>

### collectionObject.writeFile(f, data)
<p>Write data into a file in the temp dir and add it to the crate</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type |
| --- | --- |
| f | <code>\*</code> | 
| data | <code>\*</code> | 

<a name="CollectionObject+readFile"></a>

### collectionObject.readFile()
<p>The text of a file in this object's crate, from wherever it will be copied from, or undefined.
Used by the preview to show CSV files as tables.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+_processFiles"></a>

### collectionObject.\_processFiles()
<p>Iterate through all the entities in the crate with type File and ensure that the file is imported.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+writeCrate"></a>

### collectionObject.writeCrate([ignoreFilesInCrate], [files]) ⇒ <code>Promise.&lt;string&gt;</code>
<p>Validate the crate and write it out as a plain RO-Crate directory: ro-crate-metadata.json,
ro-crate-preview.html and all the files, in a directory named after the crate's @id under the
collector's output directory (see Collector.outputPathFor). If that directory already exists it is
replaced, so files dropped from the crate don't linger.
By default, all the files defined in the File entities in the crate are copied in automatically.
To avoid that set ignoreFilesInCrate to true, for example, during testing.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
**Returns**: <code>Promise.&lt;string&gt;</code> - <p>the path of the RO-Crate directory written</p>  

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| [ignoreFilesInCrate] | <code>boolean</code> | <code>false</code> | <p>if true then existing File entities in the crate will not be automatically copied, and ROCrate validator will not be validating against the files.</p> |
| [files] | <code>Array.&lt;Array.&lt;string&gt;&gt;</code> |  | <p>If specified, each file in the array of tuple [source,destination][] will be copied in, in addition the to the already existing files added using importFile() method. This is the same as calling importFile() on each of the tuple prior.</p> |

<a name="CollectionObject+addToRepo"></a>

### ~~collectionObject.addToRepo()~~
***Use [writeCrate](writeCrate). Kept so corpus-tools written for oni-ocfl keep working.***

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="Provenance"></a>

## Provenance
<p>The provenance of a crate, as RO-Crate describes it: a CreateAction whose result is the crate's metadata file,
whose instrument is the tool (a SoftwareSourceCode) that made it, and whose object is what the tool read.</p>

**Kind**: global class  

* [Provenance](#Provenance)
    * [new Provenance(pkg, [opts])](#new_Provenance_new)
    * [new Provenance(pkg, [opts])](#new_Provenance_new)
    * [.addInput(entity)](#Provenance+addInput)
    * [.entities()](#Provenance+entities)
    * [.addInput(entity)](#Provenance+addInput)
    * [.entities()](#Provenance+entities)

<a name="new_Provenance_new"></a>

### new Provenance(pkg, [opts])

| Param | Type | Description |
| --- | --- | --- |
| pkg | <code>object</code> | <p>the tool's package.json</p> |
| [opts] | <code>object</code> |  |
| [opts.dir] | <code>string</code> | <p>the tool's directory, for its git commit</p> |

<a name="new_Provenance_new"></a>

### new Provenance(pkg, [opts])

| Param | Type | Description |
| --- | --- | --- |
| pkg | <code>object</code> | <p>the tool's package.json</p> |
| [opts] | <code>object</code> |  |
| [opts.dir] | <code>string</code> | <p>the tool's directory, for its git commit</p> |

<a name="Provenance+addInput"></a>

### provenance.addInput(entity)
<p>Record something the tool read to make the crate, as the CreateAction's object</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  

| Param | Type | Description |
| --- | --- | --- |
| entity | <code>object</code> | <p>a reference ({&quot;@id&quot;: ...}), or an entity to put in the crate</p> |

<a name="Provenance+entities"></a>

### provenance.entities()
<p>The entities to put in a crate as it is written, with the CreateAction's endTime set to now</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  
<a name="Provenance+addInput"></a>

### provenance.addInput(entity)
<p>Record something the tool read to make the crate, as the CreateAction's object</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  

| Param | Type | Description |
| --- | --- | --- |
| entity | <code>object</code> | <p>a reference ({&quot;@id&quot;: ...}), or an entity to put in the crate</p> |

<a name="Provenance+entities"></a>

### provenance.entities()
<p>The entities to put in a crate as it is written, with the CreateAction's endTime set to now</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  
<a name="CollectionObject"></a>

## CollectionObject
**Kind**: global class  

* [CollectionObject](#CollectionObject)
    * [new CollectionObject(parent, crateDir)](#new_CollectionObject_new)
    * [new CollectionObject(parent, crateDir)](#new_CollectionObject_new)
    * [.importFile(source, target, entityProps)](#CollectionObject+importFile)
    * [.writeFile(f, data)](#CollectionObject+writeFile)
    * [.readFile()](#CollectionObject+readFile)
    * [._processFiles()](#CollectionObject+_processFiles)
    * [.writeCrate([ignoreFilesInCrate], [files])](#CollectionObject+writeCrate) ⇒ <code>Promise.&lt;string&gt;</code>
    * ~~[.addToRepo()](#CollectionObject+addToRepo)~~
    * [.importFile(source, target, entityProps)](#CollectionObject+importFile)
    * [.writeFile(f, data)](#CollectionObject+writeFile)
    * [.readFile()](#CollectionObject+readFile)
    * [._processFiles()](#CollectionObject+_processFiles)
    * [.writeCrate([ignoreFilesInCrate], [files])](#CollectionObject+writeCrate) ⇒ <code>Promise.&lt;string&gt;</code>
    * ~~[.addToRepo()](#CollectionObject+addToRepo)~~

<a name="new_CollectionObject_new"></a>

### new CollectionObject(parent, crateDir)

| Param | Type |
| --- | --- |
| parent | <code>Collector</code> | 
| crateDir | <code>string</code> | 

<a name="new_CollectionObject_new"></a>

### new CollectionObject(parent, crateDir)

| Param | Type |
| --- | --- |
| parent | <code>Collector</code> | 
| crateDir | <code>string</code> | 

<a name="CollectionObject+importFile"></a>

### collectionObject.importFile(source, target, entityProps)
<p>Add a file or directory in the local file system to the queue to be copied into the RO-Crate directory.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type | Description |
| --- | --- | --- |
| source | <code>string</code> |  |
| target | <code>string</code> |  |
| entityProps | <code>object</code> | <p>If specified, a file entity will be created and added to the crate.</p> |

<a name="CollectionObject+writeFile"></a>

### collectionObject.writeFile(f, data)
<p>Write data into a file in the temp dir and add it to the crate</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type |
| --- | --- |
| f | <code>\*</code> | 
| data | <code>\*</code> | 

<a name="CollectionObject+readFile"></a>

### collectionObject.readFile()
<p>The text of a file in this object's crate, from wherever it will be copied from, or undefined.
Used by the preview to show CSV files as tables.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+_processFiles"></a>

### collectionObject.\_processFiles()
<p>Iterate through all the entities in the crate with type File and ensure that the file is imported.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+writeCrate"></a>

### collectionObject.writeCrate([ignoreFilesInCrate], [files]) ⇒ <code>Promise.&lt;string&gt;</code>
<p>Validate the crate and write it out as a plain RO-Crate directory: ro-crate-metadata.json,
ro-crate-preview.html and all the files, in a directory named after the crate's @id under the
collector's output directory (see Collector.outputPathFor). If that directory already exists it is
replaced, so files dropped from the crate don't linger.
By default, all the files defined in the File entities in the crate are copied in automatically.
To avoid that set ignoreFilesInCrate to true, for example, during testing.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
**Returns**: <code>Promise.&lt;string&gt;</code> - <p>the path of the RO-Crate directory written</p>  

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| [ignoreFilesInCrate] | <code>boolean</code> | <code>false</code> | <p>if true then existing File entities in the crate will not be automatically copied, and ROCrate validator will not be validating against the files.</p> |
| [files] | <code>Array.&lt;Array.&lt;string&gt;&gt;</code> |  | <p>If specified, each file in the array of tuple [source,destination][] will be copied in, in addition the to the already existing files added using importFile() method. This is the same as calling importFile() on each of the tuple prior.</p> |

<a name="CollectionObject+addToRepo"></a>

### ~~collectionObject.addToRepo()~~
***Use [writeCrate](writeCrate). Kept so corpus-tools written for oni-ocfl keep working.***

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+importFile"></a>

### collectionObject.importFile(source, target, entityProps)
<p>Add a file or directory in the local file system to the queue to be copied into the RO-Crate directory.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type | Description |
| --- | --- | --- |
| source | <code>string</code> |  |
| target | <code>string</code> |  |
| entityProps | <code>object</code> | <p>If specified, a file entity will be created and added to the crate.</p> |

<a name="CollectionObject+writeFile"></a>

### collectionObject.writeFile(f, data)
<p>Write data into a file in the temp dir and add it to the crate</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  

| Param | Type |
| --- | --- |
| f | <code>\*</code> | 
| data | <code>\*</code> | 

<a name="CollectionObject+readFile"></a>

### collectionObject.readFile()
<p>The text of a file in this object's crate, from wherever it will be copied from, or undefined.
Used by the preview to show CSV files as tables.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+_processFiles"></a>

### collectionObject.\_processFiles()
<p>Iterate through all the entities in the crate with type File and ensure that the file is imported.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="CollectionObject+writeCrate"></a>

### collectionObject.writeCrate([ignoreFilesInCrate], [files]) ⇒ <code>Promise.&lt;string&gt;</code>
<p>Validate the crate and write it out as a plain RO-Crate directory: ro-crate-metadata.json,
ro-crate-preview.html and all the files, in a directory named after the crate's @id under the
collector's output directory (see Collector.outputPathFor). If that directory already exists it is
replaced, so files dropped from the crate don't linger.
By default, all the files defined in the File entities in the crate are copied in automatically.
To avoid that set ignoreFilesInCrate to true, for example, during testing.</p>

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
**Returns**: <code>Promise.&lt;string&gt;</code> - <p>the path of the RO-Crate directory written</p>  

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| [ignoreFilesInCrate] | <code>boolean</code> | <code>false</code> | <p>if true then existing File entities in the crate will not be automatically copied, and ROCrate validator will not be validating against the files.</p> |
| [files] | <code>Array.&lt;Array.&lt;string&gt;&gt;</code> |  | <p>If specified, each file in the array of tuple [source,destination][] will be copied in, in addition the to the already existing files added using importFile() method. This is the same as calling importFile() on each of the tuple prior.</p> |

<a name="CollectionObject+addToRepo"></a>

### ~~collectionObject.addToRepo()~~
***Use [writeCrate](writeCrate). Kept so corpus-tools written for oni-ocfl keep working.***

**Kind**: instance method of [<code>CollectionObject</code>](#CollectionObject)  
<a name="Provenance"></a>

## Provenance
<p>The provenance of a crate, as RO-Crate describes it: a CreateAction whose result is the crate's metadata file,
whose instrument is the tool (a SoftwareSourceCode) that made it, and whose object is what the tool read.</p>

**Kind**: global class  

* [Provenance](#Provenance)
    * [new Provenance(pkg, [opts])](#new_Provenance_new)
    * [new Provenance(pkg, [opts])](#new_Provenance_new)
    * [.addInput(entity)](#Provenance+addInput)
    * [.entities()](#Provenance+entities)
    * [.addInput(entity)](#Provenance+addInput)
    * [.entities()](#Provenance+entities)

<a name="new_Provenance_new"></a>

### new Provenance(pkg, [opts])

| Param | Type | Description |
| --- | --- | --- |
| pkg | <code>object</code> | <p>the tool's package.json</p> |
| [opts] | <code>object</code> |  |
| [opts.dir] | <code>string</code> | <p>the tool's directory, for its git commit</p> |

<a name="new_Provenance_new"></a>

### new Provenance(pkg, [opts])

| Param | Type | Description |
| --- | --- | --- |
| pkg | <code>object</code> | <p>the tool's package.json</p> |
| [opts] | <code>object</code> |  |
| [opts.dir] | <code>string</code> | <p>the tool's directory, for its git commit</p> |

<a name="Provenance+addInput"></a>

### provenance.addInput(entity)
<p>Record something the tool read to make the crate, as the CreateAction's object</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  

| Param | Type | Description |
| --- | --- | --- |
| entity | <code>object</code> | <p>a reference ({&quot;@id&quot;: ...}), or an entity to put in the crate</p> |

<a name="Provenance+entities"></a>

### provenance.entities()
<p>The entities to put in a crate as it is written, with the CreateAction's endTime set to now</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  
<a name="Provenance+addInput"></a>

### provenance.addInput(entity)
<p>Record something the tool read to make the crate, as the CreateAction's object</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  

| Param | Type | Description |
| --- | --- | --- |
| entity | <code>object</code> | <p>a reference ({&quot;@id&quot;: ...}), or an entity to put in the crate</p> |

<a name="Provenance+entities"></a>

### provenance.entities()
<p>The entities to put in a crate as it is written, with the CreateAction's endTime set to now</p>

**Kind**: instance method of [<code>Provenance</code>](#Provenance)  
<a name="asROCrate"></a>

## asROCrate()
<p>Use an ROCrate instance of this library's ro-crate as is; convert anything else (a plain JSON-LD object, or
a crate made with another copy of the ro-crate library, which fails <code>instanceof ROCrate</code> in the validator).</p>

**Kind**: global function  
<a name="validateWithExcel"></a>

## validateWithExcel(excelFile, roc)
**Kind**: global function  

| Param | Type |
| --- | --- |
| excelFile | <code>string</code> | 
| roc | <code>ROCrate</code> | 

<a name="validateWithMode"></a>

## validateWithMode(modeFile, roc)
**Kind**: global function  

| Param | Type | Description |
| --- | --- | --- |
| modeFile | <code>string</code> | <p>A path or URL to mode file</p> |
| roc | <code>ROCrate</code> |  |

<a name="webUrl"></a>

## webUrl()
<p>A repository URL as a web page: &quot;git+https://github.com/org/repo.git&quot; and &quot;git@github.com:org/repo.git&quot;
become &quot;https://github.com/org/repo&quot;</p>

**Kind**: global function  
<a name="gitState"></a>

## gitState() ⇒ <code>Object</code> \| <code>undefined</code>
<p>The git commit of the code in dir, and whether it has uncommitted changes, or undefined if it isn't in git</p>

**Kind**: global function  
<a name="asROCrate"></a>

## asROCrate()
<p>Use an ROCrate instance of this library's ro-crate as is; convert anything else (a plain JSON-LD object, or
a crate made with another copy of the ro-crate library, which fails <code>instanceof ROCrate</code> in the validator).</p>

**Kind**: global function  
<a name="validateWithExcel"></a>

## validateWithExcel(excelFile, roc)
**Kind**: global function  

| Param | Type |
| --- | --- |
| excelFile | <code>string</code> | 
| roc | <code>ROCrate</code> | 

<a name="validateWithMode"></a>

## validateWithMode(modeFile, roc)
**Kind**: global function  

| Param | Type | Description |
| --- | --- | --- |
| modeFile | <code>string</code> | <p>A path or URL to mode file</p> |
| roc | <code>ROCrate</code> |  |

<a name="webUrl"></a>

## webUrl()
<p>A repository URL as a web page: &quot;git+https://github.com/org/repo.git&quot; and &quot;git@github.com:org/repo.git&quot;
become &quot;https://github.com/org/repo&quot;</p>

**Kind**: global function  
<a name="gitState"></a>

## gitState() ⇒ <code>Object</code> \| <code>undefined</code>
<p>The git commit of the code in dir, and whether it has uncommitted changes, or undefined if it isn't in git</p>

**Kind**: global function  
