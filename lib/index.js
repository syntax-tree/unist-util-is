/**
 * @import {Node, Parent} from 'unist'
 */

/**
 * @template Fn
 * @template Fallback
 * @typedef {Fn extends (value: any) => value is infer Thing ? Thing : Fallback} Predicate
 */

/**
 * @callback Check
 *   Check that an arbitrary value is a node and passes a test.
 * @param {unknown} this
 *   Context object (`this`) to call test functions with.
 * @param {unknown} [node]
 *   Thing to check, typically `Node`.
 * @param {number | null | undefined} [index]
 *   Position of `node` in its parent.
 * @param {Parent | null | undefined} [parent]
 *   Parent of `node`.
 * @returns {boolean}
 *   Whether `node` is a `Node` and passes a test.
 *
 * @typedef {Record<string, unknown> | Node} Props
 *   Object to check for equivalence.
 *
 *   Note: `Node` is included as it is common but is not indexable.
 *
 * @typedef {ReadonlyArray<Props | TestFunction | string> | Props | TestFunction | string | null | undefined} Test
 *   Test for an arbitrary node.
 *
 *   * when nullish, checks that the value is a `Node`
 *   * when `string`, checks that the node has that `type`
 *   * when `function`, checks that it returns something truthy for the node,
 *     see `TestFunction`
 *   * when `object`, checks that all fields in the test are in the node,
 *     and that they have (strictly) equal values
 *   * when `Array`, checks that at least one of the subtests passes
 *
 * @callback TestFunction
 *   Check if a node passes a test.
 * @param {unknown} this
 *   Context object.
 * @param {Node} node
 *   Node to check.
 * @param {number | undefined} [index]
 *   Position of `node` in its parent.
 * @param {Parent | undefined} [parent]
 *   Parent of `node`.
 * @returns {boolean | undefined | void}
 *   Whether `node` passes the test.
 *
 *   Note: `void` is included until TS sees no return as `undefined`.
 */

/**
 * Check if `node` is a `Node` and whether it passes the given test.
 *
 * @param {unknown} node
 *   Thing to check, typically `Node`.
 * @param {Test} test
 *   Test for a specific node.
 * @param {number | null | undefined} index
 *   Position of `node` in its parent.
 * @param {Parent | null | undefined} parent
 *   Parent of `node`.
 * @param {unknown} context
 *   Context object (`this`) to call test functions with.
 * @returns {boolean}
 *   Whether `node` is a `Node` and passes a test.
 */
export const is =
  // Note: overloads in JSDoc can’t yet use different `@template`s.
  /**
   * @type {(
   *   (<Condition extends ReadonlyArray<string>>(node: unknown, test: string extends Condition[number] ? never : Condition, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition[number]}) &
   *   (<Condition extends string>(node: unknown, test: Condition, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition}) &
   *   (<Condition extends Props>(node: unknown, test: Condition, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Condition) &
   *   (<Condition extends TestFunction>(node: unknown, test: Condition, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Predicate<Condition, Node>) &
   *   ((node?: null | undefined) => false) &
   *   ((node: unknown, test?: null | undefined, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node) &
   *   ((node: unknown, test?: Test, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => boolean)
   * )}
   */
  (
    /**
     * Check if `node` is a `Node` and whether it passes the given test.
     *
     * @param {unknown} [node]
     *   Thing to check, typically `Node`.
     * @param {Test} [test]
     *   Test for a specific node.
     * @param {number | null | undefined} [index]
     *   Position of `node` in its parent.
     * @param {Parent | null | undefined} [parent]
     *   Parent of `node`.
     * @param {unknown} [context]
     *   Context object (`this`) to call test functions with.
     * @returns {boolean}
     *   Whether `node` is a `Node` and passes a test.
     */
    // eslint-disable-next-line max-params
    function (node, test, index, parent, context) {
      const check = convert(test)

      if (
        index !== undefined &&
        index !== null &&
        (typeof index !== 'number' || index < 0 || index === Infinity)
      ) {
        throw new Error('Expected positive finite index')
      }

      if (
        parent !== undefined &&
        parent !== null &&
        (!is(parent) || !parent.children)
      ) {
        throw new Error('Expected parent node')
      }

      if (
        (parent === undefined || parent === null) !==
        (index === undefined || index === null)
      ) {
        throw new Error('Expected both parent and index')
      }

      return looksLikeANode(node)
        ? check.call(context, node, index, parent)
        : false
    }
  )

/**
 * Generate a check from a test.
 *
 * Useful if you’re going to test many nodes,
 * for example when creating a utility where something else passes a compatible
 * test.
 *
 * The created function is a bit faster because it expects valid input only:
 * a `node`, `index`, and `parent`.
 *
 * @param {Test} test
 *   Test for a specific node.
 * @returns {Check}
 *   Check.
 */
export const convert =
  // Note: overloads in JSDoc can’t yet use different `@template`s.
  /**
   * @type {(
   *   (<Condition extends ReadonlyArray<string>>(test: Condition) => string extends Condition[number] ? Check : (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition[number]}) &
   *   (<Condition extends string>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition}) &
   *   (<Condition extends Props>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Condition) &
   *   (<Condition extends TestFunction>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Predicate<Condition, Node>) &
   *   ((test?: null | undefined) => (node?: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node) &
   *   ((test?: Test) => Check)
   * )}
   */
  (
    /**
     * Generate a check from a test.
     *
     * @param {Test} [test]
     *   Test for a specific node.
     * @returns {Check}
     *   Check.
     */
    function (test) {
      if (test === null || test === undefined) {
        return ok
      }

      if (typeof test === 'function') {
        return castFactory(test)
      }

      if (typeof test === 'object') {
        return Array.isArray(test)
          ? anyFactory(test)
          : // Cast because `ReadonlyArray` goes into the above but `isArray`
            // narrows to `Array`.
            propertiesFactory(/** @type {Props} */ (test))
      }

      if (typeof test === 'string') {
        return typeFactory(test)
      }

      throw new Error('Expected function, string, or object as test')
    }
  )

/**
 * Turn a list of tests into a test for a node that passes any of them.
 *
 * @param {Array<Props | TestFunction | string>} tests
 *   Tests.
 * @returns {Check}
 *   Check.
 */
function anyFactory(tests) {
  /** @type {Array<Check>} */
  const checks = []
  let index = -1

  while (++index < tests.length) {
    checks[index] = convert(tests[index])
  }

  return castFactory(any)

  /**
   * Check if a node passes any test.
   *
   * @this {unknown}
   * @type {TestFunction}
   */
  function any(...parameters) {
    let index = -1

    while (++index < checks.length) {
      if (checks[index].apply(this, parameters)) return true
    }

    return false
  }
}

/**
 * Turn an object into a test for a node with a certain fields.
 *
 * @param {Props} check
 *   Fields to check for.
 * @returns {Check}
 *   Check.
 */
function propertiesFactory(check) {
  const checkAsRecord = /** @type {Record<string, unknown>} */ (check)

  return castFactory(all)

  /**
   * Check if a node has all fields.
   *
   * @param {Node} node
   *   Node.
   * @returns {boolean}
   *   Whether all fields match.
   */
  function all(node) {
    const nodeAsRecord = /** @type {Record<string, unknown>} */ (
      /** @type {unknown} */ (node)
    )

    /** @type {string} */
    let key

    for (key in check) {
      if (nodeAsRecord[key] !== checkAsRecord[key]) return false
    }

    return true
  }
}

/**
 * Turn a string into a test for a node with a certain type.
 *
 * @param {string} check
 *   Type to check for.
 * @returns {Check}
 *   Check.
 */
function typeFactory(check) {
  return castFactory(type)

  /**
   * Check if a node has the type.
   *
   * @param {Node} node
   *   Node.
   */
  function type(node) {
    return node && node.type === check
  }
}

/**
 * Turn a custom test into a test for a node that passes that test.
 *
 * @param {TestFunction} testFunction
 *   Test.
 * @returns {Check}
 *   Check.
 */
function castFactory(testFunction) {
  return check

  /**
   * Check if a value is a node that passes the test.
   *
   * @this {unknown}
   * @type {Check}
   */
  function check(value, index, parent) {
    return Boolean(
      looksLikeANode(value) &&
      testFunction.call(
        this,
        value,
        typeof index === 'number' ? index : undefined,
        parent || undefined
      )
    )
  }
}

function ok() {
  return true
}

/**
 * Check if a value looks like a node.
 *
 * @param {unknown} value
 *   Value.
 * @returns {value is Node}
 *   Whether `value` looks like a node.
 */
function looksLikeANode(value) {
  return value !== null && typeof value === 'object' && 'type' in value
}
