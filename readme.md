# unist-util-is

[![Build][badge-build-image]][badge-build-url]
[![Coverage][badge-coverage-image]][badge-coverage-url]
[![Downloads][badge-downloads-image]][badge-downloads-url]
[![Size][badge-size-image]][badge-size-url]

[unist][github-unist] utility to check if nodes pass a test.

## Contents

* [What is this?](#what-is-this)
* [When should I use this?](#when-should-i-use-this)
* [Install](#install)
* [Use](#use)
* [API](#api)
  * [`Check`](#check)
  * [`Test`](#test)
  * [`TestFunction`](#testfunction)
  * [`convert(test)`](#converttest)
  * [`is(node[, test[, index, parent[, context]]])`](#isnode-test-index-parent-context)
* [Compatibility](#compatibility)
* [Related](#related)
* [Contribute](#contribute)
* [License](#license)

## What is this?

This package is a small utility that checks that a node is a certain node.

## When should I use this?

Use this small utility if you find yourself repeating code for checking what
nodes are.

A similar package,
[`hast-util-is-element`][github-hast-util-is-element],
works on hast elements.

For more advanced tests,
[`unist-util-select`][github-unist-util-select] can be used to match against
CSS selectors.

## Install

This package is [ESM only][github-gist-esm].
In Node.js (version 16+),
install with [npm][npmjs-install]:

```sh
npm install unist-util-is
```

In browsers with [`esm.sh`][esmsh]:

```html
<script type="module">
  import {is} from 'https://esm.sh/unist-util-is@6?bundle'
</script>
```

## Use

```js
import {is} from 'unist-util-is'

const node = {type: 'strong'}
const parent = {type: 'paragraph', children: [node]}

is() // => false
is({children: []}) // => false
is(node) // => true
is(node, 'strong') // => true
is(node, 'emphasis') // => false

is(node, node) // => true
is(parent, {type: 'paragraph'}) // => true
is(parent, {type: 'strong'}) // => false

is(node, test) // => false
is(node, test, 4, parent) // => false
is(node, test, 5, parent) // => true

function test(node, n) {
  return n === 5
}
```

## API

This package exports the identifiers [`convert`][api-convert] and
[`is`][api-is].
There is no default export.
It exports the additional [TypeScript][] types
[`Check`][api-check],
[`Test`][api-test],
and
[`TestFunction`][api-test-function].

### `Check`

Check that an arbitrary value is a node and passes a test (TypeScript type).

###### Parameters

* `this` (`unknown`, optional)
  — context object (`this`) to call test functions with
* `node` (`unknown`, optional)
  — thing to check, typically [`Node`][github-unist-node]
* `index` (`number`, optional)
  — position of `node` in its parent
* `parent` ([`Parent`][github-unist-parent], optional)
  — parent of `node`

###### Returns

Whether `node` is a [`Node`][github-unist-node] and passes a test (`boolean`).

### `Test`

Test for an arbitrary node (TypeScript type).

* when nullish, checks that the value is a [`Node`][github-unist-node]
* when `string`, checks that the node has that `type`
* when `function`, checks that it returns something truthy for the node,
  see [`TestFunction`][api-test-function]
* when `object`, checks that all fields in the test are in the node,
  and that they have (strictly) equal values
* when `Array`, checks that at least one of the subtests passes

###### Type

```ts
type Test =
  | ReadonlyArray<Node | Record<string, unknown> | TestFunction | string>
  | Node
  | Record<string, unknown>
  | TestFunction
  | string
  | null
  | undefined
```

### `TestFunction`

Check if a node passes a test (TypeScript type).

###### Parameters

* `this` (`unknown`, optional)
  — context object
* `node` ([`Node`][github-unist-node])
  — node to check
* `index` (`number`, optional)
  — position of `node` in its parent
* `parent` ([`Parent`][github-unist-parent], optional)
  — parent of `node`

###### Returns

Whether `node` passes the test (`boolean`, optional).

### `convert(test)`

Generate a check from a test.

Useful if you’re going to test many nodes,
for example when creating a utility where something else passes a compatible
test.

The created function is a bit faster because it expects valid input only:
a `node`, `index`, and `parent`.

###### Parameters

* `test` ([`Test`][api-test], optional)
  — test for a specific node

###### Returns

Check ([`Check`][api-check]).

###### Throws

When an incorrect `test` is given.

###### Example

```js
import {u} from 'unist-builder'
import {convert} from 'unist-util-is'

const test = convert('leaf')

const tree = u('tree', [
  u('node', [u('leaf', '1')]),
  u('leaf', '2'),
  u('node', [u('leaf', '3'), u('leaf', '4')]),
  u('leaf', '5')
])

const leafs = tree.children.filter(function (child, index) {
  return test(child, index, tree)
})

console.log(leafs)
```

Yields:

```js
[{type: 'leaf', value: '2'}, {type: 'leaf', value: '5'}]
```

### `is(node[, test[, index, parent[, context]]])`

Check if `node` is a [`Node`][github-unist-node] and whether it passes the
given test.

###### Parameters

* `node` (`unknown`, optional)
  — thing to check, typically [`Node`][github-unist-node]
* `test` ([`Test`][api-test], optional)
  — test for a specific node
* `index` (`number`, optional)
  — position of `node` in its parent
* `parent` ([`Parent`][github-unist-parent], optional)
  — parent of `node`
* `context` (`unknown`, optional)
  — context object (`this`) to call test functions with

###### Returns

Whether `node` is a [`Node`][github-unist-node] and passes a test (`boolean`).

###### Throws

When an incorrect `test`, `index`, or `parent` is given,
or when only one of `index` and `parent` is given.
There is no error thrown when `node` is not a node.

## Compatibility

Projects maintained by the unified collective are compatible with maintained
versions of Node.js.

When we cut a new major release,
we drop support for unmaintained versions of Node.
This means we try to keep the current release line,
`unist-util-is@6`,
compatible with Node.js 16.

## Related

* [`unist-util-find-after`][github-unist-util-find-after]
  — find a node after another node
* [`unist-util-find-before`][github-unist-util-find-before]
  — find a node before another node
* [`unist-util-find-all-after`][github-unist-util-find-all-after]
  — find all nodes after another node
* [`unist-util-find-all-before`][github-unist-util-find-all-before]
  — find all nodes before another node
* [`unist-util-find-all-between`][github-unist-util-find-all-between]
  — find all nodes between two nodes
* [`unist-util-filter`][github-unist-util-filter]
  — create a new tree with nodes that pass a check
* [`unist-util-remove`][github-unist-util-remove]
  — remove nodes from tree

## Contribute

See
[`contributing.md`][health-contributing]
in
[`syntax-tree/.github`][health]
for ways to get started.
See [`support.md`][health-support] for ways to get help.

This project has a [code of conduct][health-coc].
By interacting with this repository,
organization,
or community you agree to abide by its terms.

## License

[MIT][file-license] © [Titus Wormer][wooorm]

<!-- Definitions -->

[api-check]: #check

[api-convert]: #converttest

[api-is]: #isnode-test-index-parent-context

[api-test]: #test

[api-test-function]: #testfunction

[badge-build-image]: https://github.com/syntax-tree/unist-util-is/workflows/main/badge.svg

[badge-build-url]: https://github.com/syntax-tree/unist-util-is/actions

[badge-coverage-image]: https://img.shields.io/codecov/c/github/syntax-tree/unist-util-is.svg

[badge-coverage-url]: https://codecov.io/github/syntax-tree/unist-util-is

[badge-downloads-image]: https://img.shields.io/npm/dm/unist-util-is.svg

[badge-downloads-url]: https://www.npmjs.com/package/unist-util-is

[badge-size-image]: https://img.shields.io/bundlejs/size/unist-util-is

[badge-size-url]: https://bundlejs.com/?q=unist-util-is

[esmsh]: https://esm.sh

[file-license]: license

[github-gist-esm]: https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c

[github-hast-util-is-element]: https://github.com/syntax-tree/hast-util-is-element

[github-unist]: https://github.com/syntax-tree/unist

[github-unist-node]: https://github.com/syntax-tree/unist#node

[github-unist-parent]: https://github.com/syntax-tree/unist#parent

[github-unist-util-filter]: https://github.com/syntax-tree/unist-util-filter

[github-unist-util-find-after]: https://github.com/syntax-tree/unist-util-find-after

[github-unist-util-find-all-after]: https://github.com/syntax-tree/unist-util-find-all-after

[github-unist-util-find-all-before]: https://github.com/syntax-tree/unist-util-find-all-before

[github-unist-util-find-all-between]: https://github.com/mrzmmr/unist-util-find-all-between

[github-unist-util-find-before]: https://github.com/syntax-tree/unist-util-find-before

[github-unist-util-remove]: https://github.com/syntax-tree/unist-util-remove

[github-unist-util-select]: https://github.com/syntax-tree/unist-util-select

[health]: https://github.com/syntax-tree/.github

[health-coc]: https://github.com/syntax-tree/.github/blob/main/code-of-conduct.md

[health-contributing]: https://github.com/syntax-tree/.github/blob/main/contributing.md

[health-support]: https://github.com/syntax-tree/.github/blob/main/support.md

[npmjs-install]: https://docs.npmjs.com/cli/install

[typescript]: https://www.typescriptlang.org

[wooorm]: https://wooorm.com
