// ==UserScript==
// @name         Japanese Grammar Highlighter
// @namespace    jgh-local
// @version      1.7.0
// @description  Highlights the Japanese grammar points you are studying while you read (ttsu reader and Japanese web pages).
// @match        https://reader.ttsu.app/*
// @match        https://*.jgrpg-sakura.com/*
// @match        https://jgrpg-sakura.com/*
// @match        https://ncode.syosetu.com/*
// @match        https://novel18.syosetu.com/*
// @match        https://kakuyomu.jp/*
// @match        https://www.aozora.gr.jp/*
// @match        https://www3.nhk.or.jp/news/*
// @match        https://news.web.nhk/*
// @match        https://news.yahoo.co.jp/*
// @match        https://www.asahi.com/*
// @match        https://mainichi.jp/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      cdn.jsdelivr.net
// @connect      workers.dev
// @connect      *
// @run-at       document-idle
// @noframes
// ==/UserScript==

// Built 2026-12-10 from src/ (see README.md). Rules: 530 entries.
// Bundles kuromoji.js (Apache-2.0, https://github.com/takuyaa/kuromoji.js).
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/path-shim.js
  var path_shim_exports = {};
  __export(path_shim_exports, {
    default: () => path_shim_default,
    join: () => join
  });
  function join(...parts) {
    return parts.filter((p) => p !== "").join("/").replace(/\/+/g, "/");
  }
  var path_shim_default;
  var init_path_shim = __esm({
    "src/path-shim.js"() {
      path_shim_default = { join };
    }
  });

  // node_modules/async/dist/async.js
  var require_async = __commonJS({
    "node_modules/async/dist/async.js"(exports, module) {
      (function(global2, factory) {
        typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : factory(global2.async = global2.async || {});
      })(exports, function(exports2) {
        "use strict";
        function slice(arrayLike, start) {
          start = start | 0;
          var newLen = Math.max(arrayLike.length - start, 0);
          var newArr = Array(newLen);
          for (var idx = 0; idx < newLen; idx++) {
            newArr[idx] = arrayLike[start + idx];
          }
          return newArr;
        }
        var apply = function(fn) {
          var args = slice(arguments, 1);
          return function() {
            var callArgs = slice(arguments);
            return fn.apply(null, args.concat(callArgs));
          };
        };
        var initialParams = function(fn) {
          return function() {
            var args = slice(arguments);
            var callback = args.pop();
            fn.call(this, args, callback);
          };
        };
        function isObject(value) {
          var type = typeof value;
          return value != null && (type == "object" || type == "function");
        }
        var hasSetImmediate = typeof setImmediate === "function" && setImmediate;
        var hasNextTick = typeof process === "object" && typeof process.nextTick === "function";
        function fallback(fn) {
          setTimeout(fn, 0);
        }
        function wrap(defer) {
          return function(fn) {
            var args = slice(arguments, 1);
            defer(function() {
              fn.apply(null, args);
            });
          };
        }
        var _defer;
        if (hasSetImmediate) {
          _defer = setImmediate;
        } else if (hasNextTick) {
          _defer = process.nextTick;
        } else {
          _defer = fallback;
        }
        var setImmediate$1 = wrap(_defer);
        function asyncify(func) {
          return initialParams(function(args, callback) {
            var result;
            try {
              result = func.apply(this, args);
            } catch (e) {
              return callback(e);
            }
            if (isObject(result) && typeof result.then === "function") {
              result.then(function(value) {
                invokeCallback(callback, null, value);
              }, function(err) {
                invokeCallback(callback, err.message ? err : new Error(err));
              });
            } else {
              callback(null, result);
            }
          });
        }
        function invokeCallback(callback, error, value) {
          try {
            callback(error, value);
          } catch (e) {
            setImmediate$1(rethrow, e);
          }
        }
        function rethrow(error) {
          throw error;
        }
        var supportsSymbol = typeof Symbol === "function";
        function isAsync(fn) {
          return supportsSymbol && fn[Symbol.toStringTag] === "AsyncFunction";
        }
        function wrapAsync(asyncFn) {
          return isAsync(asyncFn) ? asyncify(asyncFn) : asyncFn;
        }
        function applyEach$1(eachfn) {
          return function(fns) {
            var args = slice(arguments, 1);
            var go = initialParams(function(args2, callback) {
              var that = this;
              return eachfn(fns, function(fn, cb) {
                wrapAsync(fn).apply(that, args2.concat(cb));
              }, callback);
            });
            if (args.length) {
              return go.apply(this, args);
            } else {
              return go;
            }
          };
        }
        var freeGlobal = typeof global == "object" && global && global.Object === Object && global;
        var freeSelf = typeof self == "object" && self && self.Object === Object && self;
        var root = freeGlobal || freeSelf || Function("return this")();
        var Symbol$1 = root.Symbol;
        var objectProto = Object.prototype;
        var hasOwnProperty = objectProto.hasOwnProperty;
        var nativeObjectToString = objectProto.toString;
        var symToStringTag$1 = Symbol$1 ? Symbol$1.toStringTag : void 0;
        function getRawTag(value) {
          var isOwn = hasOwnProperty.call(value, symToStringTag$1), tag = value[symToStringTag$1];
          try {
            value[symToStringTag$1] = void 0;
            var unmasked = true;
          } catch (e) {
          }
          var result = nativeObjectToString.call(value);
          if (unmasked) {
            if (isOwn) {
              value[symToStringTag$1] = tag;
            } else {
              delete value[symToStringTag$1];
            }
          }
          return result;
        }
        var objectProto$1 = Object.prototype;
        var nativeObjectToString$1 = objectProto$1.toString;
        function objectToString(value) {
          return nativeObjectToString$1.call(value);
        }
        var nullTag = "[object Null]";
        var undefinedTag = "[object Undefined]";
        var symToStringTag = Symbol$1 ? Symbol$1.toStringTag : void 0;
        function baseGetTag(value) {
          if (value == null) {
            return value === void 0 ? undefinedTag : nullTag;
          }
          return symToStringTag && symToStringTag in Object(value) ? getRawTag(value) : objectToString(value);
        }
        var asyncTag = "[object AsyncFunction]";
        var funcTag = "[object Function]";
        var genTag = "[object GeneratorFunction]";
        var proxyTag = "[object Proxy]";
        function isFunction(value) {
          if (!isObject(value)) {
            return false;
          }
          var tag = baseGetTag(value);
          return tag == funcTag || tag == genTag || tag == asyncTag || tag == proxyTag;
        }
        var MAX_SAFE_INTEGER = 9007199254740991;
        function isLength(value) {
          return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
        }
        function isArrayLike(value) {
          return value != null && isLength(value.length) && !isFunction(value);
        }
        var breakLoop = {};
        function noop() {
        }
        function once(fn) {
          return function() {
            if (fn === null) return;
            var callFn = fn;
            fn = null;
            callFn.apply(this, arguments);
          };
        }
        var iteratorSymbol = typeof Symbol === "function" && Symbol.iterator;
        var getIterator = function(coll) {
          return iteratorSymbol && coll[iteratorSymbol] && coll[iteratorSymbol]();
        };
        function baseTimes(n, iteratee) {
          var index2 = -1, result = Array(n);
          while (++index2 < n) {
            result[index2] = iteratee(index2);
          }
          return result;
        }
        function isObjectLike(value) {
          return value != null && typeof value == "object";
        }
        var argsTag = "[object Arguments]";
        function baseIsArguments(value) {
          return isObjectLike(value) && baseGetTag(value) == argsTag;
        }
        var objectProto$3 = Object.prototype;
        var hasOwnProperty$2 = objectProto$3.hasOwnProperty;
        var propertyIsEnumerable = objectProto$3.propertyIsEnumerable;
        var isArguments = baseIsArguments(/* @__PURE__ */ function() {
          return arguments;
        }()) ? baseIsArguments : function(value) {
          return isObjectLike(value) && hasOwnProperty$2.call(value, "callee") && !propertyIsEnumerable.call(value, "callee");
        };
        var isArray = Array.isArray;
        function stubFalse() {
          return false;
        }
        var freeExports = typeof exports2 == "object" && exports2 && !exports2.nodeType && exports2;
        var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
        var moduleExports = freeModule && freeModule.exports === freeExports;
        var Buffer2 = moduleExports ? root.Buffer : void 0;
        var nativeIsBuffer = Buffer2 ? Buffer2.isBuffer : void 0;
        var isBuffer = nativeIsBuffer || stubFalse;
        var MAX_SAFE_INTEGER$1 = 9007199254740991;
        var reIsUint = /^(?:0|[1-9]\d*)$/;
        function isIndex(value, length) {
          var type = typeof value;
          length = length == null ? MAX_SAFE_INTEGER$1 : length;
          return !!length && (type == "number" || type != "symbol" && reIsUint.test(value)) && (value > -1 && value % 1 == 0 && value < length);
        }
        var argsTag$1 = "[object Arguments]";
        var arrayTag = "[object Array]";
        var boolTag = "[object Boolean]";
        var dateTag = "[object Date]";
        var errorTag = "[object Error]";
        var funcTag$1 = "[object Function]";
        var mapTag = "[object Map]";
        var numberTag = "[object Number]";
        var objectTag = "[object Object]";
        var regexpTag = "[object RegExp]";
        var setTag = "[object Set]";
        var stringTag = "[object String]";
        var weakMapTag = "[object WeakMap]";
        var arrayBufferTag = "[object ArrayBuffer]";
        var dataViewTag = "[object DataView]";
        var float32Tag = "[object Float32Array]";
        var float64Tag = "[object Float64Array]";
        var int8Tag = "[object Int8Array]";
        var int16Tag = "[object Int16Array]";
        var int32Tag = "[object Int32Array]";
        var uint8Tag = "[object Uint8Array]";
        var uint8ClampedTag = "[object Uint8ClampedArray]";
        var uint16Tag = "[object Uint16Array]";
        var uint32Tag = "[object Uint32Array]";
        var typedArrayTags = {};
        typedArrayTags[float32Tag] = typedArrayTags[float64Tag] = typedArrayTags[int8Tag] = typedArrayTags[int16Tag] = typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] = typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] = typedArrayTags[uint32Tag] = true;
        typedArrayTags[argsTag$1] = typedArrayTags[arrayTag] = typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] = typedArrayTags[dataViewTag] = typedArrayTags[dateTag] = typedArrayTags[errorTag] = typedArrayTags[funcTag$1] = typedArrayTags[mapTag] = typedArrayTags[numberTag] = typedArrayTags[objectTag] = typedArrayTags[regexpTag] = typedArrayTags[setTag] = typedArrayTags[stringTag] = typedArrayTags[weakMapTag] = false;
        function baseIsTypedArray(value) {
          return isObjectLike(value) && isLength(value.length) && !!typedArrayTags[baseGetTag(value)];
        }
        function baseUnary(func) {
          return function(value) {
            return func(value);
          };
        }
        var freeExports$1 = typeof exports2 == "object" && exports2 && !exports2.nodeType && exports2;
        var freeModule$1 = freeExports$1 && typeof module == "object" && module && !module.nodeType && module;
        var moduleExports$1 = freeModule$1 && freeModule$1.exports === freeExports$1;
        var freeProcess = moduleExports$1 && freeGlobal.process;
        var nodeUtil = function() {
          try {
            var types = freeModule$1 && freeModule$1.require && freeModule$1.require("util").types;
            if (types) {
              return types;
            }
            return freeProcess && freeProcess.binding && freeProcess.binding("util");
          } catch (e) {
          }
        }();
        var nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;
        var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;
        var objectProto$2 = Object.prototype;
        var hasOwnProperty$1 = objectProto$2.hasOwnProperty;
        function arrayLikeKeys(value, inherited) {
          var isArr = isArray(value), isArg = !isArr && isArguments(value), isBuff = !isArr && !isArg && isBuffer(value), isType = !isArr && !isArg && !isBuff && isTypedArray(value), skipIndexes = isArr || isArg || isBuff || isType, result = skipIndexes ? baseTimes(value.length, String) : [], length = result.length;
          for (var key in value) {
            if ((inherited || hasOwnProperty$1.call(value, key)) && !(skipIndexes && // Safari 9 has enumerable `arguments.length` in strict mode.
            (key == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
            isBuff && (key == "offset" || key == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
            isType && (key == "buffer" || key == "byteLength" || key == "byteOffset") || // Skip index properties.
            isIndex(key, length)))) {
              result.push(key);
            }
          }
          return result;
        }
        var objectProto$5 = Object.prototype;
        function isPrototype(value) {
          var Ctor = value && value.constructor, proto = typeof Ctor == "function" && Ctor.prototype || objectProto$5;
          return value === proto;
        }
        function overArg(func, transform2) {
          return function(arg) {
            return func(transform2(arg));
          };
        }
        var nativeKeys = overArg(Object.keys, Object);
        var objectProto$4 = Object.prototype;
        var hasOwnProperty$3 = objectProto$4.hasOwnProperty;
        function baseKeys(object) {
          if (!isPrototype(object)) {
            return nativeKeys(object);
          }
          var result = [];
          for (var key in Object(object)) {
            if (hasOwnProperty$3.call(object, key) && key != "constructor") {
              result.push(key);
            }
          }
          return result;
        }
        function keys(object) {
          return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
        }
        function createArrayIterator(coll) {
          var i = -1;
          var len = coll.length;
          return function next() {
            return ++i < len ? { value: coll[i], key: i } : null;
          };
        }
        function createES2015Iterator(iterator2) {
          var i = -1;
          return function next() {
            var item = iterator2.next();
            if (item.done)
              return null;
            i++;
            return { value: item.value, key: i };
          };
        }
        function createObjectIterator(obj) {
          var okeys = keys(obj);
          var i = -1;
          var len = okeys.length;
          return function next() {
            var key = okeys[++i];
            if (key === "__proto__") {
              return next();
            }
            return i < len ? { value: obj[key], key } : null;
          };
        }
        function iterator(coll) {
          if (isArrayLike(coll)) {
            return createArrayIterator(coll);
          }
          var iterator2 = getIterator(coll);
          return iterator2 ? createES2015Iterator(iterator2) : createObjectIterator(coll);
        }
        function onlyOnce(fn) {
          return function() {
            if (fn === null) throw new Error("Callback was already called.");
            var callFn = fn;
            fn = null;
            callFn.apply(this, arguments);
          };
        }
        function _eachOfLimit(limit) {
          return function(obj, iteratee, callback) {
            callback = once(callback || noop);
            if (limit <= 0 || !obj) {
              return callback(null);
            }
            var nextElem = iterator(obj);
            var done = false;
            var running = 0;
            var looping = false;
            function iterateeCallback(err, value) {
              running -= 1;
              if (err) {
                done = true;
                callback(err);
              } else if (value === breakLoop || done && running <= 0) {
                done = true;
                return callback(null);
              } else if (!looping) {
                replenish();
              }
            }
            function replenish() {
              looping = true;
              while (running < limit && !done) {
                var elem = nextElem();
                if (elem === null) {
                  done = true;
                  if (running <= 0) {
                    callback(null);
                  }
                  return;
                }
                running += 1;
                iteratee(elem.value, elem.key, onlyOnce(iterateeCallback));
              }
              looping = false;
            }
            replenish();
          };
        }
        function eachOfLimit(coll, limit, iteratee, callback) {
          _eachOfLimit(limit)(coll, wrapAsync(iteratee), callback);
        }
        function doLimit(fn, limit) {
          return function(iterable, iteratee, callback) {
            return fn(iterable, limit, iteratee, callback);
          };
        }
        function eachOfArrayLike(coll, iteratee, callback) {
          callback = once(callback || noop);
          var index2 = 0, completed = 0, length = coll.length;
          if (length === 0) {
            callback(null);
          }
          function iteratorCallback(err, value) {
            if (err) {
              callback(err);
            } else if (++completed === length || value === breakLoop) {
              callback(null);
            }
          }
          for (; index2 < length; index2++) {
            iteratee(coll[index2], index2, onlyOnce(iteratorCallback));
          }
        }
        var eachOfGeneric = doLimit(eachOfLimit, Infinity);
        var eachOf = function(coll, iteratee, callback) {
          var eachOfImplementation = isArrayLike(coll) ? eachOfArrayLike : eachOfGeneric;
          eachOfImplementation(coll, wrapAsync(iteratee), callback);
        };
        function doParallel(fn) {
          return function(obj, iteratee, callback) {
            return fn(eachOf, obj, wrapAsync(iteratee), callback);
          };
        }
        function _asyncMap(eachfn, arr, iteratee, callback) {
          callback = callback || noop;
          arr = arr || [];
          var results = [];
          var counter = 0;
          var _iteratee = wrapAsync(iteratee);
          eachfn(arr, function(value, _, callback2) {
            var index2 = counter++;
            _iteratee(value, function(err, v) {
              results[index2] = v;
              callback2(err);
            });
          }, function(err) {
            callback(err, results);
          });
        }
        var map = doParallel(_asyncMap);
        var applyEach = applyEach$1(map);
        function doParallelLimit(fn) {
          return function(obj, limit, iteratee, callback) {
            return fn(_eachOfLimit(limit), obj, wrapAsync(iteratee), callback);
          };
        }
        var mapLimit = doParallelLimit(_asyncMap);
        var mapSeries = doLimit(mapLimit, 1);
        var applyEachSeries = applyEach$1(mapSeries);
        function arrayEach(array, iteratee) {
          var index2 = -1, length = array == null ? 0 : array.length;
          while (++index2 < length) {
            if (iteratee(array[index2], index2, array) === false) {
              break;
            }
          }
          return array;
        }
        function createBaseFor(fromRight) {
          return function(object, iteratee, keysFunc) {
            var index2 = -1, iterable = Object(object), props = keysFunc(object), length = props.length;
            while (length--) {
              var key = props[fromRight ? length : ++index2];
              if (iteratee(iterable[key], key, iterable) === false) {
                break;
              }
            }
            return object;
          };
        }
        var baseFor = createBaseFor();
        function baseForOwn(object, iteratee) {
          return object && baseFor(object, iteratee, keys);
        }
        function baseFindIndex(array, predicate, fromIndex, fromRight) {
          var length = array.length, index2 = fromIndex + (fromRight ? 1 : -1);
          while (fromRight ? index2-- : ++index2 < length) {
            if (predicate(array[index2], index2, array)) {
              return index2;
            }
          }
          return -1;
        }
        function baseIsNaN(value) {
          return value !== value;
        }
        function strictIndexOf(array, value, fromIndex) {
          var index2 = fromIndex - 1, length = array.length;
          while (++index2 < length) {
            if (array[index2] === value) {
              return index2;
            }
          }
          return -1;
        }
        function baseIndexOf(array, value, fromIndex) {
          return value === value ? strictIndexOf(array, value, fromIndex) : baseFindIndex(array, baseIsNaN, fromIndex);
        }
        var auto = function(tasks, concurrency, callback) {
          if (typeof concurrency === "function") {
            callback = concurrency;
            concurrency = null;
          }
          callback = once(callback || noop);
          var keys$$1 = keys(tasks);
          var numTasks = keys$$1.length;
          if (!numTasks) {
            return callback(null);
          }
          if (!concurrency) {
            concurrency = numTasks;
          }
          var results = {};
          var runningTasks = 0;
          var hasError = false;
          var listeners = /* @__PURE__ */ Object.create(null);
          var readyTasks = [];
          var readyToCheck = [];
          var uncheckedDependencies = {};
          baseForOwn(tasks, function(task, key) {
            if (!isArray(task)) {
              enqueueTask(key, [task]);
              readyToCheck.push(key);
              return;
            }
            var dependencies = task.slice(0, task.length - 1);
            var remainingDependencies = dependencies.length;
            if (remainingDependencies === 0) {
              enqueueTask(key, task);
              readyToCheck.push(key);
              return;
            }
            uncheckedDependencies[key] = remainingDependencies;
            arrayEach(dependencies, function(dependencyName) {
              if (!tasks[dependencyName]) {
                throw new Error("async.auto task `" + key + "` has a non-existent dependency `" + dependencyName + "` in " + dependencies.join(", "));
              }
              addListener(dependencyName, function() {
                remainingDependencies--;
                if (remainingDependencies === 0) {
                  enqueueTask(key, task);
                }
              });
            });
          });
          checkForDeadlocks();
          processQueue();
          function enqueueTask(key, task) {
            readyTasks.push(function() {
              runTask(key, task);
            });
          }
          function processQueue() {
            if (readyTasks.length === 0 && runningTasks === 0) {
              return callback(null, results);
            }
            while (readyTasks.length && runningTasks < concurrency) {
              var run2 = readyTasks.shift();
              run2();
            }
          }
          function addListener(taskName, fn) {
            var taskListeners = listeners[taskName];
            if (!taskListeners) {
              taskListeners = listeners[taskName] = [];
            }
            taskListeners.push(fn);
          }
          function taskComplete(taskName) {
            var taskListeners = listeners[taskName] || [];
            arrayEach(taskListeners, function(fn) {
              fn();
            });
            processQueue();
          }
          function runTask(key, task) {
            if (hasError) return;
            var taskCallback = onlyOnce(function(err, result) {
              runningTasks--;
              if (arguments.length > 2) {
                result = slice(arguments, 1);
              }
              if (err) {
                var safeResults = {};
                baseForOwn(results, function(val, rkey) {
                  safeResults[rkey] = val;
                });
                safeResults[key] = result;
                hasError = true;
                listeners = /* @__PURE__ */ Object.create(null);
                callback(err, safeResults);
              } else {
                results[key] = result;
                taskComplete(key);
              }
            });
            runningTasks++;
            var taskFn = wrapAsync(task[task.length - 1]);
            if (task.length > 1) {
              taskFn(results, taskCallback);
            } else {
              taskFn(taskCallback);
            }
          }
          function checkForDeadlocks() {
            var currentTask;
            var counter = 0;
            while (readyToCheck.length) {
              currentTask = readyToCheck.pop();
              counter++;
              arrayEach(getDependents(currentTask), function(dependent) {
                if (--uncheckedDependencies[dependent] === 0) {
                  readyToCheck.push(dependent);
                }
              });
            }
            if (counter !== numTasks) {
              throw new Error(
                "async.auto cannot execute tasks due to a recursive dependency"
              );
            }
          }
          function getDependents(taskName) {
            var result = [];
            baseForOwn(tasks, function(task, key) {
              if (isArray(task) && baseIndexOf(task, taskName, 0) >= 0) {
                result.push(key);
              }
            });
            return result;
          }
        };
        function arrayMap(array, iteratee) {
          var index2 = -1, length = array == null ? 0 : array.length, result = Array(length);
          while (++index2 < length) {
            result[index2] = iteratee(array[index2], index2, array);
          }
          return result;
        }
        var symbolTag = "[object Symbol]";
        function isSymbol(value) {
          return typeof value == "symbol" || isObjectLike(value) && baseGetTag(value) == symbolTag;
        }
        var INFINITY = 1 / 0;
        var symbolProto = Symbol$1 ? Symbol$1.prototype : void 0;
        var symbolToString = symbolProto ? symbolProto.toString : void 0;
        function baseToString(value) {
          if (typeof value == "string") {
            return value;
          }
          if (isArray(value)) {
            return arrayMap(value, baseToString) + "";
          }
          if (isSymbol(value)) {
            return symbolToString ? symbolToString.call(value) : "";
          }
          var result = value + "";
          return result == "0" && 1 / value == -INFINITY ? "-0" : result;
        }
        function baseSlice(array, start, end) {
          var index2 = -1, length = array.length;
          if (start < 0) {
            start = -start > length ? 0 : length + start;
          }
          end = end > length ? length : end;
          if (end < 0) {
            end += length;
          }
          length = start > end ? 0 : end - start >>> 0;
          start >>>= 0;
          var result = Array(length);
          while (++index2 < length) {
            result[index2] = array[index2 + start];
          }
          return result;
        }
        function castSlice(array, start, end) {
          var length = array.length;
          end = end === void 0 ? length : end;
          return !start && end >= length ? array : baseSlice(array, start, end);
        }
        function charsEndIndex(strSymbols, chrSymbols) {
          var index2 = strSymbols.length;
          while (index2-- && baseIndexOf(chrSymbols, strSymbols[index2], 0) > -1) {
          }
          return index2;
        }
        function charsStartIndex(strSymbols, chrSymbols) {
          var index2 = -1, length = strSymbols.length;
          while (++index2 < length && baseIndexOf(chrSymbols, strSymbols[index2], 0) > -1) {
          }
          return index2;
        }
        function asciiToArray(string) {
          return string.split("");
        }
        var rsAstralRange = "\\ud800-\\udfff";
        var rsComboMarksRange = "\\u0300-\\u036f";
        var reComboHalfMarksRange = "\\ufe20-\\ufe2f";
        var rsComboSymbolsRange = "\\u20d0-\\u20ff";
        var rsComboRange = rsComboMarksRange + reComboHalfMarksRange + rsComboSymbolsRange;
        var rsVarRange = "\\ufe0e\\ufe0f";
        var rsZWJ = "\\u200d";
        var reHasUnicode = RegExp("[" + rsZWJ + rsAstralRange + rsComboRange + rsVarRange + "]");
        function hasUnicode(string) {
          return reHasUnicode.test(string);
        }
        var rsAstralRange$1 = "\\ud800-\\udfff";
        var rsComboMarksRange$1 = "\\u0300-\\u036f";
        var reComboHalfMarksRange$1 = "\\ufe20-\\ufe2f";
        var rsComboSymbolsRange$1 = "\\u20d0-\\u20ff";
        var rsComboRange$1 = rsComboMarksRange$1 + reComboHalfMarksRange$1 + rsComboSymbolsRange$1;
        var rsVarRange$1 = "\\ufe0e\\ufe0f";
        var rsAstral = "[" + rsAstralRange$1 + "]";
        var rsCombo = "[" + rsComboRange$1 + "]";
        var rsFitz = "\\ud83c[\\udffb-\\udfff]";
        var rsModifier = "(?:" + rsCombo + "|" + rsFitz + ")";
        var rsNonAstral = "[^" + rsAstralRange$1 + "]";
        var rsRegional = "(?:\\ud83c[\\udde6-\\uddff]){2}";
        var rsSurrPair = "[\\ud800-\\udbff][\\udc00-\\udfff]";
        var rsZWJ$1 = "\\u200d";
        var reOptMod = rsModifier + "?";
        var rsOptVar = "[" + rsVarRange$1 + "]?";
        var rsOptJoin = "(?:" + rsZWJ$1 + "(?:" + [rsNonAstral, rsRegional, rsSurrPair].join("|") + ")" + rsOptVar + reOptMod + ")*";
        var rsSeq = rsOptVar + reOptMod + rsOptJoin;
        var rsSymbol = "(?:" + [rsNonAstral + rsCombo + "?", rsCombo, rsRegional, rsSurrPair, rsAstral].join("|") + ")";
        var reUnicode = RegExp(rsFitz + "(?=" + rsFitz + ")|" + rsSymbol + rsSeq, "g");
        function unicodeToArray(string) {
          return string.match(reUnicode) || [];
        }
        function stringToArray(string) {
          return hasUnicode(string) ? unicodeToArray(string) : asciiToArray(string);
        }
        function toString(value) {
          return value == null ? "" : baseToString(value);
        }
        var reTrim = /^\s+|\s+$/g;
        function trim(string, chars, guard) {
          string = toString(string);
          if (string && (guard || chars === void 0)) {
            return string.replace(reTrim, "");
          }
          if (!string || !(chars = baseToString(chars))) {
            return string;
          }
          var strSymbols = stringToArray(string), chrSymbols = stringToArray(chars), start = charsStartIndex(strSymbols, chrSymbols), end = charsEndIndex(strSymbols, chrSymbols) + 1;
          return castSlice(strSymbols, start, end).join("");
        }
        var FN_ARGS = /^(?:async\s+)?(function)?\s*[^\(]*\(\s*([^\)]*)\)/m;
        var FN_ARG_SPLIT = /,/;
        var FN_ARG = /(=.+)?(\s*)$/;
        var STRIP_COMMENTS = /((\/\/.*$)|(\/\*[\s\S]*?\*\/))/mg;
        function parseParams(func) {
          func = func.toString().replace(STRIP_COMMENTS, "");
          func = func.match(FN_ARGS)[2].replace(" ", "");
          func = func ? func.split(FN_ARG_SPLIT) : [];
          func = func.map(function(arg) {
            return trim(arg.replace(FN_ARG, ""));
          });
          return func;
        }
        function autoInject(tasks, callback) {
          var newTasks = {};
          baseForOwn(tasks, function(taskFn, key) {
            var params;
            var fnIsAsync = isAsync(taskFn);
            var hasNoDeps = !fnIsAsync && taskFn.length === 1 || fnIsAsync && taskFn.length === 0;
            if (isArray(taskFn)) {
              params = taskFn.slice(0, -1);
              taskFn = taskFn[taskFn.length - 1];
              newTasks[key] = params.concat(params.length > 0 ? newTask : taskFn);
            } else if (hasNoDeps) {
              newTasks[key] = taskFn;
            } else {
              params = parseParams(taskFn);
              if (taskFn.length === 0 && !fnIsAsync && params.length === 0) {
                throw new Error("autoInject task functions require explicit parameters.");
              }
              if (!fnIsAsync) params.pop();
              newTasks[key] = params.concat(newTask);
            }
            function newTask(results, taskCb) {
              var newArgs = arrayMap(params, function(name) {
                return results[name];
              });
              newArgs.push(taskCb);
              wrapAsync(taskFn).apply(null, newArgs);
            }
          });
          auto(newTasks, callback);
        }
        function DLL() {
          this.head = this.tail = null;
          this.length = 0;
        }
        function setInitial(dll, node) {
          dll.length = 1;
          dll.head = dll.tail = node;
        }
        DLL.prototype.removeLink = function(node) {
          if (node.prev) node.prev.next = node.next;
          else this.head = node.next;
          if (node.next) node.next.prev = node.prev;
          else this.tail = node.prev;
          node.prev = node.next = null;
          this.length -= 1;
          return node;
        };
        DLL.prototype.empty = function() {
          while (this.head) this.shift();
          return this;
        };
        DLL.prototype.insertAfter = function(node, newNode) {
          newNode.prev = node;
          newNode.next = node.next;
          if (node.next) node.next.prev = newNode;
          else this.tail = newNode;
          node.next = newNode;
          this.length += 1;
        };
        DLL.prototype.insertBefore = function(node, newNode) {
          newNode.prev = node.prev;
          newNode.next = node;
          if (node.prev) node.prev.next = newNode;
          else this.head = newNode;
          node.prev = newNode;
          this.length += 1;
        };
        DLL.prototype.unshift = function(node) {
          if (this.head) this.insertBefore(this.head, node);
          else setInitial(this, node);
        };
        DLL.prototype.push = function(node) {
          if (this.tail) this.insertAfter(this.tail, node);
          else setInitial(this, node);
        };
        DLL.prototype.shift = function() {
          return this.head && this.removeLink(this.head);
        };
        DLL.prototype.pop = function() {
          return this.tail && this.removeLink(this.tail);
        };
        DLL.prototype.toArray = function() {
          var arr = Array(this.length);
          var curr = this.head;
          for (var idx = 0; idx < this.length; idx++) {
            arr[idx] = curr.data;
            curr = curr.next;
          }
          return arr;
        };
        DLL.prototype.remove = function(testFn) {
          var curr = this.head;
          while (!!curr) {
            var next = curr.next;
            if (testFn(curr)) {
              this.removeLink(curr);
            }
            curr = next;
          }
          return this;
        };
        function queue2(worker, concurrency, payload) {
          if (concurrency == null) {
            concurrency = 1;
          } else if (concurrency === 0) {
            throw new Error("Concurrency must not be zero");
          }
          var _worker = wrapAsync(worker);
          var numRunning = 0;
          var workersList = [];
          var processingScheduled = false;
          function _insert(data, insertAtFront, callback) {
            if (callback != null && typeof callback !== "function") {
              throw new Error("task callback must be a function");
            }
            q.started = true;
            if (!isArray(data)) {
              data = [data];
            }
            if (data.length === 0 && q.idle()) {
              return setImmediate$1(function() {
                q.drain();
              });
            }
            for (var i = 0, l = data.length; i < l; i++) {
              var item = {
                data: data[i],
                callback: callback || noop
              };
              if (insertAtFront) {
                q._tasks.unshift(item);
              } else {
                q._tasks.push(item);
              }
            }
            if (!processingScheduled) {
              processingScheduled = true;
              setImmediate$1(function() {
                processingScheduled = false;
                q.process();
              });
            }
          }
          function _next(tasks) {
            return function(err) {
              numRunning -= 1;
              for (var i = 0, l = tasks.length; i < l; i++) {
                var task = tasks[i];
                var index2 = baseIndexOf(workersList, task, 0);
                if (index2 === 0) {
                  workersList.shift();
                } else if (index2 > 0) {
                  workersList.splice(index2, 1);
                }
                task.callback.apply(task, arguments);
                if (err != null) {
                  q.error(err, task.data);
                }
              }
              if (numRunning <= q.concurrency - q.buffer) {
                q.unsaturated();
              }
              if (q.idle()) {
                q.drain();
              }
              q.process();
            };
          }
          var isProcessing = false;
          var q = {
            _tasks: new DLL(),
            concurrency,
            payload,
            saturated: noop,
            unsaturated: noop,
            buffer: concurrency / 4,
            empty: noop,
            drain: noop,
            error: noop,
            started: false,
            paused: false,
            push: function(data, callback) {
              _insert(data, false, callback);
            },
            kill: function() {
              q.drain = noop;
              q._tasks.empty();
            },
            unshift: function(data, callback) {
              _insert(data, true, callback);
            },
            remove: function(testFn) {
              q._tasks.remove(testFn);
            },
            process: function() {
              if (isProcessing) {
                return;
              }
              isProcessing = true;
              while (!q.paused && numRunning < q.concurrency && q._tasks.length) {
                var tasks = [], data = [];
                var l = q._tasks.length;
                if (q.payload) l = Math.min(l, q.payload);
                for (var i = 0; i < l; i++) {
                  var node = q._tasks.shift();
                  tasks.push(node);
                  workersList.push(node);
                  data.push(node.data);
                }
                numRunning += 1;
                if (q._tasks.length === 0) {
                  q.empty();
                }
                if (numRunning === q.concurrency) {
                  q.saturated();
                }
                var cb = onlyOnce(_next(tasks));
                _worker(data, cb);
              }
              isProcessing = false;
            },
            length: function() {
              return q._tasks.length;
            },
            running: function() {
              return numRunning;
            },
            workersList: function() {
              return workersList;
            },
            idle: function() {
              return q._tasks.length + numRunning === 0;
            },
            pause: function() {
              q.paused = true;
            },
            resume: function() {
              if (q.paused === false) {
                return;
              }
              q.paused = false;
              setImmediate$1(q.process);
            }
          };
          return q;
        }
        function cargo(worker, payload) {
          return queue2(worker, 1, payload);
        }
        var eachOfSeries = doLimit(eachOfLimit, 1);
        function reduce(coll, memo, iteratee, callback) {
          callback = once(callback || noop);
          var _iteratee = wrapAsync(iteratee);
          eachOfSeries(coll, function(x, i, callback2) {
            _iteratee(memo, x, function(err, v) {
              memo = v;
              callback2(err);
            });
          }, function(err) {
            callback(err, memo);
          });
        }
        function seq() {
          var _functions = arrayMap(arguments, wrapAsync);
          return function() {
            var args = slice(arguments);
            var that = this;
            var cb = args[args.length - 1];
            if (typeof cb == "function") {
              args.pop();
            } else {
              cb = noop;
            }
            reduce(
              _functions,
              args,
              function(newargs, fn, cb2) {
                fn.apply(that, newargs.concat(function(err) {
                  var nextargs = slice(arguments, 1);
                  cb2(err, nextargs);
                }));
              },
              function(err, results) {
                cb.apply(that, [err].concat(results));
              }
            );
          };
        }
        var compose = function() {
          return seq.apply(null, slice(arguments).reverse());
        };
        var _concat = Array.prototype.concat;
        var concatLimit = function(coll, limit, iteratee, callback) {
          callback = callback || noop;
          var _iteratee = wrapAsync(iteratee);
          mapLimit(coll, limit, function(val, callback2) {
            _iteratee(val, function(err) {
              if (err) return callback2(err);
              return callback2(null, slice(arguments, 1));
            });
          }, function(err, mapResults) {
            var result = [];
            for (var i = 0; i < mapResults.length; i++) {
              if (mapResults[i]) {
                result = _concat.apply(result, mapResults[i]);
              }
            }
            return callback(err, result);
          });
        };
        var concat = doLimit(concatLimit, Infinity);
        var concatSeries = doLimit(concatLimit, 1);
        var constant = function() {
          var values = slice(arguments);
          var args = [null].concat(values);
          return function() {
            var callback = arguments[arguments.length - 1];
            return callback.apply(this, args);
          };
        };
        function identity(value) {
          return value;
        }
        function _createTester(check, getResult) {
          return function(eachfn, arr, iteratee, cb) {
            cb = cb || noop;
            var testPassed = false;
            var testResult;
            eachfn(arr, function(value, _, callback) {
              iteratee(value, function(err, result) {
                if (err) {
                  callback(err);
                } else if (check(result) && !testResult) {
                  testPassed = true;
                  testResult = getResult(true, value);
                  callback(null, breakLoop);
                } else {
                  callback();
                }
              });
            }, function(err) {
              if (err) {
                cb(err);
              } else {
                cb(null, testPassed ? testResult : getResult(false));
              }
            });
          };
        }
        function _findGetResult(v, x) {
          return x;
        }
        var detect = doParallel(_createTester(identity, _findGetResult));
        var detectLimit = doParallelLimit(_createTester(identity, _findGetResult));
        var detectSeries = doLimit(detectLimit, 1);
        function consoleFunc(name) {
          return function(fn) {
            var args = slice(arguments, 1);
            args.push(function(err) {
              var args2 = slice(arguments, 1);
              if (typeof console === "object") {
                if (err) {
                  if (console.error) {
                    console.error(err);
                  }
                } else if (console[name]) {
                  arrayEach(args2, function(x) {
                    console[name](x);
                  });
                }
              }
            });
            wrapAsync(fn).apply(null, args);
          };
        }
        var dir = consoleFunc("dir");
        function doDuring(fn, test, callback) {
          callback = onlyOnce(callback || noop);
          var _fn = wrapAsync(fn);
          var _test = wrapAsync(test);
          function next(err) {
            if (err) return callback(err);
            var args = slice(arguments, 1);
            args.push(check);
            _test.apply(this, args);
          }
          function check(err, truth) {
            if (err) return callback(err);
            if (!truth) return callback(null);
            _fn(next);
          }
          check(null, true);
        }
        function doWhilst(iteratee, test, callback) {
          callback = onlyOnce(callback || noop);
          var _iteratee = wrapAsync(iteratee);
          var next = function(err) {
            if (err) return callback(err);
            var args = slice(arguments, 1);
            if (test.apply(this, args)) return _iteratee(next);
            callback.apply(null, [null].concat(args));
          };
          _iteratee(next);
        }
        function doUntil(iteratee, test, callback) {
          doWhilst(iteratee, function() {
            return !test.apply(this, arguments);
          }, callback);
        }
        function during(test, fn, callback) {
          callback = onlyOnce(callback || noop);
          var _fn = wrapAsync(fn);
          var _test = wrapAsync(test);
          function next(err) {
            if (err) return callback(err);
            _test(check);
          }
          function check(err, truth) {
            if (err) return callback(err);
            if (!truth) return callback(null);
            _fn(next);
          }
          _test(check);
        }
        function _withoutIndex(iteratee) {
          return function(value, index2, callback) {
            return iteratee(value, callback);
          };
        }
        function eachLimit(coll, iteratee, callback) {
          eachOf(coll, _withoutIndex(wrapAsync(iteratee)), callback);
        }
        function eachLimit$1(coll, limit, iteratee, callback) {
          _eachOfLimit(limit)(coll, _withoutIndex(wrapAsync(iteratee)), callback);
        }
        var eachSeries = doLimit(eachLimit$1, 1);
        function ensureAsync(fn) {
          if (isAsync(fn)) return fn;
          return initialParams(function(args, callback) {
            var sync = true;
            args.push(function() {
              var innerArgs = arguments;
              if (sync) {
                setImmediate$1(function() {
                  callback.apply(null, innerArgs);
                });
              } else {
                callback.apply(null, innerArgs);
              }
            });
            fn.apply(this, args);
            sync = false;
          });
        }
        function notId(v) {
          return !v;
        }
        var every = doParallel(_createTester(notId, notId));
        var everyLimit = doParallelLimit(_createTester(notId, notId));
        var everySeries = doLimit(everyLimit, 1);
        function baseProperty(key) {
          return function(object) {
            return object == null ? void 0 : object[key];
          };
        }
        function filterArray(eachfn, arr, iteratee, callback) {
          var truthValues = new Array(arr.length);
          eachfn(arr, function(x, index2, callback2) {
            iteratee(x, function(err, v) {
              truthValues[index2] = !!v;
              callback2(err);
            });
          }, function(err) {
            if (err) return callback(err);
            var results = [];
            for (var i = 0; i < arr.length; i++) {
              if (truthValues[i]) results.push(arr[i]);
            }
            callback(null, results);
          });
        }
        function filterGeneric(eachfn, coll, iteratee, callback) {
          var results = [];
          eachfn(coll, function(x, index2, callback2) {
            iteratee(x, function(err, v) {
              if (err) {
                callback2(err);
              } else {
                if (v) {
                  results.push({ index: index2, value: x });
                }
                callback2();
              }
            });
          }, function(err) {
            if (err) {
              callback(err);
            } else {
              callback(null, arrayMap(results.sort(function(a, b) {
                return a.index - b.index;
              }), baseProperty("value")));
            }
          });
        }
        function _filter(eachfn, coll, iteratee, callback) {
          var filter2 = isArrayLike(coll) ? filterArray : filterGeneric;
          filter2(eachfn, coll, wrapAsync(iteratee), callback || noop);
        }
        var filter = doParallel(_filter);
        var filterLimit = doParallelLimit(_filter);
        var filterSeries = doLimit(filterLimit, 1);
        function forever(fn, errback) {
          var done = onlyOnce(errback || noop);
          var task = wrapAsync(ensureAsync(fn));
          function next(err) {
            if (err) return done(err);
            task(next);
          }
          next();
        }
        var groupByLimit = function(coll, limit, iteratee, callback) {
          callback = callback || noop;
          var _iteratee = wrapAsync(iteratee);
          mapLimit(coll, limit, function(val, callback2) {
            _iteratee(val, function(err, key) {
              if (err) return callback2(err);
              return callback2(null, { key, val });
            });
          }, function(err, mapResults) {
            var result = {};
            var hasOwnProperty2 = Object.prototype.hasOwnProperty;
            for (var i = 0; i < mapResults.length; i++) {
              if (mapResults[i]) {
                var key = mapResults[i].key;
                var val = mapResults[i].val;
                if (hasOwnProperty2.call(result, key)) {
                  result[key].push(val);
                } else {
                  result[key] = [val];
                }
              }
            }
            return callback(err, result);
          });
        };
        var groupBy = doLimit(groupByLimit, Infinity);
        var groupBySeries = doLimit(groupByLimit, 1);
        var log = consoleFunc("log");
        function mapValuesLimit(obj, limit, iteratee, callback) {
          callback = once(callback || noop);
          var newObj = {};
          var _iteratee = wrapAsync(iteratee);
          eachOfLimit(obj, limit, function(val, key, next) {
            _iteratee(val, key, function(err, result) {
              if (err) return next(err);
              newObj[key] = result;
              next();
            });
          }, function(err) {
            callback(err, newObj);
          });
        }
        var mapValues = doLimit(mapValuesLimit, Infinity);
        var mapValuesSeries = doLimit(mapValuesLimit, 1);
        function has(obj, key) {
          return key in obj;
        }
        function memoize(fn, hasher) {
          var memo = /* @__PURE__ */ Object.create(null);
          var queues = /* @__PURE__ */ Object.create(null);
          hasher = hasher || identity;
          var _fn = wrapAsync(fn);
          var memoized = initialParams(function memoized2(args, callback) {
            var key = hasher.apply(null, args);
            if (has(memo, key)) {
              setImmediate$1(function() {
                callback.apply(null, memo[key]);
              });
            } else if (has(queues, key)) {
              queues[key].push(callback);
            } else {
              queues[key] = [callback];
              _fn.apply(null, args.concat(function() {
                var args2 = slice(arguments);
                memo[key] = args2;
                var q = queues[key];
                delete queues[key];
                for (var i = 0, l = q.length; i < l; i++) {
                  q[i].apply(null, args2);
                }
              }));
            }
          });
          memoized.memo = memo;
          memoized.unmemoized = fn;
          return memoized;
        }
        var _defer$1;
        if (hasNextTick) {
          _defer$1 = process.nextTick;
        } else if (hasSetImmediate) {
          _defer$1 = setImmediate;
        } else {
          _defer$1 = fallback;
        }
        var nextTick = wrap(_defer$1);
        function _parallel(eachfn, tasks, callback) {
          callback = callback || noop;
          var results = isArrayLike(tasks) ? [] : {};
          eachfn(tasks, function(task, key, callback2) {
            wrapAsync(task)(function(err, result) {
              if (arguments.length > 2) {
                result = slice(arguments, 1);
              }
              results[key] = result;
              callback2(err);
            });
          }, function(err) {
            callback(err, results);
          });
        }
        function parallelLimit(tasks, callback) {
          _parallel(eachOf, tasks, callback);
        }
        function parallelLimit$1(tasks, limit, callback) {
          _parallel(_eachOfLimit(limit), tasks, callback);
        }
        var queue$1 = function(worker, concurrency) {
          var _worker = wrapAsync(worker);
          return queue2(function(items, cb) {
            _worker(items[0], cb);
          }, concurrency, 1);
        };
        var priorityQueue = function(worker, concurrency) {
          var q = queue$1(worker, concurrency);
          q.push = function(data, priority, callback) {
            if (callback == null) callback = noop;
            if (typeof callback !== "function") {
              throw new Error("task callback must be a function");
            }
            q.started = true;
            if (!isArray(data)) {
              data = [data];
            }
            if (data.length === 0) {
              return setImmediate$1(function() {
                q.drain();
              });
            }
            priority = priority || 0;
            var nextNode = q._tasks.head;
            while (nextNode && priority >= nextNode.priority) {
              nextNode = nextNode.next;
            }
            for (var i = 0, l = data.length; i < l; i++) {
              var item = {
                data: data[i],
                priority,
                callback
              };
              if (nextNode) {
                q._tasks.insertBefore(nextNode, item);
              } else {
                q._tasks.push(item);
              }
            }
            setImmediate$1(q.process);
          };
          delete q.unshift;
          return q;
        };
        function race(tasks, callback) {
          callback = once(callback || noop);
          if (!isArray(tasks)) return callback(new TypeError("First argument to race must be an array of functions"));
          if (!tasks.length) return callback();
          for (var i = 0, l = tasks.length; i < l; i++) {
            wrapAsync(tasks[i])(callback);
          }
        }
        function reduceRight(array, memo, iteratee, callback) {
          var reversed = slice(array).reverse();
          reduce(reversed, memo, iteratee, callback);
        }
        function reflect(fn) {
          var _fn = wrapAsync(fn);
          return initialParams(function reflectOn(args, reflectCallback) {
            args.push(function callback(error, cbArg) {
              if (error) {
                reflectCallback(null, { error });
              } else {
                var value;
                if (arguments.length <= 2) {
                  value = cbArg;
                } else {
                  value = slice(arguments, 1);
                }
                reflectCallback(null, { value });
              }
            });
            return _fn.apply(this, args);
          });
        }
        function reflectAll(tasks) {
          var results;
          if (isArray(tasks)) {
            results = arrayMap(tasks, reflect);
          } else {
            results = {};
            baseForOwn(tasks, function(task, key) {
              results[key] = reflect.call(this, task);
            });
          }
          return results;
        }
        function reject$1(eachfn, arr, iteratee, callback) {
          _filter(eachfn, arr, function(value, cb) {
            iteratee(value, function(err, v) {
              cb(err, !v);
            });
          }, callback);
        }
        var reject = doParallel(reject$1);
        var rejectLimit = doParallelLimit(reject$1);
        var rejectSeries = doLimit(rejectLimit, 1);
        function constant$1(value) {
          return function() {
            return value;
          };
        }
        function retry(opts, task, callback) {
          var DEFAULT_TIMES = 5;
          var DEFAULT_INTERVAL = 0;
          var options = {
            times: DEFAULT_TIMES,
            intervalFunc: constant$1(DEFAULT_INTERVAL)
          };
          function parseTimes(acc, t) {
            if (typeof t === "object") {
              acc.times = +t.times || DEFAULT_TIMES;
              acc.intervalFunc = typeof t.interval === "function" ? t.interval : constant$1(+t.interval || DEFAULT_INTERVAL);
              acc.errorFilter = t.errorFilter;
            } else if (typeof t === "number" || typeof t === "string") {
              acc.times = +t || DEFAULT_TIMES;
            } else {
              throw new Error("Invalid arguments for async.retry");
            }
          }
          if (arguments.length < 3 && typeof opts === "function") {
            callback = task || noop;
            task = opts;
          } else {
            parseTimes(options, opts);
            callback = callback || noop;
          }
          if (typeof task !== "function") {
            throw new Error("Invalid arguments for async.retry");
          }
          var _task = wrapAsync(task);
          var attempt = 1;
          function retryAttempt() {
            _task(function(err) {
              if (err && attempt++ < options.times && (typeof options.errorFilter != "function" || options.errorFilter(err))) {
                setTimeout(retryAttempt, options.intervalFunc(attempt));
              } else {
                callback.apply(null, arguments);
              }
            });
          }
          retryAttempt();
        }
        var retryable = function(opts, task) {
          if (!task) {
            task = opts;
            opts = null;
          }
          var _task = wrapAsync(task);
          return initialParams(function(args, callback) {
            function taskFn(cb) {
              _task.apply(null, args.concat(cb));
            }
            if (opts) retry(opts, taskFn, callback);
            else retry(taskFn, callback);
          });
        };
        function series(tasks, callback) {
          _parallel(eachOfSeries, tasks, callback);
        }
        var some = doParallel(_createTester(Boolean, identity));
        var someLimit = doParallelLimit(_createTester(Boolean, identity));
        var someSeries = doLimit(someLimit, 1);
        function sortBy(coll, iteratee, callback) {
          var _iteratee = wrapAsync(iteratee);
          map(coll, function(x, callback2) {
            _iteratee(x, function(err, criteria) {
              if (err) return callback2(err);
              callback2(null, { value: x, criteria });
            });
          }, function(err, results) {
            if (err) return callback(err);
            callback(null, arrayMap(results.sort(comparator), baseProperty("value")));
          });
          function comparator(left, right) {
            var a = left.criteria, b = right.criteria;
            return a < b ? -1 : a > b ? 1 : 0;
          }
        }
        function timeout(asyncFn, milliseconds, info) {
          var fn = wrapAsync(asyncFn);
          return initialParams(function(args, callback) {
            var timedOut = false;
            var timer;
            function timeoutCallback() {
              var name = asyncFn.name || "anonymous";
              var error = new Error('Callback function "' + name + '" timed out.');
              error.code = "ETIMEDOUT";
              if (info) {
                error.info = info;
              }
              timedOut = true;
              callback(error);
            }
            args.push(function() {
              if (!timedOut) {
                callback.apply(null, arguments);
                clearTimeout(timer);
              }
            });
            timer = setTimeout(timeoutCallback, milliseconds);
            fn.apply(null, args);
          });
        }
        var nativeCeil = Math.ceil;
        var nativeMax = Math.max;
        function baseRange(start, end, step, fromRight) {
          var index2 = -1, length = nativeMax(nativeCeil((end - start) / (step || 1)), 0), result = Array(length);
          while (length--) {
            result[fromRight ? length : ++index2] = start;
            start += step;
          }
          return result;
        }
        function timeLimit(count, limit, iteratee, callback) {
          var _iteratee = wrapAsync(iteratee);
          mapLimit(baseRange(0, count, 1), limit, _iteratee, callback);
        }
        var times = doLimit(timeLimit, Infinity);
        var timesSeries = doLimit(timeLimit, 1);
        function transform(coll, accumulator, iteratee, callback) {
          if (arguments.length <= 3) {
            callback = iteratee;
            iteratee = accumulator;
            accumulator = isArray(coll) ? [] : {};
          }
          callback = once(callback || noop);
          var _iteratee = wrapAsync(iteratee);
          eachOf(coll, function(v, k, cb) {
            _iteratee(accumulator, v, k, cb);
          }, function(err) {
            callback(err, accumulator);
          });
        }
        function tryEach(tasks, callback) {
          var error = null;
          var result;
          callback = callback || noop;
          eachSeries(tasks, function(task, callback2) {
            wrapAsync(task)(function(err, res) {
              if (arguments.length > 2) {
                result = slice(arguments, 1);
              } else {
                result = res;
              }
              error = err;
              callback2(!err);
            });
          }, function() {
            callback(error, result);
          });
        }
        function unmemoize(fn) {
          return function() {
            return (fn.unmemoized || fn).apply(null, arguments);
          };
        }
        function whilst(test, iteratee, callback) {
          callback = onlyOnce(callback || noop);
          var _iteratee = wrapAsync(iteratee);
          if (!test()) return callback(null);
          var next = function(err) {
            if (err) return callback(err);
            if (test()) return _iteratee(next);
            var args = slice(arguments, 1);
            callback.apply(null, [null].concat(args));
          };
          _iteratee(next);
        }
        function until(test, iteratee, callback) {
          whilst(function() {
            return !test.apply(this, arguments);
          }, iteratee, callback);
        }
        var waterfall = function(tasks, callback) {
          callback = once(callback || noop);
          if (!isArray(tasks)) return callback(new Error("First argument to waterfall must be an array of functions"));
          if (!tasks.length) return callback();
          var taskIndex = 0;
          function nextTask(args) {
            var task = wrapAsync(tasks[taskIndex++]);
            args.push(onlyOnce(next));
            task.apply(null, args);
          }
          function next(err) {
            if (err || taskIndex === tasks.length) {
              return callback.apply(null, arguments);
            }
            nextTask(slice(arguments, 1));
          }
          nextTask([]);
        };
        var index = {
          apply,
          applyEach,
          applyEachSeries,
          asyncify,
          auto,
          autoInject,
          cargo,
          compose,
          concat,
          concatLimit,
          concatSeries,
          constant,
          detect,
          detectLimit,
          detectSeries,
          dir,
          doDuring,
          doUntil,
          doWhilst,
          during,
          each: eachLimit,
          eachLimit: eachLimit$1,
          eachOf,
          eachOfLimit,
          eachOfSeries,
          eachSeries,
          ensureAsync,
          every,
          everyLimit,
          everySeries,
          filter,
          filterLimit,
          filterSeries,
          forever,
          groupBy,
          groupByLimit,
          groupBySeries,
          log,
          map,
          mapLimit,
          mapSeries,
          mapValues,
          mapValuesLimit,
          mapValuesSeries,
          memoize,
          nextTick,
          parallel: parallelLimit,
          parallelLimit: parallelLimit$1,
          priorityQueue,
          queue: queue$1,
          race,
          reduce,
          reduceRight,
          reflect,
          reflectAll,
          reject,
          rejectLimit,
          rejectSeries,
          retry,
          retryable,
          seq,
          series,
          setImmediate: setImmediate$1,
          some,
          someLimit,
          someSeries,
          sortBy,
          timeout,
          times,
          timesLimit: timeLimit,
          timesSeries,
          transform,
          tryEach,
          unmemoize,
          until,
          waterfall,
          whilst,
          // aliases
          all: every,
          allLimit: everyLimit,
          allSeries: everySeries,
          any: some,
          anyLimit: someLimit,
          anySeries: someSeries,
          find: detect,
          findLimit: detectLimit,
          findSeries: detectSeries,
          forEach: eachLimit,
          forEachSeries: eachSeries,
          forEachLimit: eachLimit$1,
          forEachOf: eachOf,
          forEachOfSeries: eachOfSeries,
          forEachOfLimit: eachOfLimit,
          inject: reduce,
          foldl: reduce,
          foldr: reduceRight,
          select: filter,
          selectLimit: filterLimit,
          selectSeries: filterSeries,
          wrapSync: asyncify
        };
        exports2["default"] = index;
        exports2.apply = apply;
        exports2.applyEach = applyEach;
        exports2.applyEachSeries = applyEachSeries;
        exports2.asyncify = asyncify;
        exports2.auto = auto;
        exports2.autoInject = autoInject;
        exports2.cargo = cargo;
        exports2.compose = compose;
        exports2.concat = concat;
        exports2.concatLimit = concatLimit;
        exports2.concatSeries = concatSeries;
        exports2.constant = constant;
        exports2.detect = detect;
        exports2.detectLimit = detectLimit;
        exports2.detectSeries = detectSeries;
        exports2.dir = dir;
        exports2.doDuring = doDuring;
        exports2.doUntil = doUntil;
        exports2.doWhilst = doWhilst;
        exports2.during = during;
        exports2.each = eachLimit;
        exports2.eachLimit = eachLimit$1;
        exports2.eachOf = eachOf;
        exports2.eachOfLimit = eachOfLimit;
        exports2.eachOfSeries = eachOfSeries;
        exports2.eachSeries = eachSeries;
        exports2.ensureAsync = ensureAsync;
        exports2.every = every;
        exports2.everyLimit = everyLimit;
        exports2.everySeries = everySeries;
        exports2.filter = filter;
        exports2.filterLimit = filterLimit;
        exports2.filterSeries = filterSeries;
        exports2.forever = forever;
        exports2.groupBy = groupBy;
        exports2.groupByLimit = groupByLimit;
        exports2.groupBySeries = groupBySeries;
        exports2.log = log;
        exports2.map = map;
        exports2.mapLimit = mapLimit;
        exports2.mapSeries = mapSeries;
        exports2.mapValues = mapValues;
        exports2.mapValuesLimit = mapValuesLimit;
        exports2.mapValuesSeries = mapValuesSeries;
        exports2.memoize = memoize;
        exports2.nextTick = nextTick;
        exports2.parallel = parallelLimit;
        exports2.parallelLimit = parallelLimit$1;
        exports2.priorityQueue = priorityQueue;
        exports2.queue = queue$1;
        exports2.race = race;
        exports2.reduce = reduce;
        exports2.reduceRight = reduceRight;
        exports2.reflect = reflect;
        exports2.reflectAll = reflectAll;
        exports2.reject = reject;
        exports2.rejectLimit = rejectLimit;
        exports2.rejectSeries = rejectSeries;
        exports2.retry = retry;
        exports2.retryable = retryable;
        exports2.seq = seq;
        exports2.series = series;
        exports2.setImmediate = setImmediate$1;
        exports2.some = some;
        exports2.someLimit = someLimit;
        exports2.someSeries = someSeries;
        exports2.sortBy = sortBy;
        exports2.timeout = timeout;
        exports2.times = times;
        exports2.timesLimit = timeLimit;
        exports2.timesSeries = timesSeries;
        exports2.transform = transform;
        exports2.tryEach = tryEach;
        exports2.unmemoize = unmemoize;
        exports2.until = until;
        exports2.waterfall = waterfall;
        exports2.whilst = whilst;
        exports2.all = every;
        exports2.allLimit = everyLimit;
        exports2.allSeries = everySeries;
        exports2.any = some;
        exports2.anyLimit = someLimit;
        exports2.anySeries = someSeries;
        exports2.find = detect;
        exports2.findLimit = detectLimit;
        exports2.findSeries = detectSeries;
        exports2.forEach = eachLimit;
        exports2.forEachSeries = eachSeries;
        exports2.forEachLimit = eachLimit$1;
        exports2.forEachOf = eachOf;
        exports2.forEachOfSeries = eachOfSeries;
        exports2.forEachOfLimit = eachOfLimit;
        exports2.inject = reduce;
        exports2.foldl = reduce;
        exports2.foldr = reduceRight;
        exports2.select = filter;
        exports2.selectLimit = filterLimit;
        exports2.selectSeries = filterSeries;
        exports2.wrapSync = asyncify;
        Object.defineProperty(exports2, "__esModule", { value: true });
      });
    }
  });

  // node_modules/doublearray/doublearray.js
  var require_doublearray = __commonJS({
    "node_modules/doublearray/doublearray.js"(exports, module) {
      (function() {
        "use strict";
        var TERM_CHAR = "\0", TERM_CODE = 0, ROOT_ID = 0, NOT_FOUND = -1, BASE_SIGNED = true, CHECK_SIGNED = true, BASE_BYTES = 4, CHECK_BYTES = 4, MEMORY_EXPAND_RATIO = 2;
        var newBC = function(initial_size) {
          if (initial_size == null) {
            initial_size = 1024;
          }
          var initBase = function(_base, start, end) {
            for (var i = start; i < end; i++) {
              _base[i] = -i + 1;
            }
            if (0 < check.array[check.array.length - 1]) {
              var last_used_id = check.array.length - 2;
              while (0 < check.array[last_used_id]) {
                last_used_id--;
              }
              _base[start] = -last_used_id;
            }
          };
          var initCheck = function(_check, start, end) {
            for (var i = start; i < end; i++) {
              _check[i] = -i - 1;
            }
          };
          var realloc = function(min_size) {
            var new_size = min_size * MEMORY_EXPAND_RATIO;
            var base_new_array = newArrayBuffer(base.signed, base.bytes, new_size);
            initBase(base_new_array, base.array.length, new_size);
            base_new_array.set(base.array);
            base.array = null;
            base.array = base_new_array;
            var check_new_array = newArrayBuffer(check.signed, check.bytes, new_size);
            initCheck(check_new_array, check.array.length, new_size);
            check_new_array.set(check.array);
            check.array = null;
            check.array = check_new_array;
          };
          var first_unused_node = ROOT_ID + 1;
          var base = {
            signed: BASE_SIGNED,
            bytes: BASE_BYTES,
            array: newArrayBuffer(BASE_SIGNED, BASE_BYTES, initial_size)
          };
          var check = {
            signed: CHECK_SIGNED,
            bytes: CHECK_BYTES,
            array: newArrayBuffer(CHECK_SIGNED, CHECK_BYTES, initial_size)
          };
          base.array[ROOT_ID] = 1;
          check.array[ROOT_ID] = ROOT_ID;
          initBase(base.array, ROOT_ID + 1, base.array.length);
          initCheck(check.array, ROOT_ID + 1, check.array.length);
          return {
            getBaseBuffer: function() {
              return base.array;
            },
            getCheckBuffer: function() {
              return check.array;
            },
            loadBaseBuffer: function(base_buffer) {
              base.array = base_buffer;
              return this;
            },
            loadCheckBuffer: function(check_buffer) {
              check.array = check_buffer;
              return this;
            },
            size: function() {
              return Math.max(base.array.length, check.array.length);
            },
            getBase: function(index) {
              if (base.array.length - 1 < index) {
                return -index + 1;
              }
              return base.array[index];
            },
            getCheck: function(index) {
              if (check.array.length - 1 < index) {
                return -index - 1;
              }
              return check.array[index];
            },
            setBase: function(index, base_value) {
              if (base.array.length - 1 < index) {
                realloc(index);
              }
              base.array[index] = base_value;
            },
            setCheck: function(index, check_value) {
              if (check.array.length - 1 < index) {
                realloc(index);
              }
              check.array[index] = check_value;
            },
            setFirstUnusedNode: function(index) {
              first_unused_node = index;
            },
            getFirstUnusedNode: function() {
              return first_unused_node;
            },
            shrink: function() {
              var last_index = this.size() - 1;
              while (true) {
                if (0 <= check.array[last_index]) {
                  break;
                }
                last_index--;
              }
              base.array = base.array.subarray(0, last_index + 2);
              check.array = check.array.subarray(0, last_index + 2);
            },
            calc: function() {
              var unused_count = 0;
              var size = check.array.length;
              for (var i = 0; i < size; i++) {
                if (check.array[i] < 0) {
                  unused_count++;
                }
              }
              return {
                all: size,
                unused: unused_count,
                efficiency: (size - unused_count) / size
              };
            },
            dump: function() {
              var dump_base = "";
              var dump_check = "";
              var i;
              for (i = 0; i < base.array.length; i++) {
                dump_base = dump_base + " " + this.getBase(i);
              }
              for (i = 0; i < check.array.length; i++) {
                dump_check = dump_check + " " + this.getCheck(i);
              }
              console.log("base:" + dump_base);
              console.log("chck:" + dump_check);
              return "base:" + dump_base + " chck:" + dump_check;
            }
          };
        };
        function DoubleArrayBuilder(initial_size) {
          this.bc = newBC(initial_size);
          this.keys = [];
        }
        DoubleArrayBuilder.prototype.append = function(key, record2) {
          this.keys.push({ k: key, v: record2 });
          return this;
        };
        DoubleArrayBuilder.prototype.build = function(keys, sorted) {
          if (keys == null) {
            keys = this.keys;
          }
          if (keys == null) {
            return new DoubleArray(this.bc);
          }
          if (sorted == null) {
            sorted = false;
          }
          var buff_keys = keys.map(function(k) {
            return {
              k: stringToUtf8Bytes(k.k + TERM_CHAR),
              v: k.v
            };
          });
          if (sorted) {
            this.keys = buff_keys;
          } else {
            this.keys = buff_keys.sort(function(k1, k2) {
              var b1 = k1.k;
              var b2 = k2.k;
              var min_length = Math.min(b1.length, b2.length);
              for (var pos = 0; pos < min_length; pos++) {
                if (b1[pos] === b2[pos]) {
                  continue;
                }
                return b1[pos] - b2[pos];
              }
              return b1.length - b2.length;
            });
          }
          buff_keys = null;
          this._build(ROOT_ID, 0, 0, this.keys.length);
          return new DoubleArray(this.bc);
        };
        DoubleArrayBuilder.prototype._build = function(parent_index, position, start, length) {
          var children_info = this.getChildrenInfo(position, start, length);
          var _base = this.findAllocatableBase(children_info);
          this.setBC(parent_index, children_info, _base);
          for (var i = 0; i < children_info.length; i = i + 3) {
            var child_code = children_info[i];
            if (child_code === TERM_CODE) {
              continue;
            }
            var child_start = children_info[i + 1];
            var child_len = children_info[i + 2];
            var child_index = _base + child_code;
            this._build(child_index, position + 1, child_start, child_len);
          }
        };
        DoubleArrayBuilder.prototype.getChildrenInfo = function(position, start, length) {
          var current_char = this.keys[start].k[position];
          var i = 0;
          var children_info = new Int32Array(length * 3);
          children_info[i++] = current_char;
          children_info[i++] = start;
          var next_pos = start;
          var start_pos = start;
          for (; next_pos < start + length; next_pos++) {
            var next_char = this.keys[next_pos].k[position];
            if (current_char !== next_char) {
              children_info[i++] = next_pos - start_pos;
              children_info[i++] = next_char;
              children_info[i++] = next_pos;
              current_char = next_char;
              start_pos = next_pos;
            }
          }
          children_info[i++] = next_pos - start_pos;
          children_info = children_info.subarray(0, i);
          return children_info;
        };
        DoubleArrayBuilder.prototype.setBC = function(parent_id, children_info, _base) {
          var bc = this.bc;
          bc.setBase(parent_id, _base);
          var i;
          for (i = 0; i < children_info.length; i = i + 3) {
            var code = children_info[i];
            var child_id = _base + code;
            var prev_unused_id = -bc.getBase(child_id);
            var next_unused_id = -bc.getCheck(child_id);
            if (child_id !== bc.getFirstUnusedNode()) {
              bc.setCheck(prev_unused_id, -next_unused_id);
            } else {
              bc.setFirstUnusedNode(next_unused_id);
            }
            bc.setBase(next_unused_id, -prev_unused_id);
            var check = parent_id;
            bc.setCheck(child_id, check);
            if (code === TERM_CODE) {
              var start_pos = children_info[i + 1];
              var value = this.keys[start_pos].v;
              if (value == null) {
                value = 0;
              }
              var base = -value - 1;
              bc.setBase(child_id, base);
            }
          }
        };
        DoubleArrayBuilder.prototype.findAllocatableBase = function(children_info) {
          var bc = this.bc;
          var _base;
          var curr = bc.getFirstUnusedNode();
          while (true) {
            _base = curr - children_info[0];
            if (_base < 0) {
              curr = -bc.getCheck(curr);
              continue;
            }
            var empty_area_found = true;
            for (var i = 0; i < children_info.length; i = i + 3) {
              var code = children_info[i];
              var candidate_id = _base + code;
              if (!this.isUnusedNode(candidate_id)) {
                curr = -bc.getCheck(curr);
                empty_area_found = false;
                break;
              }
            }
            if (empty_area_found) {
              return _base;
            }
          }
        };
        DoubleArrayBuilder.prototype.isUnusedNode = function(index) {
          var bc = this.bc;
          var check = bc.getCheck(index);
          if (index === ROOT_ID) {
            return false;
          }
          if (check < 0) {
            return true;
          }
          return false;
        };
        function DoubleArray(bc) {
          this.bc = bc;
          this.bc.shrink();
        }
        DoubleArray.prototype.contain = function(key) {
          var bc = this.bc;
          key += TERM_CHAR;
          var buffer = stringToUtf8Bytes(key);
          var parent = ROOT_ID;
          var child = NOT_FOUND;
          for (var i = 0; i < buffer.length; i++) {
            var code = buffer[i];
            child = this.traverse(parent, code);
            if (child === NOT_FOUND) {
              return false;
            }
            if (bc.getBase(child) <= 0) {
              return true;
            } else {
              parent = child;
              continue;
            }
          }
          return false;
        };
        DoubleArray.prototype.lookup = function(key) {
          key += TERM_CHAR;
          var buffer = stringToUtf8Bytes(key);
          var parent = ROOT_ID;
          var child = NOT_FOUND;
          for (var i = 0; i < buffer.length; i++) {
            var code = buffer[i];
            child = this.traverse(parent, code);
            if (child === NOT_FOUND) {
              return NOT_FOUND;
            }
            parent = child;
          }
          var base = this.bc.getBase(child);
          if (base <= 0) {
            return -base - 1;
          } else {
            return NOT_FOUND;
          }
        };
        DoubleArray.prototype.commonPrefixSearch = function(key) {
          var buffer = stringToUtf8Bytes(key);
          var parent = ROOT_ID;
          var child = NOT_FOUND;
          var result = [];
          for (var i = 0; i < buffer.length; i++) {
            var code = buffer[i];
            child = this.traverse(parent, code);
            if (child !== NOT_FOUND) {
              parent = child;
              var grand_child = this.traverse(child, TERM_CODE);
              if (grand_child !== NOT_FOUND) {
                var base = this.bc.getBase(grand_child);
                var r = {};
                if (base <= 0) {
                  r.v = -base - 1;
                }
                r.k = utf8BytesToString(arrayCopy(buffer, 0, i + 1));
                result.push(r);
              }
              continue;
            } else {
              break;
            }
          }
          return result;
        };
        DoubleArray.prototype.traverse = function(parent, code) {
          var child = this.bc.getBase(parent) + code;
          if (this.bc.getCheck(child) === parent) {
            return child;
          } else {
            return NOT_FOUND;
          }
        };
        DoubleArray.prototype.size = function() {
          return this.bc.size();
        };
        DoubleArray.prototype.calc = function() {
          return this.bc.calc();
        };
        DoubleArray.prototype.dump = function() {
          return this.bc.dump();
        };
        var newArrayBuffer = function(signed, bytes, size) {
          if (signed) {
            switch (bytes) {
              case 1:
                return new Int8Array(size);
              case 2:
                return new Int16Array(size);
              case 4:
                return new Int32Array(size);
              default:
                throw new RangeError("Invalid newArray parameter element_bytes:" + bytes);
            }
          } else {
            switch (bytes) {
              case 1:
                return new Uint8Array(size);
              case 2:
                return new Uint16Array(size);
              case 4:
                return new Uint32Array(size);
              default:
                throw new RangeError("Invalid newArray parameter element_bytes:" + bytes);
            }
          }
        };
        var arrayCopy = function(src, src_offset, length) {
          var buffer = new ArrayBuffer(length);
          var dstU8 = new Uint8Array(buffer, 0, length);
          var srcU8 = src.subarray(src_offset, length);
          dstU8.set(srcU8);
          return dstU8;
        };
        var stringToUtf8Bytes = function(str) {
          var bytes = new Uint8Array(new ArrayBuffer(str.length * 4));
          var i = 0, j = 0;
          while (i < str.length) {
            var unicode_code;
            var utf16_code = str.charCodeAt(i++);
            if (utf16_code >= 55296 && utf16_code <= 56319) {
              var upper = utf16_code;
              var lower = str.charCodeAt(i++);
              if (lower >= 56320 && lower <= 57343) {
                unicode_code = (upper - 55296) * (1 << 10) + (1 << 16) + (lower - 56320);
              } else {
                return null;
              }
            } else {
              unicode_code = utf16_code;
            }
            if (unicode_code < 128) {
              bytes[j++] = unicode_code;
            } else if (unicode_code < 1 << 11) {
              bytes[j++] = unicode_code >>> 6 | 192;
              bytes[j++] = unicode_code & 63 | 128;
            } else if (unicode_code < 1 << 16) {
              bytes[j++] = unicode_code >>> 12 | 224;
              bytes[j++] = unicode_code >> 6 & 63 | 128;
              bytes[j++] = unicode_code & 63 | 128;
            } else if (unicode_code < 1 << 21) {
              bytes[j++] = unicode_code >>> 18 | 240;
              bytes[j++] = unicode_code >> 12 & 63 | 128;
              bytes[j++] = unicode_code >> 6 & 63 | 128;
              bytes[j++] = unicode_code & 63 | 128;
            } else {
            }
          }
          return bytes.subarray(0, j);
        };
        var utf8BytesToString = function(bytes) {
          var str = "";
          var code, b1, b2, b3, b4, upper, lower;
          var i = 0;
          while (i < bytes.length) {
            b1 = bytes[i++];
            if (b1 < 128) {
              code = b1;
            } else if (b1 >> 5 === 6) {
              b2 = bytes[i++];
              code = (b1 & 31) << 6 | b2 & 63;
            } else if (b1 >> 4 === 14) {
              b2 = bytes[i++];
              b3 = bytes[i++];
              code = (b1 & 15) << 12 | (b2 & 63) << 6 | b3 & 63;
            } else {
              b2 = bytes[i++];
              b3 = bytes[i++];
              b4 = bytes[i++];
              code = (b1 & 7) << 18 | (b2 & 63) << 12 | (b3 & 63) << 6 | b4 & 63;
            }
            if (code < 65536) {
              str += String.fromCharCode(code);
            } else {
              code -= 65536;
              upper = 55296 | code >> 10;
              lower = 56320 | code & 1023;
              str += String.fromCharCode(upper, lower);
            }
          }
          return str;
        };
        var doublearray = {
          builder: function(initial_size) {
            return new DoubleArrayBuilder(initial_size);
          },
          load: function(base_buffer, check_buffer) {
            var bc = newBC(0);
            bc.loadBaseBuffer(base_buffer);
            bc.loadCheckBuffer(check_buffer);
            return new DoubleArray(bc);
          }
        };
        if ("undefined" === typeof module) {
          window.doublearray = doublearray;
        } else {
          module.exports = doublearray;
        }
      })();
    }
  });

  // node_modules/kuromoji/src/util/ByteBuffer.js
  var require_ByteBuffer = __commonJS({
    "node_modules/kuromoji/src/util/ByteBuffer.js"(exports, module) {
      "use strict";
      var stringToUtf8Bytes = function(str) {
        var bytes = new Uint8Array(str.length * 4);
        var i = 0, j = 0;
        while (i < str.length) {
          var unicode_code;
          var utf16_code = str.charCodeAt(i++);
          if (utf16_code >= 55296 && utf16_code <= 56319) {
            var upper = utf16_code;
            var lower = str.charCodeAt(i++);
            if (lower >= 56320 && lower <= 57343) {
              unicode_code = (upper - 55296) * (1 << 10) + (1 << 16) + (lower - 56320);
            } else {
              return null;
            }
          } else {
            unicode_code = utf16_code;
          }
          if (unicode_code < 128) {
            bytes[j++] = unicode_code;
          } else if (unicode_code < 1 << 11) {
            bytes[j++] = unicode_code >>> 6 | 192;
            bytes[j++] = unicode_code & 63 | 128;
          } else if (unicode_code < 1 << 16) {
            bytes[j++] = unicode_code >>> 12 | 224;
            bytes[j++] = unicode_code >> 6 & 63 | 128;
            bytes[j++] = unicode_code & 63 | 128;
          } else if (unicode_code < 1 << 21) {
            bytes[j++] = unicode_code >>> 18 | 240;
            bytes[j++] = unicode_code >> 12 & 63 | 128;
            bytes[j++] = unicode_code >> 6 & 63 | 128;
            bytes[j++] = unicode_code & 63 | 128;
          } else {
          }
        }
        return bytes.subarray(0, j);
      };
      var utf8BytesToString = function(bytes) {
        var str = "";
        var code, b1, b2, b3, b4, upper, lower;
        var i = 0;
        while (i < bytes.length) {
          b1 = bytes[i++];
          if (b1 < 128) {
            code = b1;
          } else if (b1 >> 5 === 6) {
            b2 = bytes[i++];
            code = (b1 & 31) << 6 | b2 & 63;
          } else if (b1 >> 4 === 14) {
            b2 = bytes[i++];
            b3 = bytes[i++];
            code = (b1 & 15) << 12 | (b2 & 63) << 6 | b3 & 63;
          } else {
            b2 = bytes[i++];
            b3 = bytes[i++];
            b4 = bytes[i++];
            code = (b1 & 7) << 18 | (b2 & 63) << 12 | (b3 & 63) << 6 | b4 & 63;
          }
          if (code < 65536) {
            str += String.fromCharCode(code);
          } else {
            code -= 65536;
            upper = 55296 | code >> 10;
            lower = 56320 | code & 1023;
            str += String.fromCharCode(upper, lower);
          }
        }
        return str;
      };
      function ByteBuffer(arg) {
        var initial_size;
        if (arg == null) {
          initial_size = 1024 * 1024;
        } else if (typeof arg === "number") {
          initial_size = arg;
        } else if (arg instanceof Uint8Array) {
          this.buffer = arg;
          this.position = 0;
          return;
        } else {
          throw typeof arg + " is invalid parameter type for ByteBuffer constructor";
        }
        this.buffer = new Uint8Array(initial_size);
        this.position = 0;
      }
      ByteBuffer.prototype.size = function() {
        return this.buffer.length;
      };
      ByteBuffer.prototype.reallocate = function() {
        var new_array = new Uint8Array(this.buffer.length * 2);
        new_array.set(this.buffer);
        this.buffer = new_array;
      };
      ByteBuffer.prototype.shrink = function() {
        this.buffer = this.buffer.subarray(0, this.position);
        return this.buffer;
      };
      ByteBuffer.prototype.put = function(b) {
        if (this.buffer.length < this.position + 1) {
          this.reallocate();
        }
        this.buffer[this.position++] = b;
      };
      ByteBuffer.prototype.get = function(index) {
        if (index == null) {
          index = this.position;
          this.position += 1;
        }
        if (this.buffer.length < index + 1) {
          return 0;
        }
        return this.buffer[index];
      };
      ByteBuffer.prototype.putShort = function(num) {
        if (65535 < num) {
          throw num + " is over short value";
        }
        var lower = 255 & num;
        var upper = (65280 & num) >> 8;
        this.put(lower);
        this.put(upper);
      };
      ByteBuffer.prototype.getShort = function(index) {
        if (index == null) {
          index = this.position;
          this.position += 2;
        }
        if (this.buffer.length < index + 2) {
          return 0;
        }
        var lower = this.buffer[index];
        var upper = this.buffer[index + 1];
        var value = (upper << 8) + lower;
        if (value & 32768) {
          value = -(value - 1 ^ 65535);
        }
        return value;
      };
      ByteBuffer.prototype.putInt = function(num) {
        if (4294967295 < num) {
          throw num + " is over integer value";
        }
        var b0 = 255 & num;
        var b1 = (65280 & num) >> 8;
        var b2 = (16711680 & num) >> 16;
        var b3 = (4278190080 & num) >> 24;
        this.put(b0);
        this.put(b1);
        this.put(b2);
        this.put(b3);
      };
      ByteBuffer.prototype.getInt = function(index) {
        if (index == null) {
          index = this.position;
          this.position += 4;
        }
        if (this.buffer.length < index + 4) {
          return 0;
        }
        var b0 = this.buffer[index];
        var b1 = this.buffer[index + 1];
        var b2 = this.buffer[index + 2];
        var b3 = this.buffer[index + 3];
        return (b3 << 24) + (b2 << 16) + (b1 << 8) + b0;
      };
      ByteBuffer.prototype.readInt = function() {
        var pos = this.position;
        this.position += 4;
        return this.getInt(pos);
      };
      ByteBuffer.prototype.putString = function(str) {
        var bytes = stringToUtf8Bytes(str);
        for (var i = 0; i < bytes.length; i++) {
          this.put(bytes[i]);
        }
        this.put(0);
      };
      ByteBuffer.prototype.getString = function(index) {
        var buf = [], ch;
        if (index == null) {
          index = this.position;
        }
        while (true) {
          if (this.buffer.length < index + 1) {
            break;
          }
          ch = this.get(index++);
          if (ch === 0) {
            break;
          } else {
            buf.push(ch);
          }
        }
        this.position = index;
        return utf8BytesToString(buf);
      };
      module.exports = ByteBuffer;
    }
  });

  // node_modules/kuromoji/src/dict/TokenInfoDictionary.js
  var require_TokenInfoDictionary = __commonJS({
    "node_modules/kuromoji/src/dict/TokenInfoDictionary.js"(exports, module) {
      "use strict";
      var ByteBuffer = require_ByteBuffer();
      function TokenInfoDictionary() {
        this.dictionary = new ByteBuffer(10 * 1024 * 1024);
        this.target_map = {};
        this.pos_buffer = new ByteBuffer(10 * 1024 * 1024);
      }
      TokenInfoDictionary.prototype.buildDictionary = function(entries) {
        var dictionary_entries = {};
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (entry.length < 4) {
            continue;
          }
          var surface_form = entry[0];
          var left_id = entry[1];
          var right_id = entry[2];
          var word_cost = entry[3];
          var feature = entry.slice(4).join(",");
          if (!isFinite(left_id) || !isFinite(right_id) || !isFinite(word_cost)) {
            console.log(entry);
          }
          var token_info_id = this.put(left_id, right_id, word_cost, surface_form, feature);
          dictionary_entries[token_info_id] = surface_form;
        }
        this.dictionary.shrink();
        this.pos_buffer.shrink();
        return dictionary_entries;
      };
      TokenInfoDictionary.prototype.put = function(left_id, right_id, word_cost, surface_form, feature) {
        var token_info_id = this.dictionary.position;
        var pos_id = this.pos_buffer.position;
        this.dictionary.putShort(left_id);
        this.dictionary.putShort(right_id);
        this.dictionary.putShort(word_cost);
        this.dictionary.putInt(pos_id);
        this.pos_buffer.putString(surface_form + "," + feature);
        return token_info_id;
      };
      TokenInfoDictionary.prototype.addMapping = function(source, target) {
        var mapping = this.target_map[source];
        if (mapping == null) {
          mapping = [];
        }
        mapping.push(target);
        this.target_map[source] = mapping;
      };
      TokenInfoDictionary.prototype.targetMapToBuffer = function() {
        var buffer = new ByteBuffer();
        var map_keys_size = Object.keys(this.target_map).length;
        buffer.putInt(map_keys_size);
        for (var key in this.target_map) {
          var values = this.target_map[key];
          var map_values_size = values.length;
          buffer.putInt(parseInt(key));
          buffer.putInt(map_values_size);
          for (var i = 0; i < values.length; i++) {
            buffer.putInt(values[i]);
          }
        }
        return buffer.shrink();
      };
      TokenInfoDictionary.prototype.loadDictionary = function(array_buffer) {
        this.dictionary = new ByteBuffer(array_buffer);
        return this;
      };
      TokenInfoDictionary.prototype.loadPosVector = function(array_buffer) {
        this.pos_buffer = new ByteBuffer(array_buffer);
        return this;
      };
      TokenInfoDictionary.prototype.loadTargetMap = function(array_buffer) {
        var buffer = new ByteBuffer(array_buffer);
        buffer.position = 0;
        this.target_map = {};
        buffer.readInt();
        while (true) {
          if (buffer.buffer.length < buffer.position + 1) {
            break;
          }
          var key = buffer.readInt();
          var map_values_size = buffer.readInt();
          for (var i = 0; i < map_values_size; i++) {
            var value = buffer.readInt();
            this.addMapping(key, value);
          }
        }
        return this;
      };
      TokenInfoDictionary.prototype.getFeatures = function(token_info_id_str) {
        var token_info_id = parseInt(token_info_id_str);
        if (isNaN(token_info_id)) {
          return "";
        }
        var pos_id = this.dictionary.getInt(token_info_id + 6);
        return this.pos_buffer.getString(pos_id);
      };
      module.exports = TokenInfoDictionary;
    }
  });

  // node_modules/kuromoji/src/dict/ConnectionCosts.js
  var require_ConnectionCosts = __commonJS({
    "node_modules/kuromoji/src/dict/ConnectionCosts.js"(exports, module) {
      "use strict";
      function ConnectionCosts(forward_dimension, backward_dimension) {
        this.forward_dimension = forward_dimension;
        this.backward_dimension = backward_dimension;
        this.buffer = new Int16Array(forward_dimension * backward_dimension + 2);
        this.buffer[0] = forward_dimension;
        this.buffer[1] = backward_dimension;
      }
      ConnectionCosts.prototype.put = function(forward_id, backward_id, cost) {
        var index = forward_id * this.backward_dimension + backward_id + 2;
        if (this.buffer.length < index + 1) {
          throw "ConnectionCosts buffer overflow";
        }
        this.buffer[index] = cost;
      };
      ConnectionCosts.prototype.get = function(forward_id, backward_id) {
        var index = forward_id * this.backward_dimension + backward_id + 2;
        if (this.buffer.length < index + 1) {
          throw "ConnectionCosts buffer overflow";
        }
        return this.buffer[index];
      };
      ConnectionCosts.prototype.loadConnectionCosts = function(connection_costs_buffer) {
        this.forward_dimension = connection_costs_buffer[0];
        this.backward_dimension = connection_costs_buffer[1];
        this.buffer = connection_costs_buffer;
      };
      module.exports = ConnectionCosts;
    }
  });

  // node_modules/kuromoji/src/dict/CharacterClass.js
  var require_CharacterClass = __commonJS({
    "node_modules/kuromoji/src/dict/CharacterClass.js"(exports, module) {
      "use strict";
      function CharacterClass(class_id, class_name, is_always_invoke, is_grouping, max_length) {
        this.class_id = class_id;
        this.class_name = class_name;
        this.is_always_invoke = is_always_invoke;
        this.is_grouping = is_grouping;
        this.max_length = max_length;
      }
      module.exports = CharacterClass;
    }
  });

  // node_modules/kuromoji/src/dict/InvokeDefinitionMap.js
  var require_InvokeDefinitionMap = __commonJS({
    "node_modules/kuromoji/src/dict/InvokeDefinitionMap.js"(exports, module) {
      "use strict";
      var ByteBuffer = require_ByteBuffer();
      var CharacterClass = require_CharacterClass();
      function InvokeDefinitionMap() {
        this.map = [];
        this.lookup_table = {};
      }
      InvokeDefinitionMap.load = function(invoke_def_buffer) {
        var invoke_def = new InvokeDefinitionMap();
        var character_category_definition = [];
        var buffer = new ByteBuffer(invoke_def_buffer);
        while (buffer.position + 1 < buffer.size()) {
          var class_id = character_category_definition.length;
          var is_always_invoke = buffer.get();
          var is_grouping = buffer.get();
          var max_length = buffer.getInt();
          var class_name = buffer.getString();
          character_category_definition.push(new CharacterClass(class_id, class_name, is_always_invoke, is_grouping, max_length));
        }
        invoke_def.init(character_category_definition);
        return invoke_def;
      };
      InvokeDefinitionMap.prototype.init = function(character_category_definition) {
        if (character_category_definition == null) {
          return;
        }
        for (var i = 0; i < character_category_definition.length; i++) {
          var character_class = character_category_definition[i];
          this.map[i] = character_class;
          this.lookup_table[character_class.class_name] = i;
        }
      };
      InvokeDefinitionMap.prototype.getCharacterClass = function(class_id) {
        return this.map[class_id];
      };
      InvokeDefinitionMap.prototype.lookup = function(class_name) {
        var class_id = this.lookup_table[class_name];
        if (class_id == null) {
          return null;
        }
        return class_id;
      };
      InvokeDefinitionMap.prototype.toBuffer = function() {
        var buffer = new ByteBuffer();
        for (var i = 0; i < this.map.length; i++) {
          var char_class = this.map[i];
          buffer.put(char_class.is_always_invoke);
          buffer.put(char_class.is_grouping);
          buffer.putInt(char_class.max_length);
          buffer.putString(char_class.class_name);
        }
        buffer.shrink();
        return buffer.buffer;
      };
      module.exports = InvokeDefinitionMap;
    }
  });

  // node_modules/kuromoji/src/util/SurrogateAwareString.js
  var require_SurrogateAwareString = __commonJS({
    "node_modules/kuromoji/src/util/SurrogateAwareString.js"(exports, module) {
      "use strict";
      function SurrogateAwareString(str) {
        this.str = str;
        this.index_mapping = [];
        for (var pos = 0; pos < str.length; pos++) {
          var ch = str.charAt(pos);
          this.index_mapping.push(pos);
          if (SurrogateAwareString.isSurrogatePair(ch)) {
            pos++;
          }
        }
        this.length = this.index_mapping.length;
      }
      SurrogateAwareString.prototype.slice = function(index) {
        if (this.index_mapping.length <= index) {
          return "";
        }
        var surrogate_aware_index = this.index_mapping[index];
        return this.str.slice(surrogate_aware_index);
      };
      SurrogateAwareString.prototype.charAt = function(index) {
        if (this.str.length <= index) {
          return "";
        }
        var surrogate_aware_start_index = this.index_mapping[index];
        var surrogate_aware_end_index = this.index_mapping[index + 1];
        if (surrogate_aware_end_index == null) {
          return this.str.slice(surrogate_aware_start_index);
        }
        return this.str.slice(surrogate_aware_start_index, surrogate_aware_end_index);
      };
      SurrogateAwareString.prototype.charCodeAt = function(index) {
        if (this.index_mapping.length <= index) {
          return NaN;
        }
        var surrogate_aware_index = this.index_mapping[index];
        var upper = this.str.charCodeAt(surrogate_aware_index);
        var lower;
        if (upper >= 55296 && upper <= 56319 && surrogate_aware_index < this.str.length) {
          lower = this.str.charCodeAt(surrogate_aware_index + 1);
          if (lower >= 56320 && lower <= 57343) {
            return (upper - 55296) * 1024 + lower - 56320 + 65536;
          }
        }
        return upper;
      };
      SurrogateAwareString.prototype.toString = function() {
        return this.str;
      };
      SurrogateAwareString.isSurrogatePair = function(ch) {
        var utf16_code = ch.charCodeAt(0);
        if (utf16_code >= 55296 && utf16_code <= 56319) {
          return true;
        } else {
          return false;
        }
      };
      module.exports = SurrogateAwareString;
    }
  });

  // node_modules/kuromoji/src/dict/CharacterDefinition.js
  var require_CharacterDefinition = __commonJS({
    "node_modules/kuromoji/src/dict/CharacterDefinition.js"(exports, module) {
      "use strict";
      var InvokeDefinitionMap = require_InvokeDefinitionMap();
      var CharacterClass = require_CharacterClass();
      var SurrogateAwareString = require_SurrogateAwareString();
      var DEFAULT_CATEGORY = "DEFAULT";
      function CharacterDefinition() {
        this.character_category_map = new Uint8Array(65536);
        this.compatible_category_map = new Uint32Array(65536);
        this.invoke_definition_map = null;
      }
      CharacterDefinition.load = function(cat_map_buffer, compat_cat_map_buffer, invoke_def_buffer) {
        var char_def = new CharacterDefinition();
        char_def.character_category_map = cat_map_buffer;
        char_def.compatible_category_map = compat_cat_map_buffer;
        char_def.invoke_definition_map = InvokeDefinitionMap.load(invoke_def_buffer);
        return char_def;
      };
      CharacterDefinition.parseCharCategory = function(class_id, parsed_category_def) {
        var category = parsed_category_def[1];
        var invoke = parseInt(parsed_category_def[2]);
        var grouping = parseInt(parsed_category_def[3]);
        var max_length = parseInt(parsed_category_def[4]);
        if (!isFinite(invoke) || invoke !== 0 && invoke !== 1) {
          console.log("char.def parse error. INVOKE is 0 or 1 in:" + invoke);
          return null;
        }
        if (!isFinite(grouping) || grouping !== 0 && grouping !== 1) {
          console.log("char.def parse error. GROUP is 0 or 1 in:" + grouping);
          return null;
        }
        if (!isFinite(max_length) || max_length < 0) {
          console.log("char.def parse error. LENGTH is 1 to n:" + max_length);
          return null;
        }
        var is_invoke = invoke === 1;
        var is_grouping = grouping === 1;
        return new CharacterClass(class_id, category, is_invoke, is_grouping, max_length);
      };
      CharacterDefinition.parseCategoryMapping = function(parsed_category_mapping) {
        var start = parseInt(parsed_category_mapping[1]);
        var default_category = parsed_category_mapping[2];
        var compatible_category = 3 < parsed_category_mapping.length ? parsed_category_mapping.slice(3) : [];
        if (!isFinite(start) || start < 0 || start > 65535) {
          console.log("char.def parse error. CODE is invalid:" + start);
        }
        return { start, default: default_category, compatible: compatible_category };
      };
      CharacterDefinition.parseRangeCategoryMapping = function(parsed_category_mapping) {
        var start = parseInt(parsed_category_mapping[1]);
        var end = parseInt(parsed_category_mapping[2]);
        var default_category = parsed_category_mapping[3];
        var compatible_category = 4 < parsed_category_mapping.length ? parsed_category_mapping.slice(4) : [];
        if (!isFinite(start) || start < 0 || start > 65535) {
          console.log("char.def parse error. CODE is invalid:" + start);
        }
        if (!isFinite(end) || end < 0 || end > 65535) {
          console.log("char.def parse error. CODE is invalid:" + end);
        }
        return { start, end, default: default_category, compatible: compatible_category };
      };
      CharacterDefinition.prototype.initCategoryMappings = function(category_mapping) {
        var code_point;
        if (category_mapping != null) {
          for (var i = 0; i < category_mapping.length; i++) {
            var mapping = category_mapping[i];
            var end = mapping.end || mapping.start;
            for (code_point = mapping.start; code_point <= end; code_point++) {
              this.character_category_map[code_point] = this.invoke_definition_map.lookup(mapping.default);
              for (var j = 0; j < mapping.compatible.length; j++) {
                var bitset = this.compatible_category_map[code_point];
                var compatible_category = mapping.compatible[j];
                if (compatible_category == null) {
                  continue;
                }
                var class_id = this.invoke_definition_map.lookup(compatible_category);
                if (class_id == null) {
                  continue;
                }
                var class_id_bit = 1 << class_id;
                bitset = bitset | class_id_bit;
                this.compatible_category_map[code_point] = bitset;
              }
            }
          }
        }
        var default_id = this.invoke_definition_map.lookup(DEFAULT_CATEGORY);
        if (default_id == null) {
          return;
        }
        for (code_point = 0; code_point < this.character_category_map.length; code_point++) {
          if (this.character_category_map[code_point] === 0) {
            this.character_category_map[code_point] = 1 << default_id;
          }
        }
      };
      CharacterDefinition.prototype.lookupCompatibleCategory = function(ch) {
        var classes = [];
        var code = ch.charCodeAt(0);
        var integer;
        if (code < this.compatible_category_map.length) {
          integer = this.compatible_category_map[code];
        }
        if (integer == null || integer === 0) {
          return classes;
        }
        for (var bit = 0; bit < 32; bit++) {
          if (integer << 31 - bit >>> 31 === 1) {
            var character_class = this.invoke_definition_map.getCharacterClass(bit);
            if (character_class == null) {
              continue;
            }
            classes.push(character_class);
          }
        }
        return classes;
      };
      CharacterDefinition.prototype.lookup = function(ch) {
        var class_id;
        var code = ch.charCodeAt(0);
        if (SurrogateAwareString.isSurrogatePair(ch)) {
          class_id = this.invoke_definition_map.lookup(DEFAULT_CATEGORY);
        } else if (code < this.character_category_map.length) {
          class_id = this.character_category_map[code];
        }
        if (class_id == null) {
          class_id = this.invoke_definition_map.lookup(DEFAULT_CATEGORY);
        }
        return this.invoke_definition_map.getCharacterClass(class_id);
      };
      module.exports = CharacterDefinition;
    }
  });

  // node_modules/kuromoji/src/dict/UnknownDictionary.js
  var require_UnknownDictionary = __commonJS({
    "node_modules/kuromoji/src/dict/UnknownDictionary.js"(exports, module) {
      "use strict";
      var TokenInfoDictionary = require_TokenInfoDictionary();
      var CharacterDefinition = require_CharacterDefinition();
      var ByteBuffer = require_ByteBuffer();
      function UnknownDictionary() {
        this.dictionary = new ByteBuffer(10 * 1024 * 1024);
        this.target_map = {};
        this.pos_buffer = new ByteBuffer(10 * 1024 * 1024);
        this.character_definition = null;
      }
      UnknownDictionary.prototype = Object.create(TokenInfoDictionary.prototype);
      UnknownDictionary.prototype.characterDefinition = function(character_definition) {
        this.character_definition = character_definition;
        return this;
      };
      UnknownDictionary.prototype.lookup = function(ch) {
        return this.character_definition.lookup(ch);
      };
      UnknownDictionary.prototype.lookupCompatibleCategory = function(ch) {
        return this.character_definition.lookupCompatibleCategory(ch);
      };
      UnknownDictionary.prototype.loadUnknownDictionaries = function(unk_buffer, unk_pos_buffer, unk_map_buffer, cat_map_buffer, compat_cat_map_buffer, invoke_def_buffer) {
        this.loadDictionary(unk_buffer);
        this.loadPosVector(unk_pos_buffer);
        this.loadTargetMap(unk_map_buffer);
        this.character_definition = CharacterDefinition.load(cat_map_buffer, compat_cat_map_buffer, invoke_def_buffer);
      };
      module.exports = UnknownDictionary;
    }
  });

  // node_modules/kuromoji/src/dict/DynamicDictionaries.js
  var require_DynamicDictionaries = __commonJS({
    "node_modules/kuromoji/src/dict/DynamicDictionaries.js"(exports, module) {
      "use strict";
      var doublearray = require_doublearray();
      var TokenInfoDictionary = require_TokenInfoDictionary();
      var ConnectionCosts = require_ConnectionCosts();
      var UnknownDictionary = require_UnknownDictionary();
      function DynamicDictionaries(trie, token_info_dictionary, connection_costs, unknown_dictionary) {
        if (trie != null) {
          this.trie = trie;
        } else {
          this.trie = doublearray.builder(0).build([
            { k: "", v: 1 }
          ]);
        }
        if (token_info_dictionary != null) {
          this.token_info_dictionary = token_info_dictionary;
        } else {
          this.token_info_dictionary = new TokenInfoDictionary();
        }
        if (connection_costs != null) {
          this.connection_costs = connection_costs;
        } else {
          this.connection_costs = new ConnectionCosts(0, 0);
        }
        if (unknown_dictionary != null) {
          this.unknown_dictionary = unknown_dictionary;
        } else {
          this.unknown_dictionary = new UnknownDictionary();
        }
      }
      DynamicDictionaries.prototype.loadTrie = function(base_buffer, check_buffer) {
        this.trie = doublearray.load(base_buffer, check_buffer);
        return this;
      };
      DynamicDictionaries.prototype.loadTokenInfoDictionaries = function(token_info_buffer, pos_buffer, target_map_buffer) {
        this.token_info_dictionary.loadDictionary(token_info_buffer);
        this.token_info_dictionary.loadPosVector(pos_buffer);
        this.token_info_dictionary.loadTargetMap(target_map_buffer);
        return this;
      };
      DynamicDictionaries.prototype.loadConnectionCosts = function(cc_buffer) {
        this.connection_costs.loadConnectionCosts(cc_buffer);
        return this;
      };
      DynamicDictionaries.prototype.loadUnknownDictionaries = function(unk_buffer, unk_pos_buffer, unk_map_buffer, cat_map_buffer, compat_cat_map_buffer, invoke_def_buffer) {
        this.unknown_dictionary.loadUnknownDictionaries(unk_buffer, unk_pos_buffer, unk_map_buffer, cat_map_buffer, compat_cat_map_buffer, invoke_def_buffer);
        return this;
      };
      module.exports = DynamicDictionaries;
    }
  });

  // node_modules/kuromoji/src/loader/DictionaryLoader.js
  var require_DictionaryLoader = __commonJS({
    "node_modules/kuromoji/src/loader/DictionaryLoader.js"(exports, module) {
      "use strict";
      var path = (init_path_shim(), __toCommonJS(path_shim_exports));
      var async = require_async();
      var DynamicDictionaries = require_DynamicDictionaries();
      function DictionaryLoader2(dic_path) {
        this.dic = new DynamicDictionaries();
        this.dic_path = dic_path;
      }
      DictionaryLoader2.prototype.loadArrayBuffer = function(file, callback) {
        throw new Error("DictionaryLoader#loadArrayBuffer should be overwrite");
      };
      DictionaryLoader2.prototype.load = function(load_callback) {
        var dic = this.dic;
        var dic_path = this.dic_path;
        var loadArrayBuffer = this.loadArrayBuffer;
        async.parallel([
          // Trie
          function(callback) {
            async.map(["base.dat.gz", "check.dat.gz"], function(filename, _callback) {
              loadArrayBuffer(path.join(dic_path, filename), function(err, buffer) {
                if (err) {
                  return _callback(err);
                }
                _callback(null, buffer);
              });
            }, function(err, buffers) {
              if (err) {
                return callback(err);
              }
              var base_buffer = new Int32Array(buffers[0]);
              var check_buffer = new Int32Array(buffers[1]);
              dic.loadTrie(base_buffer, check_buffer);
              callback(null);
            });
          },
          // Token info dictionaries
          function(callback) {
            async.map(["tid.dat.gz", "tid_pos.dat.gz", "tid_map.dat.gz"], function(filename, _callback) {
              loadArrayBuffer(path.join(dic_path, filename), function(err, buffer) {
                if (err) {
                  return _callback(err);
                }
                _callback(null, buffer);
              });
            }, function(err, buffers) {
              if (err) {
                return callback(err);
              }
              var token_info_buffer = new Uint8Array(buffers[0]);
              var pos_buffer = new Uint8Array(buffers[1]);
              var target_map_buffer = new Uint8Array(buffers[2]);
              dic.loadTokenInfoDictionaries(token_info_buffer, pos_buffer, target_map_buffer);
              callback(null);
            });
          },
          // Connection cost matrix
          function(callback) {
            loadArrayBuffer(path.join(dic_path, "cc.dat.gz"), function(err, buffer) {
              if (err) {
                return callback(err);
              }
              var cc_buffer = new Int16Array(buffer);
              dic.loadConnectionCosts(cc_buffer);
              callback(null);
            });
          },
          // Unknown dictionaries
          function(callback) {
            async.map(["unk.dat.gz", "unk_pos.dat.gz", "unk_map.dat.gz", "unk_char.dat.gz", "unk_compat.dat.gz", "unk_invoke.dat.gz"], function(filename, _callback) {
              loadArrayBuffer(path.join(dic_path, filename), function(err, buffer) {
                if (err) {
                  return _callback(err);
                }
                _callback(null, buffer);
              });
            }, function(err, buffers) {
              if (err) {
                return callback(err);
              }
              var unk_buffer = new Uint8Array(buffers[0]);
              var unk_pos_buffer = new Uint8Array(buffers[1]);
              var unk_map_buffer = new Uint8Array(buffers[2]);
              var cat_map_buffer = new Uint8Array(buffers[3]);
              var compat_cat_map_buffer = new Uint32Array(buffers[4]);
              var invoke_def_buffer = new Uint8Array(buffers[5]);
              dic.loadUnknownDictionaries(unk_buffer, unk_pos_buffer, unk_map_buffer, cat_map_buffer, compat_cat_map_buffer, invoke_def_buffer);
              callback(null);
            });
          }
        ], function(err) {
          load_callback(err, dic);
        });
      };
      module.exports = DictionaryLoader2;
    }
  });

  // node_modules/kuromoji/src/viterbi/ViterbiNode.js
  var require_ViterbiNode = __commonJS({
    "node_modules/kuromoji/src/viterbi/ViterbiNode.js"(exports, module) {
      "use strict";
      function ViterbiNode(node_name, node_cost, start_pos, length, type, left_id, right_id, surface_form) {
        this.name = node_name;
        this.cost = node_cost;
        this.start_pos = start_pos;
        this.length = length;
        this.left_id = left_id;
        this.right_id = right_id;
        this.prev = null;
        this.surface_form = surface_form;
        if (type === "BOS") {
          this.shortest_cost = 0;
        } else {
          this.shortest_cost = Number.MAX_VALUE;
        }
        this.type = type;
      }
      module.exports = ViterbiNode;
    }
  });

  // node_modules/kuromoji/src/viterbi/ViterbiLattice.js
  var require_ViterbiLattice = __commonJS({
    "node_modules/kuromoji/src/viterbi/ViterbiLattice.js"(exports, module) {
      "use strict";
      var ViterbiNode = require_ViterbiNode();
      function ViterbiLattice() {
        this.nodes_end_at = [];
        this.nodes_end_at[0] = [new ViterbiNode(-1, 0, 0, 0, "BOS", 0, 0, "")];
        this.eos_pos = 1;
      }
      ViterbiLattice.prototype.append = function(node) {
        var last_pos = node.start_pos + node.length - 1;
        if (this.eos_pos < last_pos) {
          this.eos_pos = last_pos;
        }
        var prev_nodes = this.nodes_end_at[last_pos];
        if (prev_nodes == null) {
          prev_nodes = [];
        }
        prev_nodes.push(node);
        this.nodes_end_at[last_pos] = prev_nodes;
      };
      ViterbiLattice.prototype.appendEos = function() {
        var last_index = this.nodes_end_at.length;
        this.eos_pos++;
        this.nodes_end_at[last_index] = [new ViterbiNode(-1, 0, this.eos_pos, 0, "EOS", 0, 0, "")];
      };
      module.exports = ViterbiLattice;
    }
  });

  // node_modules/kuromoji/src/viterbi/ViterbiBuilder.js
  var require_ViterbiBuilder = __commonJS({
    "node_modules/kuromoji/src/viterbi/ViterbiBuilder.js"(exports, module) {
      "use strict";
      var ViterbiNode = require_ViterbiNode();
      var ViterbiLattice = require_ViterbiLattice();
      var SurrogateAwareString = require_SurrogateAwareString();
      function ViterbiBuilder(dic) {
        this.trie = dic.trie;
        this.token_info_dictionary = dic.token_info_dictionary;
        this.unknown_dictionary = dic.unknown_dictionary;
      }
      ViterbiBuilder.prototype.build = function(sentence_str) {
        var lattice = new ViterbiLattice();
        var sentence = new SurrogateAwareString(sentence_str);
        var key, trie_id, left_id, right_id, word_cost;
        for (var pos = 0; pos < sentence.length; pos++) {
          var tail = sentence.slice(pos);
          var vocabulary = this.trie.commonPrefixSearch(tail);
          for (var n = 0; n < vocabulary.length; n++) {
            trie_id = vocabulary[n].v;
            key = vocabulary[n].k;
            var token_info_ids = this.token_info_dictionary.target_map[trie_id];
            for (var i = 0; i < token_info_ids.length; i++) {
              var token_info_id = parseInt(token_info_ids[i]);
              left_id = this.token_info_dictionary.dictionary.getShort(token_info_id);
              right_id = this.token_info_dictionary.dictionary.getShort(token_info_id + 2);
              word_cost = this.token_info_dictionary.dictionary.getShort(token_info_id + 4);
              lattice.append(new ViterbiNode(token_info_id, word_cost, pos + 1, key.length, "KNOWN", left_id, right_id, key));
            }
          }
          var surrogate_aware_tail = new SurrogateAwareString(tail);
          var head_char = new SurrogateAwareString(surrogate_aware_tail.charAt(0));
          var head_char_class = this.unknown_dictionary.lookup(head_char.toString());
          if (vocabulary == null || vocabulary.length === 0 || head_char_class.is_always_invoke === 1) {
            key = head_char;
            if (head_char_class.is_grouping === 1 && 1 < surrogate_aware_tail.length) {
              for (var k = 1; k < surrogate_aware_tail.length; k++) {
                var next_char = surrogate_aware_tail.charAt(k);
                var next_char_class = this.unknown_dictionary.lookup(next_char);
                if (head_char_class.class_name !== next_char_class.class_name) {
                  break;
                }
                key += next_char;
              }
            }
            var unk_ids = this.unknown_dictionary.target_map[head_char_class.class_id];
            for (var j = 0; j < unk_ids.length; j++) {
              var unk_id = parseInt(unk_ids[j]);
              left_id = this.unknown_dictionary.dictionary.getShort(unk_id);
              right_id = this.unknown_dictionary.dictionary.getShort(unk_id + 2);
              word_cost = this.unknown_dictionary.dictionary.getShort(unk_id + 4);
              lattice.append(new ViterbiNode(unk_id, word_cost, pos + 1, key.length, "UNKNOWN", left_id, right_id, key.toString()));
            }
          }
        }
        lattice.appendEos();
        return lattice;
      };
      module.exports = ViterbiBuilder;
    }
  });

  // node_modules/kuromoji/src/viterbi/ViterbiSearcher.js
  var require_ViterbiSearcher = __commonJS({
    "node_modules/kuromoji/src/viterbi/ViterbiSearcher.js"(exports, module) {
      "use strict";
      function ViterbiSearcher(connection_costs) {
        this.connection_costs = connection_costs;
      }
      ViterbiSearcher.prototype.search = function(lattice) {
        lattice = this.forward(lattice);
        return this.backward(lattice);
      };
      ViterbiSearcher.prototype.forward = function(lattice) {
        var i, j, k;
        for (i = 1; i <= lattice.eos_pos; i++) {
          var nodes = lattice.nodes_end_at[i];
          if (nodes == null) {
            continue;
          }
          for (j = 0; j < nodes.length; j++) {
            var node = nodes[j];
            var cost = Number.MAX_VALUE;
            var shortest_prev_node;
            var prev_nodes = lattice.nodes_end_at[node.start_pos - 1];
            if (prev_nodes == null) {
              continue;
            }
            for (k = 0; k < prev_nodes.length; k++) {
              var prev_node = prev_nodes[k];
              var edge_cost;
              if (node.left_id == null || prev_node.right_id == null) {
                console.log("Left or right is null");
                edge_cost = 0;
              } else {
                edge_cost = this.connection_costs.get(prev_node.right_id, node.left_id);
              }
              var _cost = prev_node.shortest_cost + edge_cost + node.cost;
              if (_cost < cost) {
                shortest_prev_node = prev_node;
                cost = _cost;
              }
            }
            node.prev = shortest_prev_node;
            node.shortest_cost = cost;
          }
        }
        return lattice;
      };
      ViterbiSearcher.prototype.backward = function(lattice) {
        var shortest_path = [];
        var eos = lattice.nodes_end_at[lattice.nodes_end_at.length - 1][0];
        var node_back = eos.prev;
        if (node_back == null) {
          return [];
        }
        while (node_back.type !== "BOS") {
          shortest_path.push(node_back);
          if (node_back.prev == null) {
            return [];
          }
          node_back = node_back.prev;
        }
        return shortest_path.reverse();
      };
      module.exports = ViterbiSearcher;
    }
  });

  // node_modules/kuromoji/src/util/IpadicFormatter.js
  var require_IpadicFormatter = __commonJS({
    "node_modules/kuromoji/src/util/IpadicFormatter.js"(exports, module) {
      "use strict";
      function IpadicFormatter() {
      }
      IpadicFormatter.prototype.formatEntry = function(word_id, position, type, features) {
        var token = {};
        token.word_id = word_id;
        token.word_type = type;
        token.word_position = position;
        token.surface_form = features[0];
        token.pos = features[1];
        token.pos_detail_1 = features[2];
        token.pos_detail_2 = features[3];
        token.pos_detail_3 = features[4];
        token.conjugated_type = features[5];
        token.conjugated_form = features[6];
        token.basic_form = features[7];
        token.reading = features[8];
        token.pronunciation = features[9];
        return token;
      };
      IpadicFormatter.prototype.formatUnknownEntry = function(word_id, position, type, features, surface_form) {
        var token = {};
        token.word_id = word_id;
        token.word_type = type;
        token.word_position = position;
        token.surface_form = surface_form;
        token.pos = features[1];
        token.pos_detail_1 = features[2];
        token.pos_detail_2 = features[3];
        token.pos_detail_3 = features[4];
        token.conjugated_type = features[5];
        token.conjugated_form = features[6];
        token.basic_form = features[7];
        return token;
      };
      module.exports = IpadicFormatter;
    }
  });

  // node_modules/kuromoji/src/Tokenizer.js
  var require_Tokenizer = __commonJS({
    "node_modules/kuromoji/src/Tokenizer.js"(exports, module) {
      "use strict";
      var ViterbiBuilder = require_ViterbiBuilder();
      var ViterbiSearcher = require_ViterbiSearcher();
      var IpadicFormatter = require_IpadicFormatter();
      var PUNCTUATION = /、|。/;
      function Tokenizer2(dic) {
        this.token_info_dictionary = dic.token_info_dictionary;
        this.unknown_dictionary = dic.unknown_dictionary;
        this.viterbi_builder = new ViterbiBuilder(dic);
        this.viterbi_searcher = new ViterbiSearcher(dic.connection_costs);
        this.formatter = new IpadicFormatter();
      }
      Tokenizer2.splitByPunctuation = function(input) {
        var sentences = [];
        var tail = input;
        while (true) {
          if (tail === "") {
            break;
          }
          var index = tail.search(PUNCTUATION);
          if (index < 0) {
            sentences.push(tail);
            break;
          }
          sentences.push(tail.substring(0, index + 1));
          tail = tail.substring(index + 1);
        }
        return sentences;
      };
      Tokenizer2.prototype.tokenize = function(text) {
        var sentences = Tokenizer2.splitByPunctuation(text);
        var tokens = [];
        for (var i = 0; i < sentences.length; i++) {
          var sentence = sentences[i];
          this.tokenizeForSentence(sentence, tokens);
        }
        return tokens;
      };
      Tokenizer2.prototype.tokenizeForSentence = function(sentence, tokens) {
        if (tokens == null) {
          tokens = [];
        }
        var lattice = this.getLattice(sentence);
        var best_path = this.viterbi_searcher.search(lattice);
        var last_pos = 0;
        if (tokens.length > 0) {
          last_pos = tokens[tokens.length - 1].word_position;
        }
        for (var j = 0; j < best_path.length; j++) {
          var node = best_path[j];
          var token, features, features_line;
          if (node.type === "KNOWN") {
            features_line = this.token_info_dictionary.getFeatures(node.name);
            if (features_line == null) {
              features = [];
            } else {
              features = features_line.split(",");
            }
            token = this.formatter.formatEntry(node.name, last_pos + node.start_pos, node.type, features);
          } else if (node.type === "UNKNOWN") {
            features_line = this.unknown_dictionary.getFeatures(node.name);
            if (features_line == null) {
              features = [];
            } else {
              features = features_line.split(",");
            }
            token = this.formatter.formatUnknownEntry(node.name, last_pos + node.start_pos, node.type, features, node.surface_form);
          } else {
            token = this.formatter.formatEntry(node.name, last_pos + node.start_pos, node.type, []);
          }
          tokens.push(token);
        }
        return tokens;
      };
      Tokenizer2.prototype.getLattice = function(text) {
        return this.viterbi_builder.build(text);
      };
      module.exports = Tokenizer2;
    }
  });

  // src/grammar-rules.json
  var grammar_rules_default = {
    version: 1,
    note: 'Keyed by the permanent # from grammar.csv. See README "Rule format".',
    macros: {
      TE: "s:て|で&p:助詞,接続助詞",
      PRED: "p:動詞|形容詞|助動詞",
      IIYOI: "b:いい|よい|良い|善い|宜しい|よろしい",
      NEG: {
        alt: [
          ["b:ない&p:助動詞"],
          ["s:ませ&b:ます", "s:ん"],
          ["s:ず|ぬ|ん&p:助動詞"]
        ]
      },
      NAI: {
        alt: [
          ["b:ない&p:助動詞|形容詞"],
          ["s:ませ&b:ます", "s:ん"],
          ["s:ず|ぬ|ん&p:助動詞"]
        ]
      },
      POLITE_END: {
        alt: [
          ["s:ます|まし|ませ&b:ます"],
          ["b:です"]
        ]
      },
      COPULA: "b:だ|です&p:助動詞",
      PURPOSE: "b:かかる|使う|便利|必要|役立つ|役に立つ|いい|よい|十分|大切|欠かせる|向く|適する|使える|要る|大変|困る"
    },
    rules: {
      "1": {
        level: "N5",
        pattern: "〜は",
        meaning: "topic marker",
        supported: true,
        weak: true,
        seq: ["s:は&p:助詞,係助詞"],
        tests: {
          match: ["私【は】学生です。", "今日【は】暑いね。", "これ【は】何？"],
          miss: ["はい、そうです。", "歯が痛い。"]
        }
      },
      "2": {
        level: "N5",
        pattern: "〜が",
        meaning: "subject marker",
        supported: true,
        weak: true,
        seq: ["s:が&p:助詞,格助詞"],
        tests: {
          match: ["雨【が】降っている。", "猫【が】寝ている。", "誰【が】来たの？"],
          miss: ["高いですが、おいしい。"]
        }
      },
      "3": {
        level: "N5",
        pattern: "〜を",
        meaning: "direct object marker",
        supported: true,
        weak: true,
        seq: ["s:を&p:助詞,格助詞"],
        tests: {
          match: ["水【を】飲む。", "パン【を】食べました。", "本【を】読んでる。"],
          miss: ["水が飲みたい。"]
        }
      },
      "4": {
        level: "N5",
        pattern: "〜に",
        meaning: "time / destination / target",
        supported: true,
        weak: true,
        seq: ["s:に&p:助詞,格助詞"],
        tests: {
          match: ["七時【に】起きる。", "学校【に】行った。", "友達【に】会いました。"],
          miss: ["静かに話す。"]
        }
      },
      "5": {
        level: "N5",
        pattern: "〜へ",
        meaning: "direction (towards)",
        supported: true,
        weak: true,
        seq: ["s:へ&p:助詞,格助詞"],
        tests: {
          match: ["日本【へ】行きます。", "家【へ】帰った。", "どこ【へ】行くの？"],
          miss: ["へえ、そうなんだ。"]
        }
      },
      "6": {
        level: "N5",
        pattern: "〜で",
        meaning: "place of action / means",
        supported: true,
        weak: true,
        seq: ["~p:名詞", "s:で&p:助詞,格助詞"],
        tests: {
          match: ["図書館【で】勉強する。", "バス【で】来ました。", "ペン【で】書いて。"],
          miss: ["本を読んで寝た。"]
        }
      },
      "7": {
        level: "N5",
        pattern: "〜と",
        meaning: "and / with (people)",
        supported: true,
        weak: true,
        seq: ["~p:名詞", "s:と&p:助詞,並立助詞|助詞,格助詞", "?!b:言う|いう|思う|おもう|考える|聞く|呼ぶ|申す|申し上げる|感じる|書く|答える"],
        tests: {
          match: ["犬【と】猫が好きだ。", "友達【と】映画を見た。", "母【と】話しました。"],
          miss: ["春になると暖かくなる。", "来ると言った。"]
        }
      },
      "8": {
        level: "N5",
        pattern: "〜も",
        meaning: "also / too",
        supported: true,
        weak: true,
        seq: ["s:も&p:助詞,係助詞"],
        tests: {
          match: ["私【も】行く。", "猫【も】犬も好き。", "弟【も】学生です。"],
          miss: ["もう帰りました。"]
        }
      },
      "9": {
        level: "N5",
        pattern: "〜の",
        meaning: "possessive / noun modifier",
        supported: true,
        weak: true,
        seq: ["s:の&p:助詞,連体化"],
        tests: {
          match: ["私【の】本です。", "日本【の】車は高い。", "友達【の】かばんを借りた。"],
          miss: ["歌うのが好きだ。"]
        }
      },
      "10": {
        level: "N5",
        pattern: "〜や",
        meaning: "and (non-exhaustive list)",
        supported: true,
        weak: true,
        seq: ["~p:名詞", "s:や&p:助詞,並立助詞"],
        tests: {
          match: ["本【や】ペンを買った。", "りんご【や】みかんがある。", "犬【や】猫を飼っている。"],
          miss: ["八百屋に行く。"]
        }
      },
      "11": {
        level: "N5",
        pattern: "〜から",
        meaning: "from (time / place / source)",
        supported: true,
        weak: true,
        seq: ["~p:名詞", "s:から&p:助詞,格助詞"],
        tests: {
          match: ["駅【から】歩いた。", "九時【から】始まる。", "友達【から】聞きました。"],
          miss: ["暑いから窓を開けた。"]
        }
      },
      "12": {
        level: "N5",
        pattern: "〜まで",
        meaning: "until / as far as",
        supported: true,
        weak: true,
        seq: ["s:まで&p:助詞,副助詞"],
        tests: {
          match: ["駅【まで】歩く。", "五時【まで】働いた。", "東京から大阪【まで】行きます。"],
          miss: ["まだ来ない。"]
        }
      },
      "13": {
        level: "N5",
        pattern: "〜か",
        meaning: "question marker",
        supported: true,
        weak: true,
        seq: ["~$PRED", "s:か&p:助詞,副助詞／並立助詞／終助詞", "?!p:名詞"],
        tests: {
          match: ["学生です【か】。", "明日行きます【か】？", "何を食べた【か】覚えていない。"],
          miss: ["かばんを買った。"]
        }
      },
      "14": {
        level: "N5",
        pattern: "〜ね",
        meaning: "sentence-final: seeking agreement",
        supported: true,
        weak: true,
        seq: ["s:ね|ねえ|ねー&p:助詞,終助詞"],
        tests: {
          match: ["いい天気です【ね】。", "暑い【ね】。", "おいしかった【ねえ】。"],
          miss: ["ねこが寝ている。"]
        }
      },
      "15": {
        level: "N5",
        pattern: "〜よ",
        meaning: "sentence-final: assertion / new info",
        supported: true,
        weak: true,
        seq: ["s:よ|よー|よお&p:助詞,終助詞"],
        tests: {
          match: ["明日行く【よ】。", "雨です【よ】。", "もう遅い【よ】。"],
          miss: ["よく寝た。"]
        }
      },
      "16": {
        level: "N5",
        pattern: "〜です",
        meaning: "polite copula (is / am / are)",
        supported: true,
        weak: true,
        seq: ["b:です&p:助動詞"],
        tests: {
          match: ["学生【です】。", "元気【でし】た。", "高い【です】ね。"],
          miss: ["学生だ。"]
        }
      },
      "17": {
        level: "N5",
        pattern: "〜ます",
        meaning: "polite verb ending",
        supported: true,
        weak: true,
        seq: ["~p:動詞", "b:ます&p:助動詞"],
        tests: {
          match: ["毎日走り【ます】。", "すぐ行き【ます】よ。", "ここに座り【ます】。"],
          miss: ["ますます寒くなる。"]
        }
      },
      "18": {
        level: "N5",
        pattern: "〜ません",
        meaning: "polite negative",
        supported: true,
        seq: ["~p:動詞", "s:ませ&b:ます", "s:ん&p:助動詞"],
        tests: {
          match: ["肉は食べ【ません】。", "今日は行き【ません】よ。", "よく分かり【ません】。"],
          miss: ["肉を食べます。"]
        }
      },
      "19": {
        level: "N5",
        pattern: "〜ました",
        meaning: "polite past",
        supported: true,
        seq: ["~p:動詞", "s:まし&b:ます", "s:た&p:助動詞"],
        tests: {
          match: ["昨日行き【ました】。", "全部食べ【ました】。", "よくでき【ました】ね。"],
          miss: ["明日行きます。", "行きましょう。"]
        }
      },
      "20": {
        level: "N5",
        pattern: "〜ませんでした",
        meaning: "polite negative past",
        supported: true,
        subsumes: ["18"],
        seq: ["~p:動詞", "s:ませ&b:ます", "s:ん", "s:でし&b:です", "s:た"],
        tests: {
          match: ["昨日は行き【ませんでした】。", "何も食べ【ませんでした】。", "雨は降り【ませんでした】よ。"],
          miss: ["行きませんか。"]
        }
      },
      "21": {
        level: "N5",
        pattern: "〜ましょう",
        meaning: "let's (polite volitional)",
        supported: true,
        seq: ["~p:動詞", "s:ましょ&b:ます", "s:う&p:助動詞"],
        tests: {
          match: ["行き【ましょう】。", "一緒に食べ【ましょう】。", "さあ、始め【ましょう】！"],
          miss: ["行きました。"]
        }
      },
      "22": {
        level: "N5",
        pattern: "〜ましょうか",
        meaning: "shall I / shall we (offer)",
        supported: true,
        subsumes: ["21", "13"],
        seq: ["~p:動詞", "s:ましょ&b:ます", "s:う&p:助動詞", "s:か"],
        tests: {
          match: ["手伝い【ましょうか】。", "窓を開け【ましょうか】？", "少し休み【ましょうか】。"],
          miss: ["少し休みましょう。"]
        }
      },
      "23": {
        level: "N5",
        pattern: "〜ませんか",
        meaning: "won't you…? (invitation)",
        supported: true,
        subsumes: ["18", "13"],
        seq: ["~p:動詞", "s:ませ&b:ます", "s:ん", "s:か"],
        tests: {
          match: ["一緒に行き【ませんか】。", "お茶を飲み【ませんか】？", "映画を見【ませんか】。"],
          miss: ["私は行きません。"]
        }
      },
      "24": {
        level: "N5",
        pattern: "〜たい",
        meaning: "want to (do)",
        supported: true,
        seq: ["~p:動詞", "b:たい&p:助動詞"],
        tests: {
          match: ["日本へ行き【たい】。", "水が飲み【たかっ】た。", "寿司を食べ【たい】です。"],
          miss: ["冷たい水を飲む。"]
        }
      },
      "25": {
        level: "N5",
        pattern: "〜ない",
        meaning: "plain negative",
        supported: true,
        weak: true,
        seq: ["~p:動詞|助動詞", "b:ない&p:助動詞"],
        tests: {
          match: ["肉を食べ【ない】。", "そんなこと、分から【ない】よ。", "今日は行か【ない】。"],
          miss: ["お金がない。"]
        }
      },
      "26": {
        level: "N5",
        pattern: "〜た",
        meaning: "plain past",
        supported: true,
        weak: true,
        seq: ["~$PRED", "s:た|だ&p:助動詞&t:特殊・タ"],
        tests: {
          match: ["昨日映画を見【た】。", "本を読ん【だ】。", "昨日は雨が降っ【た】。"],
          miss: ["また会おう。"]
        }
      },
      "27": {
        level: "N5",
        pattern: "〜なかった",
        meaning: "plain negative past",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:なかっ&b:ない&p:助動詞", "s:た"],
        tests: {
          match: ["昨日は行か【なかった】。", "何も食べ【なかった】よ。", "全然分から【なかった】。"],
          miss: ["今日は行かない。"]
        }
      },
      "28": {
        level: "N5",
        pattern: "〜て",
        meaning: "te-form: and then / linking actions",
        supported: true,
        weak: true,
        seq: ["~p:動詞|助動詞", "$TE"],
        tests: {
          match: ["朝起き【て】、顔を洗う。", "本を読ん【で】寝た。", "駅まで歩い【て】、電車に乗った。"],
          miss: ["手で書く。"]
        }
      },
      "29": {
        level: "N5",
        pattern: "〜ている",
        meaning: "ongoing action / resulting state",
        supported: true,
        alts: [
          ["~p:動詞|助動詞", "$TE", "b:いる&p:動詞,非自立"],
          ["~p:動詞|助動詞", "b:てる|でる&p:動詞,非自立"]
        ],
        tests: {
          match: ["雨が降っ【ている】。", "今ご飯を食べ【てる】。", "駅で待っ【てい】た。", "毎日本を読ん【でい】ます。"],
          miss: ["部屋に猫がいる。"]
        }
      },
      "30": {
        level: "N5",
        pattern: "〜てください",
        meaning: "please do",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "s:ください|下さい"],
        tests: {
          match: ["ここに座っ【てください】。", "ちょっと待っ【てください】。", "名前を書い【て下さい】。"],
          miss: ["これをください。"]
        }
      },
      "31": {
        level: "N5",
        pattern: "〜ないでください",
        meaning: "please don't",
        supported: true,
        subsumes: ["30", "57"],
        seq: ["~p:動詞|助動詞", "s:ない&p:助動詞", "s:で&p:助詞,接続助詞", "s:ください|下さい"],
        tests: {
          match: ["触ら【ないでください】。", "忘れ【ないで下さい】。", "ここで寝【ないでください】ね。"],
          miss: ["ここに座ってください。"]
        }
      },
      "32": {
        level: "N5",
        pattern: "〜てもいい",
        meaning: "may / it's okay to",
        supported: true,
        subsumes: ["124"],
        alts: [
          ["~p:動詞|形容詞|助動詞", "$TE", "s:も", "$IIYOI"],
          ["~p:動詞", "$TE", "$IIYOI&p:形容詞"]
        ],
        tests: {
          match: ["ここで写真を撮っ【てもいい】ですか。", "もう帰っ【てもいい】よ。", "窓を開け【ていい】？"],
          miss: ["雨が降っても行く。"]
        }
      },
      "33": {
        level: "N5",
        pattern: "〜てはいけない",
        meaning: "must not",
        supported: true,
        alts: [
          [
            "~p:動詞|助動詞",
            "$TE",
            "s:は",
            "b:いける|いけない|なる|だめ|ダメ|駄目",
            {
              alt: [
                ["$NEG"],
                ["s:です|だ"]
              ],
              q: "?"
            }
          ],
          [
            "~p:動詞|助動詞",
            "s:ちゃ|じゃ&p:助詞",
            "b:いける|いけない|だめ|ダメ|駄目",
            {
              alt: [
                ["$NEG"],
                ["s:です|だ"]
              ],
              q: "?"
            }
          ],
          ["~p:動詞|助動詞", "$TE", "s:は", "s:だめ|ダメ|駄目"],
          ["~p:動詞|助動詞", "s:ちゃ|じゃ&p:助詞", "s:だめ|ダメ|駄目"]
        ],
        tests: {
          match: ["ここでタバコを吸っ【てはいけません】。", "そんなことを言っ【ちゃいけない】よ。", "まだ食べ【ちゃだめ】。", "ここで泳い【ではいけない】。"],
          miss: ["ここで泳いでもいい。"]
        }
      },
      "34": {
        level: "N5",
        pattern: "〜てから",
        meaning: "after doing",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "s:から&p:助詞"],
        tests: {
          match: ["ご飯を食べ【てから】出かける。", "宿題をし【てから】遊んだ。", "日本に来【てから】三年になります。"],
          miss: ["ご飯を食べたから眠い。"]
        }
      },
      "35": {
        level: "N5",
        pattern: "〜から",
        meaning: "because / so",
        supported: true,
        seq: ["~$PRED", "s:から&p:助詞,接続助詞"],
        tests: {
          match: ["暑い【から】窓を開けた。", "雨だ【から】行かない。", "時間がありません【から】、急ぎましょう。"],
          miss: ["駅から歩いた。"]
        }
      },
      "36": {
        level: "N5",
        pattern: "〜が",
        meaning: "but (clause connector)",
        supported: true,
        alts: [
          ["s:が&p:助詞,接続助詞"],
          ["~p:感動詞|助動詞", "s:が&p:接続詞"]
        ],
        tests: {
          match: ["高いです【が】、おいしい。", "行きたい【が】、時間がない。", "すみません【が】、駅はどこですか。"],
          miss: ["雨が降る。"]
        }
      },
      "37": {
        level: "N5",
        pattern: "〜けど / 〜けれども",
        meaning: "but / although (casual)",
        supported: true,
        alts: [
          ["s:けど|けれど|けれども|けども&p:助詞,接続助詞"],
          ["s:だけど|けど|けれど|けれども|だけれども&p:接続詞"]
        ],
        tests: {
          match: ["高い【けど】買う。", "行きたい【けれども】、行けない。", "好きだ【けど】、言えない。"],
          miss: ["怪我をした。"]
        }
      },
      "38": {
        level: "N5",
        pattern: "〜たり〜たりする",
        meaning: "doing things like A and B",
        supported: true,
        alts: [
          ["~$PRED", "s:たり|だり&p:助詞,並立助詞", "gap:8", "~$PRED", "s:たり|だり&p:助詞,並立助詞", "b:する?"],
          ["~$PRED", "s:たり|だり&p:助詞,並立助詞", "b:する"]
        ],
        tests: {
          match: ["本を読ん【だり】、音楽を聞い【たりする】。", "掃除し【たり】洗濯し【たりし】た。", "週末は映画を見【たりし】ます。"],
          miss: ["サイズがぴったりだ。"]
        }
      },
      "39": {
        level: "N5",
        pattern: "〜ながら",
        meaning: "while doing",
        supported: true,
        seq: ["~p:動詞&f:連用", "s:ながら&p:助詞,接続助詞"],
        tests: {
          match: ["音楽を聞き【ながら】勉強する。", "歩き【ながら】話した。", "テレビを見【ながら】ご飯を食べる。"],
          miss: ["残念ながら行けない。"]
        }
      },
      "40": {
        level: "N5",
        pattern: "〜前に",
        meaning: "before doing",
        supported: true,
        alts: [
          ["~p:動詞&f:基本形", "s:前&p:名詞", "s:に"],
          ["~p:名詞,サ変接続", "~s:の", "s:前&p:名詞", "s:に"]
        ],
        tests: {
          match: ["寝る【前に】歯を磨く。", "食事の【前に】手を洗う。", "日本に来る【前に】少し勉強した。"],
          miss: ["前に会ったことがある。"]
        }
      },
      "41": {
        level: "N5",
        pattern: "〜後で",
        meaning: "after",
        supported: true,
        alts: [
          ["~s:た|だ&p:助動詞", "s:後|あと", "s:で|に&p:助詞"],
          ["~p:名詞,サ変接続", "~s:の", "s:後|あと", "s:で|に&p:助詞"]
        ],
        tests: {
          match: ["ご飯を食べた【後で】、散歩する。", "仕事が終わった【あとで】飲みに行こう。", "食事の【後で】薬を飲む。"],
          miss: ["後で電話する。"]
        }
      },
      "42": {
        level: "N5",
        pattern: "〜とき",
        meaning: "when / at the time",
        supported: true,
        alts: [
          ["~$PRED", "s:とき|時&p:名詞"],
          ["~p:名詞", "~s:の", "s:とき|時&p:名詞"]
        ],
        tests: {
          match: ["子供の【とき】、よく泳いだ。", "暇な【時】、本を読む。", "日本に行った【とき】、写真を撮った。"],
          miss: ["時々会う。"]
        }
      },
      "43": {
        level: "N5",
        pattern: "〜でしょう / 〜だろう",
        meaning: "probably / right?",
        supported: true,
        seq: ["s:でしょ|だろ&b:です|だ", "s:う&p:助動詞"],
        tests: {
          match: ["明日は雨【でしょう】。", "彼は来る【だろう】。", "寒い【でしょう】？"],
          miss: ["昨日は雨でした。"]
        }
      },
      "44": {
        level: "N5",
        pattern: "〜つもり",
        meaning: "intend to",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:つもり|積もり&p:名詞"],
        tests: {
          match: ["来年日本に行く【つもり】です。", "何も言わない【つもり】だ。", "買う【つもり】だった。"],
          miss: ["雪が積もりました。"]
        }
      },
      "45": {
        level: "N5",
        pattern: "〜ほうがいい",
        meaning: "had better / should",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:ほう|方", "s:が", "$IIYOI"],
        tests: {
          match: ["早く寝た【ほうがいい】。", "行かない【方がいい】ですよ。", "薬を飲んだ【ほうがよかっ】た。"],
          miss: ["こっちのほうが大きい。"]
        }
      },
      "46": {
        level: "N5",
        pattern: "〜より",
        meaning: "than (comparison)",
        supported: true,
        seq: ["~p:名詞|動詞|助動詞", "s:より&p:助詞,格助詞"],
        tests: {
          match: ["今日は昨日【より】暑い。", "電車はバス【より】速い。", "思った【より】簡単だった。"],
          miss: ["より良い生活をしたい。"]
        }
      },
      "47": {
        level: "N5",
        pattern: "〜のほうが",
        meaning: "(A) is more… (comparison)",
        supported: true,
        seq: ["~p:名詞|動詞|助動詞", "s:の?", "s:ほう|方", "s:が", "?!$IIYOI"],
        tests: {
          match: ["犬【のほうが】好きだ。", "電車【の方が】速い。", "歩く【ほうが】楽です。"],
          miss: ["早く寝たほうがいい。"]
        }
      },
      "48": {
        level: "N5",
        pattern: "いちばん〜",
        meaning: "the most / number one",
        supported: true,
        seq: ["s:いちばん|一番&p:名詞,副詞可能|副詞"],
        tests: {
          match: ["【一番】好きな食べ物はすしです。", "【いちばん】高い山はどこ？", "クラスで【一番】速い。"],
          miss: ["一番目の問題。"]
        }
      },
      "49": {
        level: "N5",
        pattern: "〜がほしい",
        meaning: "want (something)",
        supported: true,
        seq: ["~p:名詞", "s:が|は|も", "b:ほしい|欲しい&p:形容詞,自立"],
        tests: {
          match: ["新しい車【がほしい】。", "時間【が欲しかっ】た。", "何【がほしい】ですか。"],
          miss: ["手伝ってほしい。"]
        }
      },
      "50": {
        level: "N5",
        pattern: "〜に行く / 〜に来る",
        meaning: "go / come to do (purpose)",
        supported: true,
        alts: [
          ["~p:動詞&f:連用", "s:に&p:助詞", "b:行く|来る|いく|くる|帰る|戻る|出かける"],
          ["~p:名詞,サ変接続", "s:に&p:助詞", "b:行く|来る|いく|くる|出かける"]
        ],
        tests: {
          match: ["映画を見【に行く】。", "買い物【に行き】ました。", "友達が会い【に来】た。"],
          miss: ["学校に行く。"]
        }
      },
      "51": {
        level: "N5",
        pattern: "〜くなる / 〜になる",
        meaning: "become",
        supported: true,
        alts: [
          ["~p:形容詞&f:連用テ接続", "b:なる"],
          ["~p:名詞", "s:に&p:助詞", "b:なる"]
        ],
        tests: {
          match: ["急に寒く【なっ】た。", "町が静か【になる】。", "医者【になり】たい。"],
          miss: ["なるほど、分かった。"]
        }
      },
      "52": {
        level: "N5",
        pattern: "〜くする / 〜にする",
        meaning: "make (something) adj",
        supported: true,
        alts: [
          ["~p:形容詞&f:連用テ接続", "b:する"],
          ["~p:名詞,形容動詞語幹", "s:に&p:助詞", "b:する"]
        ],
        tests: {
          match: ["部屋をきれい【にする】。", "音を小さく【し】てください。", "静か【にし】なさい。"],
          miss: ["私はコーヒーにします。"]
        }
      },
      "53": {
        level: "N5",
        pattern: "〜がある / 〜がいる",
        meaning: "there is / have (existence)",
        supported: true,
        seq: ["~p:名詞", "s:が|は|も&p:助詞", "b:ある|いる|居る|有る|在る&p:動詞,自立"],
        tests: {
          match: ["机の上に本【があり】ます。", "公園に子供【がいる】。", "今日は時間【がある】。"],
          miss: ["子供が遊んでいる。"]
        }
      },
      "54": {
        level: "N5",
        pattern: "まだ〜ていない",
        meaning: "not yet (done)",
        supported: true,
        alts: [
          ["s:まだ&p:副詞", "gap:6", "~p:動詞", "$TE", "b:いる&p:動詞,非自立", "$NEG"],
          ["s:まだ&p:副詞", "gap:6", "~p:動詞", "b:てる|でる&p:動詞,非自立", "$NEG"]
        ],
        tests: {
          match: ["【まだ】食べ【ていない】。", "【まだ】宿題をし【てない】。", "【まだ】読ん【でいません】。"],
          miss: ["まだ食べている。"]
        }
      },
      "55": {
        level: "N5",
        pattern: "もう〜た",
        meaning: "already (done)",
        supported: true,
        seq: ["s:もう&p:副詞", "gap:6", "~p:動詞|助動詞", "b:た&p:助動詞"],
        tests: {
          match: ["【もう】食べ【た】。", "【もう】宿題をしまし【た】か。", "【もう】終わっ【た】よ。"],
          miss: ["もう一度言ってください。"]
        }
      },
      "56": {
        level: "N5",
        pattern: "〜なくてもいい",
        meaning: "don't have to",
        supported: true,
        subsumes: ["32", "124"],
        seq: [
          "~p:動詞|助動詞",
          "s:なく&b:ない&p:助動詞",
          "s:て&p:助詞",
          "s:も?",
          {
            alt: [
              ["$IIYOI"],
              ["b:かまう|構う", "$NEG"],
              ["b:大丈夫"]
            ]
          }
        ],
        tests: {
          match: ["明日は来【なくてもいい】。", "心配し【なくていい】よ。", "全部食べ【なくてもかまいません】。"],
          miss: ["行かなくてはいけない。"]
        }
      },
      "57": {
        level: "N5",
        pattern: "〜ないで",
        meaning: "without doing / instead of",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:ない&p:助動詞", "s:で&p:助詞,接続助詞", "?!s:ください|下さい|くれ|ほしい|欲しい|くれる"],
        tests: {
          match: ["朝ご飯を食べ【ないで】学校へ行った。", "傘を持た【ないで】出かけた。", "何も言わ【ないで】帰った。"],
          miss: ["食べないでください。"]
        }
      },
      "58": {
        level: "N5",
        pattern: "〜くて / 〜で",
        meaning: "and (linking adjectives / nouns)",
        supported: true,
        alts: [
          ["~p:形容詞&f:連用テ接続", "s:て&p:助詞,接続助詞"],
          ["~p:名詞", "s:で&p:助動詞"]
        ],
        tests: {
          match: ["このカレーは安く【て】おいしい。", "彼は親切【で】優しい。", "部屋は広く【て】明るかった。"],
          miss: ["公園で遊ぶ。"]
        }
      },
      "59": {
        level: "N5",
        pattern: "〜な (na-adjective + noun)",
        meaning: "na-adjective modifying a noun",
        supported: true,
        seq: ["~p:名詞,形容動詞語幹", "s:な&p:助動詞", "?=p:名詞"],
        tests: {
          match: ["静か【な】部屋だ。", "きれい【な】花が咲いた。", "有名【な】人です。"],
          miss: ["この部屋は静かだ。"]
        }
      },
      "60": {
        level: "N5",
        pattern: "〜だ / 〜だった",
        meaning: "plain copula",
        supported: true,
        weak: true,
        seq: ["s:だ|だっ&p:助動詞&t:特殊・ダ"],
        tests: {
          match: ["今日は休み【だ】。", "昨日は雨【だっ】た。", "彼は学生【だ】よ。"],
          miss: ["本を読んだ。"]
        }
      },
      "61": {
        level: "N5",
        pattern: "〜じゃない / 〜ではない",
        meaning: "is not (noun / na-adj negative)",
        supported: true,
        alts: [
          ["~p:名詞", "s:じゃ|では", "$NAI"],
          ["~p:名詞", "s:で&p:助詞|助動詞", "s:は", "b:ない|ある", "$NEG?"],
          ["~p:名詞", "s:じゃ|では", "b:ある", "$NEG"]
        ],
        tests: {
          match: ["私は学生【じゃない】。", "ここは駅【ではありません】。", "それは嘘【じゃなかっ】た。"],
          miss: ["学校では走らない。"]
        }
      },
      "62": {
        level: "N5",
        pattern: "〜が好き / 嫌い / 上手 / 下手",
        meaning: "like / dislike / good at / bad at",
        supported: true,
        seq: ["~p:名詞", "s:が&p:助詞", "s:好き|すき|嫌い|きらい|上手|じょうず|下手|へた|大好き|大嫌い|苦手|得意"],
        tests: {
          match: ["私は猫【が好き】だ。", "姉は料理【が上手】です。", "野菜【が嫌い】な子供。"],
          miss: ["好きな食べ物は何？"]
        }
      },
      "63": {
        level: "N5",
        pattern: "〜が分かる / 〜ができる",
        meaning: "understand / can do (with が)",
        supported: true,
        seq: ["~p:名詞", "s:が&p:助詞", "b:わかる|分かる|できる|出来る"],
        tests: {
          match: ["日本語【が分かる】。", "姉は英語【ができ】ます。", "漢字【がわから】ない。"],
          miss: ["それは分かる。"]
        }
      },
      "64": {
        level: "N5",
        pattern: "〜か〜",
        meaning: "or (A or B)",
        supported: true,
        seq: ["~p:名詞", "s:か&p:助詞", "?=p:名詞"],
        tests: {
          match: ["コーヒー【か】紅茶を飲む。", "月曜日【か】火曜日に行く。", "電車【か】バスで来てください。"],
          miss: ["学生ですか。"]
        }
      },
      "65": {
        level: "N5",
        pattern: "〜ごろ",
        meaning: "around (time)",
        supported: true,
        seq: ["~p:名詞", "s:ごろ|頃&p:名詞,接尾"],
        tests: {
          match: ["三時【ごろ】行きます。", "七時【頃】起きた。", "夏休み【ごろ】に帰る。"],
          miss: ["近頃は忙しい。"]
        }
      },
      "66": {
        level: "N5",
        pattern: "〜ぐらい / 〜くらい",
        meaning: "about (amount)",
        supported: true,
        seq: ["~p:名詞", "s:ぐらい|くらい&p:助詞,副助詞"],
        tests: {
          match: ["一時間【ぐらい】かかる。", "百円【くらい】です。", "十人【ぐらい】来た。"],
          miss: ["部屋が暗い。"]
        }
      },
      "67": {
        level: "N5",
        pattern: "〜だけ",
        meaning: "only / just",
        supported: true,
        seq: ["s:だけ&p:助詞,副助詞"],
        tests: {
          match: ["一つ【だけ】買った。", "少し【だけ】待って。", "あなた【だけ】です。"],
          miss: ["だけど、行かない。"]
        }
      },
      "68": {
        level: "N5",
        pattern: "〜くない / 〜くなかった",
        meaning: "i-adjective negative",
        supported: true,
        seq: ["~p:形容詞&f:連用テ接続", "s:ない|なかっ|なく&b:ない"],
        tests: {
          match: ["この本は高く【ない】。", "全然おいしく【なかっ】た。", "今日は寒く【ない】です。"],
          miss: ["だんだん高くなる。"]
        }
      },
      "69": {
        level: "N5",
        pattern: "〜かった",
        meaning: "i-adjective past",
        supported: true,
        seq: ["p:形容詞&f:連用タ接続", "s:た&p:助動詞"],
        tests: {
          match: ["旅行は【楽しかった】。", "昨日は【寒かった】ね。", "あの映画は【面白かった】です。"],
          miss: ["旅行は楽しい。"]
        }
      },
      "70": {
        level: "N5",
        pattern: "〜をください",
        meaning: "please give me",
        supported: true,
        seq: ["~p:名詞", "s:を&p:助詞", "s:ください|下さい"],
        tests: {
          match: ["水【をください】。", "これ【を下さい】。", "コーヒー【をください】ね。"],
          miss: ["待ってください。"]
        }
      },
      "71": {
        level: "N4",
        pattern: "〜なければならない / 〜なきゃ / 〜なくちゃ",
        meaning: "must / have to",
        supported: true,
        subsumes: ["93", "33"],
        alts: [
          ["~p:動詞|助動詞|形容詞", "s:なけれ|なくちゃ|なきゃ|けれ&b:ない", "s:ば?", "b:なる|いける|いけない|だめ|ダメ|駄目", "$NAI?"],
          ["~p:動詞|助動詞", "s:なけれ&b:ない", "s:ば", "s:だめ|ダメ|駄目"],
          [
            "~p:動詞|助動詞|形容詞",
            "s:なく&b:ない",
            {
              alt: [
                ["s:ちゃ|じゃ&p:助詞"],
                ["s:て&p:助詞", "s:は"]
              ]
            },
            {
              alt: [
                ["b:なる|いける|いけない", "$NAI"],
                ["s:だめ|ダメ|駄目"]
              ],
              q: "?"
            }
          ],
          ["~p:動詞|助動詞", "s:なきゃ&b:ない"]
        ],
        tests: {
          match: ["毎日勉強し【なければならない】。", "もう帰ら【なきゃ】。", "宿題をし【なくちゃ】。", "薬を飲ま【なければいけません】。"],
          miss: ["行かなければ分からない。"]
        }
      },
      "72": {
        level: "N4",
        pattern: "〜ないといけない",
        meaning: "have to (lit. if not, it won't do)",
        supported: true,
        subsumes: ["94"],
        seq: [
          "~p:動詞|助動詞",
          "s:ない&p:助動詞",
          "s:と&p:助詞,接続助詞",
          {
            alt: [
              ["b:いける|いけない", "$NAI"],
              ["s:だめ|ダメ|駄目"]
            ]
          }
        ],
        tests: {
          match: ["もう寝【ないといけない】。", "明日早く起き【ないといけません】。", "ちゃんと謝ら【ないとだめ】だよ。"],
          miss: ["行かないと言った。"]
        }
      },
      "73": {
        level: "N4",
        pattern: "〜ことができる",
        meaning: "can / be able to",
        supported: true,
        subsumes: ["143", "63"],
        seq: ["~p:動詞&f:基本形", "s:こと|事&p:名詞", "s:が|は|も&p:助詞", "b:できる|出来る"],
        tests: {
          match: ["ピアノを弾く【ことができる】。", "漢字を読む【ことができ】ません。", "ここで泳ぐ【ことはでき】ない。"],
          miss: ["ピアノが弾ける。"]
        }
      },
      "74": {
        level: "N4",
        pattern: "〜たことがある",
        meaning: "have done before (experience)",
        supported: true,
        subsumes: ["143", "53"],
        seq: ["~p:動詞", "s:た|だ&p:助動詞&t:特殊・タ", "s:こと|事&p:名詞", "s:が|は|も&p:助詞", "b:ある|ない"],
        tests: {
          match: ["京都に行っ【たことがある】。", "寿司を食べ【たことがあり】ますか。", "一度も見【たことがない】。"],
          miss: ["遅れることがある。"]
        }
      },
      "75": {
        level: "N4",
        pattern: "〜ことがある",
        meaning: "sometimes (does)",
        supported: true,
        subsumes: ["143", "53"],
        seq: ["~p:動詞|助動詞&f:基本形", "?<!s:た|だ&t:特殊・タ", "s:こと|事&p:名詞", "s:が|も&p:助詞", "b:ある"],
        tests: {
          match: ["電車が遅れる【ことがある】。", "たまに朝ご飯を食べない【ことがあり】ます。", "彼は怒る【こともある】。"],
          miss: ["京都に行ったことがある。"]
        }
      },
      "76": {
        level: "N4",
        pattern: "〜ことにする",
        meaning: "decide to",
        supported: true,
        subsumes: ["143"],
        seq: ["~p:動詞|助動詞&f:基本形", "s:こと|事&p:名詞", "s:に", "b:する"],
        tests: {
          match: ["毎日走る【ことにし】た。", "タバコをやめる【ことにする】。", "もう会わない【ことにし】ました。"],
          miss: ["毎日走ることになった。"]
        }
      },
      "77": {
        level: "N4",
        pattern: "〜ことになる",
        meaning: "it has been decided that / it turns out",
        supported: true,
        subsumes: ["143", "51"],
        seq: ["~p:動詞|助動詞&f:基本形", "s:こと|事&p:名詞", "s:に", "b:なる"],
        tests: {
          match: ["来月引っ越す【ことになっ】た。", "大阪へ転勤する【ことになり】ました。", "会議は中止する【ことになる】だろう。"],
          miss: ["来月引っ越すことにした。"]
        }
      },
      "78": {
        level: "N4",
        pattern: "〜(よ)うと思う",
        meaning: "I'm thinking of doing",
        supported: true,
        subsumes: ["79", "117"],
        seq: ["p:動詞&f:未然ウ接続|未然形", "s:う|よう&p:助動詞", "s:と&p:助詞", "b:思う|おもう|考える"],
        tests: {
          match: ["今日は早く【寝ようと思う】。", "来年日本へ【行こうと思い】ます。", "新しい車を【買おうと思っ】ている。"],
          miss: ["彼は来ると思う。"]
        }
      },
      "79": {
        level: "N4",
        pattern: "〜(よ)う (volitional)",
        meaning: "let's / I'll (plain volitional)",
        supported: true,
        seq: ["p:動詞&f:未然ウ接続|未然形", "s:う|よう&p:助動詞&t:不変化型"],
        tests: {
          match: ["一緒に【帰ろう】。", "そろそろ【食べよう】か。", "少し【休もう】よ。"],
          miss: ["明日は雨でしょう。"]
        }
      },
      "80": {
        level: "N4",
        pattern: "〜てみる",
        meaning: "try doing",
        supported: true,
        subsumes: ["28"],
        seq: ["~p:動詞|助動詞", "$TE", "b:みる&p:動詞,非自立"],
        tests: {
          match: ["この服を着【てみる】。", "一度食べ【てみ】たい。", "この本を読ん【でみ】てください。"],
          miss: ["テレビを見て笑った。"]
        }
      },
      "81": {
        level: "N4",
        pattern: "〜てしまう / 〜ちゃう",
        meaning: "end up doing / do completely (regret)",
        supported: true,
        alts: [
          ["~p:動詞|助動詞", "$TE", "b:しまう|仕舞う&p:動詞,非自立"],
          ["~p:動詞|助動詞", "b:ちゃう|じゃう|ちまう|じまう&p:動詞"]
        ],
        tests: {
          match: ["宿題を忘れ【てしまっ】た。", "ケーキを全部食べ【ちゃっ】た。", "財布をなくし【てしまい】ました。", "酒を飲ん【じまっ】た。"],
          miss: ["服をたんすにしまう。"]
        }
      },
      "82": {
        level: "N4",
        pattern: "〜ておく / 〜とく",
        meaning: "do in advance / leave as is",
        supported: true,
        alts: [
          ["~p:動詞|助動詞", "$TE", "b:おく|置く&p:動詞,非自立"],
          ["~p:動詞|助動詞", "b:とく|どく&p:動詞,非自立"]
        ],
        tests: {
          match: ["ホテルを予約し【ておく】。", "窓を開け【ておい】てください。", "ちゃんと書い【とく】よ。"],
          miss: ["机の上に本を置く。"]
        }
      },
      "83": {
        level: "N4",
        pattern: "〜てある",
        meaning: "has been done (resulting state)",
        supported: true,
        seq: ["~p:動詞", "$TE", "b:ある&p:動詞"],
        tests: {
          match: ["窓が開け【てある】。", "名前が書い【てあり】ます。", "もう準備し【てあっ】た。"],
          miss: ["机の上にお金がある。"]
        }
      },
      "84": {
        level: "N4",
        pattern: "〜ていく",
        meaning: "go on doing / do and go",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:いく|行く&p:動詞,非自立"],
        tests: {
          match: ["これから寒くなっ【ていく】。", "傘を持っ【ていき】なさい。", "人口が減っ【ていき】ます。"],
          miss: ["明日学校へ行く。"]
        }
      },
      "85": {
        level: "N4",
        pattern: "〜てくる",
        meaning: "come to / start to / do and come back",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:くる|来る&p:動詞,非自立"],
        tests: {
          match: ["雨が降っ【てき】た。", "飲み物を買っ【てくる】ね。", "だんだん分かっ【てき】ました。"],
          miss: ["友達が家に来る。"]
        }
      },
      "86": {
        level: "N4",
        pattern: "〜てあげる",
        meaning: "do for someone",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:あげる|上げる|やる|差し上げる&p:動詞,非自立"],
        tests: {
          match: ["弟に本を読ん【であげ】た。", "駅まで送っ【てあげる】よ。", "母を手伝っ【てあげ】ました。"],
          miss: ["友達にプレゼントをあげた。"]
        }
      },
      "87": {
        level: "N4",
        pattern: "〜てくれる",
        meaning: "(someone) does for me",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:くれる|呉れる&p:動詞,非自立"],
        tests: {
          match: ["友達が手伝っ【てくれ】た。", "母が料理を作っ【てくれる】。", "ちょっと待っ【てくれ】ない？"],
          miss: ["姉がお菓子をくれた。"]
        }
      },
      "88": {
        level: "N4",
        pattern: "〜てもらう",
        meaning: "have someone do (for me)",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:もらう|貰う|もらえる&p:動詞,非自立"],
        tests: {
          match: ["先生に作文を見【てもらっ】た。", "友達に写真を撮っ【てもらい】ました。", "医者に診【てもらう】。"],
          miss: ["先生から本をもらった。"]
        }
      },
      "89": {
        level: "N4",
        pattern: "〜てほしい",
        meaning: "want someone to do",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:ほしい|欲しい"],
        tests: {
          match: ["もっと早く来【てほしい】。", "部屋を片付け【て欲しい】んだけど。", "ずっとここにい【てほしかっ】た。"],
          miss: ["新しい車がほしい。"]
        }
      },
      "90": {
        level: "N4",
        pattern: "〜てくださいませんか / 〜てもらえませんか",
        meaning: "could you please…? (polite request)",
        supported: true,
        subsumes: ["87", "88", "138", "23", "18"],
        seq: ["~p:動詞|助動詞", "$TE", "b:くださる|下さる|もらえる|いただける|頂ける|くれる", "s:ませ", "s:ん", "s:か"],
        tests: {
          match: ["ちょっと手伝っ【てくださいませんか】。", "もう一度言っ【てもらえませんか】。", "道を教え【てくれませんか】？"],
          miss: ["ちょっと手伝ってください。"]
        }
      },
      "91": {
        level: "N4",
        pattern: "あげる / くれる / もらう",
        meaning: "give / give me / receive (things)",
        supported: true,
        seq: ["b:あげる|上げる|くれる|呉れる|もらう|貰う|やる|差し上げる|いただく|頂く|くださる|下さる&p:動詞,自立", "?<!s:て|で"],
        tests: {
          match: ["友達に本を【あげ】た。", "母が時計を【くれ】た。", "先生にペンを【もらい】ました。"],
          miss: ["弟を手伝ってあげた。"]
        }
      },
      "92": {
        level: "N4",
        pattern: "〜たら",
        meaning: "if / when (conditional)",
        supported: true,
        seq: ["~$PRED", "s:たら|だら&p:助動詞"],
        tests: {
          match: ["雨が降っ【たら】行かない。", "家に帰っ【たら】電話して。", "安かっ【たら】買う。"],
          miss: ["たらこが好きだ。"]
        }
      },
      "93": {
        level: "N4",
        pattern: "〜ば",
        meaning: "if (conditional)",
        supported: true,
        seq: ["~p:動詞|形容詞|助動詞&f:仮定", "s:ば&p:助詞,接続助詞"],
        tests: {
          match: ["安けれ【ば】買う。", "行け【ば】分かる。", "雨が降れ【ば】中止です。"],
          miss: ["そばを食べた。"]
        }
      },
      "94": {
        level: "N4",
        pattern: "〜と (conditional)",
        meaning: "when / whenever (natural result)",
        supported: true,
        seq: ["~p:動詞|形容詞|助動詞&f:基本形", "s:と&p:助詞,接続助詞"],
        tests: {
          match: ["春になる【と】桜が咲く。", "このボタンを押す【と】水が出る。", "安い【と】たくさん売れる。"],
          miss: ["友達と映画を見た。"]
        }
      },
      "95": {
        level: "N4",
        pattern: "〜なら",
        meaning: "if (it's the case that) / as for",
        supported: true,
        alts: [
          ["s:なら&b:だ&p:助動詞"],
          ["s:なら&p:接続詞"]
        ],
        tests: {
          match: ["東京【なら】新幹線が便利だ。", "行く【なら】早く行こう。", "君【なら】大丈夫だよ。"],
          miss: ["勉強しなければならない。"]
        }
      },
      "96": {
        level: "N4",
        pattern: "〜のに (although)",
        meaning: "even though / despite",
        supported: true,
        alts: [
          [
            "~$PRED",
            "s:の&p:名詞,非自立",
            "s:に&p:助詞,格助詞",
            {
              look: "!",
              seq: ["gap:4", "$PURPOSE"]
            }
          ],
          ["~$PRED", "s:のに&p:助詞,接続助詞"]
        ],
        tests: {
          match: ["勉強した【のに】、試験に落ちた。", "約束した【のに】来なかった。", "日曜日な【のに】仕事だ。"],
          miss: ["駅まで行くのに一時間かかる。"]
        }
      },
      "97": {
        level: "N4",
        pattern: "〜のに (purpose)",
        meaning: "in order to / for (doing)",
        supported: true,
        subsumes: ["96"],
        seq: ["~p:動詞&f:基本形", "s:の&p:名詞,非自立", "s:に&p:助詞,格助詞", "gap:4", "~$PURPOSE"],
        tests: {
          match: ["駅まで行く【のに】一時間かかる。", "この箱は荷物を送る【のに】便利です。", "料理を作る【のに】使います。"],
          miss: ["勉強したのに、落ちた。"]
        }
      },
      "98": {
        level: "N4",
        pattern: "〜ために",
        meaning: "in order to / because of",
        supported: true,
        alts: [
          ["~$PRED", "s:ため|為&p:名詞", "s:に|の?"],
          ["~p:名詞", "~s:の", "s:ため|為&p:名詞", "s:に|の?"]
        ],
        tests: {
          match: ["日本で働く【ために】日本語を勉強する。", "健康の【ために】毎日歩く。", "雨の【ため】、試合は中止になった。"],
          miss: ["ためになる話を聞いた。"]
        }
      },
      "99": {
        level: "N4",
        pattern: "〜ように (so that)",
        meaning: "so that / in order that",
        supported: true,
        seq: ["~p:動詞|助動詞&f:基本形", "s:よう&p:名詞,非自立", "s:に", "?!b:する|なる|言う|いう|頼む|伝える|お願い|注意"],
        tests: {
          match: ["忘れない【ように】メモする。", "よく聞こえる【ように】大きい声で話した。", "遅れない【ように】早く出た。"],
          miss: ["毎日走るようにしている。"]
        }
      },
      "100": {
        level: "N4",
        pattern: "〜ようにする",
        meaning: "try to / make sure to",
        supported: true,
        seq: ["~p:動詞|助動詞&f:基本形", "s:よう&p:名詞,非自立", "s:に", "b:する"],
        tests: {
          match: ["毎日野菜を食べる【ようにし】ている。", "遅刻しない【ようにし】てください。", "早く寝る【ようにする】。"],
          miss: ["日本語が話せるようになった。"]
        }
      },
      "101": {
        level: "N4",
        pattern: "〜ようになる",
        meaning: "come to (be able to) / start to",
        supported: true,
        subsumes: ["51"],
        seq: ["~p:動詞|助動詞&f:基本形", "s:よう&p:名詞,非自立", "s:に", "b:なる"],
        tests: {
          match: ["日本語が話せる【ようになっ】た。", "子供が一人で寝る【ようになり】ました。", "彼はタバコを吸わない【ようになっ】た。"],
          miss: ["毎日走るようにしている。"]
        }
      },
      "102": {
        level: "N4",
        pattern: "〜ように言う",
        meaning: "tell someone to (indirect command)",
        supported: true,
        seq: ["~p:動詞|助動詞&f:基本形", "s:よう&p:名詞,非自立", "s:に", "b:言う|いう|頼む|伝える|注意|お願い|命じる"],
        tests: {
          match: ["先生は静かにする【ように言っ】た。", "母に早く帰る【ように頼ま】れた。", "遅れない【ように伝え】てください。"],
          miss: ["忘れないようにメモした。"]
        }
      },
      "103": {
        level: "N4",
        pattern: "〜そうだ (looks like)",
        meaning: "looks / seems like (appearance)",
        supported: true,
        seq: ["~p:動詞&f:連用 || p:形容詞&f:ガル接続 || p:名詞,形容動詞語幹 || p:助動詞&f:ガル接続|連用", "s:そう&p:名詞,接尾,助動詞語幹"],
        tests: {
          match: ["このケーキはおいし【そう】だ。", "雨が降り【そう】です。", "彼は元気【そう】だった。"],
          miss: ["雨が降るそうだ。"]
        }
      },
      "104": {
        level: "N4",
        pattern: "〜そうだ (hearsay)",
        meaning: "I heard that",
        supported: true,
        alts: [
          ["~$PRED", "s:そう&p:名詞,特殊,助動詞語幹", "b:だ|です"],
          ["~$PRED&f:基本形", "s:そう&p:名詞", "b:だ|です"]
        ],
        tests: {
          match: ["明日は雨が降る【そうだ】。", "彼は来ない【そうです】。", "あの店はおいしい【そうだ】よ。"],
          miss: ["雨が降りそうだ。"]
        }
      },
      "105": {
        level: "N4",
        pattern: "〜ようだ",
        meaning: "it seems / appears",
        supported: true,
        alts: [
          ["~$PRED", "s:よう&p:名詞,非自立", "s:だ|です|でし|だっ|な|で&p:助動詞"],
          ["~p:名詞", "~s:の", "s:よう&p:名詞,非自立", "s:だ|です|でし|だっ|な|で&p:助動詞"]
        ],
        tests: {
          match: ["誰か来た【ようだ】。", "雨が降っている【ようです】。", "彼は病気の【ようだ】。"],
          miss: ["忘れないようにする。"]
        }
      },
      "106": {
        level: "N4",
        pattern: "〜みたいだ",
        meaning: "seems / like (casual)",
        supported: true,
        seq: ["s:みたい&p:名詞,非自立|助動詞"],
        tests: {
          match: ["子供【みたい】だ。", "雨が降っている【みたい】。", "夢【みたい】な話だ。"],
          miss: ["その映画を見たい。"]
        }
      },
      "107": {
        level: "N4",
        pattern: "〜らしい (apparently)",
        meaning: "apparently / I hear",
        supported: true,
        seq: ["~$PRED", "b:らしい&p:助動詞"],
        tests: {
          match: ["彼は来ない【らしい】。", "明日は雨が降る【らしい】よ。", "あの店は高い【らしい】。"],
          miss: ["とても素晴らしい。"]
        }
      },
      "108": {
        level: "N4",
        pattern: "〜かもしれない",
        meaning: "might / maybe",
        supported: true,
        alts: [
          ["s:かも&p:助詞", "b:しれる|知れる", "$NEG"],
          ["s:かも&p:助詞", "?!b:しれる|知れる"]
        ],
        tests: {
          match: ["雨が降る【かもしれない】。", "彼は来ない【かもしれません】。", "それ、いい【かも】。"],
          miss: ["しかも安い。"]
        }
      },
      "109": {
        level: "N4",
        pattern: "〜はずだ",
        meaning: "should be / expected to",
        supported: true,
        alts: [
          ["~$PRED", "s:はず|筈&p:名詞", "?!s:が"],
          ["~p:名詞", "~s:の", "s:はず|筈&p:名詞", "?!s:が"]
        ],
        tests: {
          match: ["彼はもうすぐ来る【はず】だ。", "鍵はここにある【はず】です。", "明日は休みの【はず】だ。"],
          miss: ["そんなはずがない。"]
        }
      },
      "110": {
        level: "N4",
        pattern: "〜はずがない",
        meaning: "there's no way that",
        supported: true,
        subsumes: ["109"],
        seq: ["s:はず|筈&p:名詞", "s:が|は", "b:ない"],
        tests: {
          match: ["彼が来る【はずがない】。", "そんな【はずはない】よ。", "あの人が嘘をつく【はずがない】。"],
          miss: ["彼はもうすぐ来るはずだ。"]
        }
      },
      "111": {
        level: "N4",
        pattern: "〜し",
        meaning: "and also / what's more (listing reasons)",
        supported: true,
        seq: ["~$PRED", "s:し&p:助詞,接続助詞"],
        tests: {
          match: ["この店は安い【し】おいしい。", "雨だ【し】、今日は行かない。", "時間もない【し】、お金もない。"],
          miss: ["毎日勉強した。"]
        }
      },
      "112": {
        level: "N4",
        pattern: "〜すぎる",
        meaning: "too much / overly",
        supported: true,
        alts: [
          ["~p:動詞&f:連用 || p:形容詞&f:ガル接続 || p:名詞,形容動詞語幹 || p:助動詞", "b:すぎる|過ぎる&p:動詞,非自立"],
          ["X:.+(すぎる|過ぎる)$&p:動詞"]
        ],
        tests: {
          match: ["昨日は食べ【すぎ】た。", "この問題は難し【すぎる】。", "この部屋は静か【すぎ】ます。"],
          miss: ["もう五時を過ぎた。"]
        }
      },
      "113": {
        level: "N4",
        pattern: "〜やすい / 〜にくい",
        meaning: "easy to / hard to",
        supported: true,
        seq: ["~p:動詞&f:連用", "b:やすい|にくい|づらい|易い|難い&p:形容詞"],
        tests: {
          match: ["この本は読み【やすい】。", "この字は読み【にくい】。", "この靴は歩き【にくかっ】た。"],
          miss: ["この服は安い。"]
        }
      },
      "114": {
        level: "N4",
        pattern: "〜方 (how to)",
        meaning: "way of doing",
        supported: true,
        alts: [
          ["~p:動詞&f:連用", "s:方|かた&p:名詞,接尾"],
          [
            "x:^.+[きぎしちにびみりいえけげせてねべめれ]方$&p:名詞"
          ]
        ],
        tests: {
          match: ["ケーキの【作り方】を教えて。", "漢字の【書き方】が分からない。", "この機械の【使い方】は簡単だ。"],
          miss: ["あの方は先生です。"]
        }
      },
      "115": {
        level: "N4",
        pattern: "〜しか〜ない",
        meaning: "only / nothing but",
        supported: true,
        seq: ["s:しか&p:助詞,係助詞", "gap:6", "s:ない|なかっ|なく|ませ|ず|ん&b:ない|ます|ん|ぬ"],
        tests: {
          match: ["百円【しか】持ってい【ない】。", "一人【しか】来【なかっ】た。", "少し【しか】食べ【ませ】ん。"],
          miss: ["しかし、行かない。"]
        }
      },
      "116": {
        level: "N4",
        pattern: "〜という + N",
        meaning: "called / named",
        supported: true,
        subsumes: ["118"],
        alts: [
          ["~p:名詞|記号,括弧閉", "s:と&p:助詞,格助詞", "b:いう|言う", "?=p:名詞"],
          ["~p:名詞|記号,括弧閉", "s:という&p:助詞", "?=p:名詞"]
        ],
        tests: {
          match: ["田中【という】人が来た。", "「さくら」【という】店に行った。", "これは何【という】花ですか。"],
          miss: ["彼は来ると言った。"]
        }
      },
      "117": {
        level: "N4",
        pattern: "〜と思う",
        meaning: "I think that",
        supported: true,
        seq: ["~p:動詞|形容詞|助動詞|名詞|記号", "s:と&p:助詞,格助詞,引用", "b:思う|おもう"],
        tests: {
          match: ["明日は雨だ【と思う】。", "彼は来ない【と思い】ます。", "いい考えだ【と思っ】た。"],
          miss: ["友達と話した。"]
        }
      },
      "118": {
        level: "N4",
        pattern: "〜と言う",
        meaning: "say that (quotation)",
        supported: true,
        seq: ["~p:動詞|形容詞|助動詞|名詞|記号", "s:と&p:助詞,格助詞,引用", "b:言う|いう|申す"],
        tests: {
          match: ["彼は来る【と言っ】た。", "「ありがとう」【と言い】ました。", "母は行かない【と言う】。"],
          miss: ["明日は雨だと思う。"]
        }
      },
      "119": {
        level: "N4",
        pattern: "〜って",
        meaning: "casual quote / topic (= と / は)",
        supported: true,
        seq: ["s:って|てば|ったら&p:助詞"],
        tests: {
          match: ["明日来る【って】。", "田中さん【って】誰？", "行かない【って】言った。"],
          miss: ["ちょっと待って。"]
        }
      },
      "120": {
        level: "N4",
        pattern: "〜でも",
        meaning: "even / …or something",
        supported: false,
        movedTo: "de-mo",
        note: 'Handled by particle pattern "de-mo" in src/particle-patterns.json (tests moved there).'
      },
      "121": {
        level: "N4",
        pattern: "疑問詞 + でも",
        meaning: "any- / every- (誰でも, 何でも, いつでも)",
        supported: false,
        movedTo: "de-mo",
        note: 'Handled by particle pattern "de-mo" in src/particle-patterns.json (tests moved there).'
      },
      "122": {
        level: "N4",
        pattern: "疑問詞 + か",
        meaning: "some- (誰か, 何か, どこか)",
        supported: true,
        subsumes: ["13"],
        seq: ["s:誰|だれ|何|なに|なん|いつ|どこ|どれ|どちら", "s:か&p:助詞", "?!s:。|？|?"],
        tests: {
          match: ["【誰か】来た。", "【何か】食べたい。", "【どこか】へ行こう。"],
          miss: ["誰が来たの？"]
        }
      },
      "123": {
        level: "N4",
        pattern: "疑問詞 + も〜ない",
        meaning: "no- / not any (誰も〜ない, 何も〜ない)",
        supported: true,
        subsumes: ["8"],
        seq: ["s:誰|だれ|何|なに|どこ|どれ|どちら", "s:も&p:助詞", "gap:6", "s:ない|なかっ|なく|ませ|ず&b:ない|ます|ぬ"],
        tests: {
          match: ["【誰も】来【なかっ】た。", "【何も】食べてい【ない】。", "今日は【どこも】行き【ませ】ん。"],
          miss: ["誰が来たの？"]
        }
      },
      "124": {
        level: "N4",
        pattern: "〜ても",
        meaning: "even if / even though",
        supported: true,
        seq: ["~p:動詞|形容詞|助動詞", "$TE", "s:も&p:助詞,係助詞"],
        tests: {
          match: ["雨が降っ【ても】行く。", "毎日食べ【ても】太らない。", "高く【ても】買います。"],
          miss: ["ここに座ってもいいですか。"]
        }
      },
      "125": {
        level: "N4",
        pattern: "〜ずに",
        meaning: "without doing",
        supported: true,
        seq: ["~p:動詞&f:未然", "s:ず&p:助動詞", "s:に&p:助詞"],
        tests: {
          match: ["朝ご飯を食べ【ずに】出かけた。", "辞書を使わ【ずに】読んだ。", "誰にも言わ【ずに】帰った。"],
          miss: ["何も言わず、帰った。"]
        }
      },
      "126": {
        level: "N4",
        pattern: "〜まま",
        meaning: "as is / while still (unchanged state)",
        supported: true,
        alts: [
          ["~$PRED", "s:まま|儘&p:名詞"],
          ["~p:名詞|連体詞", "~s:の?", "s:まま|儘&p:名詞"]
        ],
        tests: {
          match: ["靴を履いた【まま】入った。", "窓を開けた【まま】寝てしまった。", "町は昔の【まま】だ。"],
          miss: ["あの子はわがままだ。"]
        }
      },
      "127": {
        level: "N4",
        pattern: "〜ところだ",
        meaning: "about to / in the middle of / just did",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:ところ|所&p:名詞", "b:だ|です"],
        tests: {
          match: ["今から出かける【ところだ】。", "今ご飯を食べている【ところです】。", "ちょうど駅に着いた【ところだ】。"],
          miss: ["静かなところに住みたい。"]
        }
      },
      "128": {
        level: "N4",
        pattern: "〜たばかり",
        meaning: "just did",
        supported: true,
        seq: ["~p:動詞", "s:た|だ&p:助動詞&t:特殊・タ", "s:ばかり|ばっかり"],
        tests: {
          match: ["今起き【たばかり】です。", "日本に来【たばかり】で、何も分からない。", "さっき食べ【たばっかり】だよ。"],
          miss: ["ゲームばかりしている。"]
        }
      },
      "129": {
        level: "N4",
        pattern: "〜ばかり",
        meaning: "nothing but / only",
        supported: true,
        seq: ["?<!s:た|だ&t:特殊・タ", "s:ばかり|ばっかり&p:助詞"],
        tests: {
          match: ["弟はゲーム【ばかり】している。", "肉【ばっかり】食べないで。", "毎日お菓子【ばかり】食べている。"],
          miss: ["今起きたばかりです。"]
        }
      },
      "130": {
        level: "N4",
        pattern: "〜がる",
        meaning: "(someone else) shows signs of feeling",
        supported: true,
        seq: ["~p:形容詞|助動詞|名詞,形容動詞語幹", "b:がる&p:動詞,接尾"],
        tests: {
          match: ["子供が行きた【がる】。", "弟がおもちゃを欲し【がっ】ている。", "犬が寒【がっ】ている。"],
          miss: ["値段が上がる。"]
        }
      },
      "131": {
        level: "N4",
        pattern: "〜させる (causative)",
        meaning: "make / let someone do",
        supported: true,
        seq: ["~p:動詞&f:未然", "b:させる|せる&p:動詞,接尾|助動詞", "?!b:られる|れる"],
        tests: {
          match: ["子供に野菜を食べ【させる】。", "弟を買い物に行か【せ】た。", "待た【せ】てすみません。"],
          miss: ["先生に知らせる。"]
        }
      },
      "132": {
        level: "N4",
        pattern: "〜(ら)れる (passive)",
        meaning: "passive: be done to",
        supported: true,
        seq: ["~p:動詞&f:未然", "?<!b:させる|せる", "b:れる|られる&p:動詞,接尾|助動詞"],
        tests: {
          match: ["先生に褒め【られ】た。", "雨に降ら【れ】た。", "この本は多くの人に読ま【れ】ている。"],
          miss: ["本を読める。"]
        }
      },
      "133": {
        level: "N4",
        pattern: "可能形 (potential form)",
        meaning: "can do (potential verbs)",
        supported: true,
        alts: [
          ["X:^(書け|読め|話せ|行け|飲め|泳げ|待て|買え|会え|使え|歩け|帰れ|作れ|乗れ|撮れ|持て|遊べ|呼べ|選べ|休め|住め|払え|言え|歌え|走れ|洗え|習え|直せ|返せ|押せ|探せ|貸せ|出せ|頼め|楽しめ|弾け|聞け|働け|脱げ|急げ|眠れ|入れ|分けれ|見れ|来れ|着れ|寝れ|やれ|もらえ|思え)る$&p:動詞,自立"],
          ["~p:動詞&t:一段&f:未然", "b:れる&p:動詞,接尾"]
        ],
        tests: {
          match: ["私は【泳げる】。", "漢字が【書け】ない。", "この水は【飲め】ます。", "朝早く起き【れる】？"],
          miss: ["ドアを開ける。"]
        }
      },
      "134": {
        level: "N4",
        pattern: "〜させられる (causative-passive)",
        meaning: "be made to do",
        supported: true,
        subsumes: ["131", "132"],
        alts: [
          ["~p:動詞&f:未然", "b:させる|せる&p:動詞,接尾", "b:られる|れる&p:動詞,接尾"],
          [
            "X:^.+[さたかまらわがばなや]す$&p:動詞&f:未然",
            "b:れる&p:動詞,接尾"
          ]
        ],
        tests: {
          match: ["母に野菜を食べ【させられ】た。", "一時間も【待たされ】た。", "先生に作文を書か【せられる】。"],
          miss: ["子供に野菜を食べさせる。"]
        }
      },
      "135": {
        level: "N4",
        pattern: "〜させてください / 〜させてもらう",
        meaning: "please let me / be allowed to",
        supported: true,
        subsumes: ["131", "30", "88", "138"],
        seq: ["~p:動詞&f:未然", "b:させる|せる&s:させ|せ", "$TE", "b:くださる|下さる|もらう|貰う|いただく|頂く|もらえる|いただける"],
        tests: {
          match: ["少し考え【させてください】。", "ここで休ま【せてもらい】ます。", "一言言わ【せていただき】ます。"],
          miss: ["子供に考えさせる。"]
        }
      },
      "136": {
        level: "N4",
        pattern: "お〜になる",
        meaning: "honorific: (superior) does",
        supported: true,
        subsumes: ["51"],
        alts: [
          ["s:お|ご|御&p:接頭詞", "~p:名詞|動詞", "s:に&p:助詞", "b:なる"],
          [
            "x:^[おご御].&p:名詞,サ変接続",
            "s:に&p:助詞",
            "b:なる"
          ]
        ],
        tests: {
          match: ["先生が【お】帰り【になり】ました。", "社長は【お待ちになっ】ています。", "どちらで【お】求め【になり】ましたか。"],
          miss: ["お茶にします。"]
        }
      },
      "137": {
        level: "N4",
        pattern: "お〜する",
        meaning: "humble: I (do for you)",
        supported: true,
        seq: ["s:お|ご|御&p:接頭詞", "~p:動詞&f:連用 || p:名詞", "b:する|いたす|致す|申し上げる"],
        tests: {
          match: ["荷物を【お】持ち【し】ます。", "駅まで【ご】案内【し】ます。", "また【お】電話【いたし】ます。"],
          miss: ["お茶を飲む。"]
        }
      },
      "138": {
        level: "N4",
        pattern: "〜ていただく / 〜てくださる",
        meaning: "humble/honorific benefactive",
        supported: true,
        seq: ["~p:動詞|助動詞", "$TE", "b:いただく|頂く|くださる|下さる&p:動詞,非自立&!s:ください|下さい"],
        tests: {
          match: ["先生に教え【ていただい】た。", "部長が手伝っ【てくださっ】た。", "少々待っ【ていただき】たい。"],
          miss: ["ちょっと待ってください。"]
        }
      },
      "139": {
        level: "N4",
        pattern: "〜なさい",
        meaning: "do (gentle command)",
        supported: true,
        seq: ["~p:動詞&f:連用", "s:なさい|なさいよ&b:なさる"],
        tests: {
          match: ["早く寝【なさい】。", "静かにし【なさい】。", "ちゃんと野菜も食べ【なさい】よ。"],
          miss: ["何をなさいますか。"]
        }
      },
      "140": {
        level: "N4",
        pattern: "命令形 (imperative)",
        meaning: "do it! (blunt command)",
        supported: true,
        seq: ["p:動詞&f:命令&!b:なさる|くださる|下さる|いらっしゃる|おっしゃる"],
        tests: {
          match: ["早く【来い】！", "【頑張れ】！", "そこで【止まれ】。"],
          miss: ["早く来る。"]
        }
      },
      "141": {
        level: "N4",
        pattern: "〜な (prohibition)",
        meaning: "don't! (blunt prohibition)",
        supported: true,
        seq: ["~p:動詞|助動詞&f:基本形", "s:な&p:助詞,終助詞"],
        tests: {
          match: ["触る【な】。", "そこに入る【な】！", "絶対に忘れる【な】よ。"],
          miss: ["きれいな花だ。"]
        }
      },
      "142": {
        level: "N4",
        pattern: "〜の (nominalizer)",
        meaning: "the act of (turns a clause into a noun)",
        supported: true,
        weak: true,
        seq: ["~$PRED", "s:の&p:名詞,非自立", "s:が|を|は|も&p:助詞"],
        tests: {
          match: ["歌う【のが】好きだ。", "走る【のは】楽しい。", "彼が来る【のを】待つ。"],
          miss: ["私の本です。"]
        }
      },
      "143": {
        level: "N4",
        pattern: "〜こと (nominalizer)",
        meaning: "the fact / act of",
        supported: true,
        weak: true,
        seq: ["~$PRED", "s:こと|事&p:名詞,非自立"],
        tests: {
          match: ["趣味は本を読む【こと】です。", "日本語を話す【こと】は難しい。", "大切な【こと】を忘れた。"],
          miss: ["事故があった。"]
        }
      },
      "144": {
        level: "N4",
        pattern: "〜んです / 〜のだ",
        meaning: "explanatory (it's that…)",
        supported: true,
        seq: ["~$PRED", "s:ん|の&p:名詞,非自立", "b:だ|です"],
        tests: {
          match: ["頭が痛い【んです】。", "どうした【んです】か。", "彼は行く【のだ】。"],
          miss: ["今日は行きません。"]
        }
      },
      "145": {
        level: "N4",
        pattern: "〜場合は",
        meaning: "in the case of / if",
        supported: true,
        alts: [
          ["~$PRED", "s:場合&p:名詞", "s:は|に|も?"],
          ["~p:名詞", "~s:の", "s:場合&p:名詞", "s:は|に|も?"]
        ],
        tests: {
          match: ["雨が降った【場合は】中止です。", "火事の【場合は】ここから逃げてください。", "遅れる【場合は】連絡してください。"],
          miss: ["その場合はどうする？"]
        }
      },
      "146": {
        level: "N3",
        pattern: "〜かどうか",
        meaning: "whether or not",
        supported: true,
        subsumes: ["13"],
        seq: ["T:かどうか"],
        tests: {
          match: ["行く【かどうか】分からない。", "おいしい【かどうか】食べてみて。", "正しい【かどうか】確認してください。"],
          miss: ["どうか助けてください。"]
        }
      },
      "147": {
        level: "N3",
        pattern: "〜(よ)うとする",
        meaning: "try to / be about to",
        supported: true,
        subsumes: ["79"],
        seq: ["p:動詞&f:未然ウ接続|未然形", "s:う|よう&p:助動詞", "s:と&p:助詞", "b:する"],
        tests: {
          match: ["ドアを【開けようとし】た。", "ちょうど【寝ようとし】ていた。", "彼は【話そうとし】ない。"],
          miss: ["今日は早く寝ようと思う。"]
        }
      },
      "148": {
        level: "N3",
        pattern: "〜わけだ",
        meaning: "that's why / no wonder",
        supported: true,
        seq: ["~$PRED", "s:わけ|訳&p:名詞", "b:だ|です"],
        tests: {
          match: ["窓が開いている。寒い【わけだ】。", "それなら彼が怒る【わけです】。", "だから安かった【わけだ】ね。"],
          miss: ["そんなわけがない。"]
        }
      },
      "149": {
        level: "N3",
        pattern: "〜わけではない",
        meaning: "it doesn't mean that / not necessarily",
        supported: true,
        subsumes: ["61"],
        alts: [
          ["s:わけ|訳&p:名詞", "s:で|じゃ", "s:は?", "b:ない|ある", "$NEG?"],
          ["s:わけ|訳&p:名詞", "s:じゃ|では", "$NAI"]
        ],
        tests: {
          match: ["肉が嫌いな【わけではない】。", "全部分かった【わけじゃない】よ。", "行きたくない【わけではありません】。"],
          miss: ["だから寒いわけだ。"]
        }
      },
      "150": {
        level: "N3",
        pattern: "〜わけがない",
        meaning: "there's no way",
        supported: true,
        seq: ["s:わけ|訳&p:名詞", "s:が|は", "b:ない"],
        tests: {
          match: ["彼が来る【わけがない】。", "そんなこと、できる【わけがない】。", "あの店が安い【わけはない】。"],
          miss: ["肉が嫌いなわけではない。"]
        }
      },
      "151": {
        level: "N3",
        pattern: "〜わけにはいかない",
        meaning: "can't (for social/moral reasons)",
        supported: true,
        subsumes: ["4"],
        seq: ["s:わけ|訳&p:名詞", "s:に", "s:は|も", "b:いく|行く", "$NEG"],
        tests: {
          match: ["約束したから、行かない【わけにはいかない】。", "仕事を休む【わけにはいかない】。", "ここでやめる【わけにもいかない】よ。"],
          miss: ["行くわけがない。"]
        }
      },
      "152": {
        level: "N3",
        pattern: "〜ことはない",
        meaning: "there's no need to",
        supported: true,
        subsumes: ["143"],
        seq: ["~p:動詞&f:基本形", "s:こと|事&p:名詞", "s:は", "b:ない"],
        tests: {
          match: ["心配する【ことはない】。", "そんなに急ぐ【ことはない】よ。", "わざわざ来る【ことはない】。"],
          miss: ["京都に行ったことはない。"]
        }
      },
      "153": {
        level: "N3",
        pattern: "〜ことにしている",
        meaning: "make it a rule to",
        supported: true,
        subsumes: ["76", "29", "143"],
        alts: [
          ["~p:動詞|助動詞&f:基本形", "s:こと|事", "s:に", "b:する", "$TE", "b:いる&p:動詞,非自立"],
          ["~p:動詞|助動詞&f:基本形", "s:こと|事", "s:に", "b:する", "b:てる&p:動詞,非自立"]
        ],
        tests: {
          match: ["毎朝走る【ことにしている】。", "夜は食べない【ことにしてい】ます。", "日曜は休む【ことにしてる】。"],
          miss: ["毎朝走ることにした。"]
        }
      },
      "154": {
        level: "N3",
        pattern: "〜ことになっている",
        meaning: "it's arranged / the rule is",
        supported: true,
        subsumes: ["77", "29", "143"],
        alts: [
          ["~p:動詞|助動詞&f:基本形", "s:こと|事", "s:に", "b:なる", "$TE", "b:いる&p:動詞,非自立"],
          ["~p:動詞|助動詞&f:基本形", "s:こと|事", "s:に", "b:なる", "b:てる&p:動詞,非自立"]
        ],
        tests: {
          match: ["明日会う【ことになっている】。", "ここでは靴を脱ぐ【ことになってい】ます。", "来週出張する【ことになってる】。"],
          miss: ["来週出張することになった。"]
        }
      },
      "155": {
        level: "N3",
        pattern: "〜によって / 〜による",
        meaning: "by / depending on / due to",
        supported: false,
        movedTo: "ni-yotte",
        note: 'Handled by particle pattern "ni-yotte" in src/particle-patterns.json (tests moved there).'
      },
      "156": {
        level: "N3",
        pattern: "〜について",
        meaning: "about / concerning",
        supported: false,
        movedTo: "ni-tsuite",
        note: 'Handled by particle pattern "ni-tsuite" in src/particle-patterns.json (tests moved there).'
      },
      "157": {
        level: "N3",
        pattern: "〜に対して",
        meaning: "towards / against / in contrast to",
        supported: false,
        movedTo: "ni-taishite",
        note: 'Handled by particle pattern "ni-taishite" in src/particle-patterns.json (tests moved there).'
      },
      "158": {
        level: "N3",
        pattern: "〜にとって",
        meaning: "for / to (from the viewpoint of)",
        supported: false,
        movedTo: "ni-totte",
        note: 'Handled by particle pattern "ni-totte" in src/particle-patterns.json (tests moved there).'
      },
      "159": {
        level: "N3",
        pattern: "〜として",
        meaning: "as (in the role of)",
        supported: false,
        movedTo: "to-shite",
        note: 'Handled by particle pattern "to-shite" in src/particle-patterns.json (tests moved there).'
      },
      "160": {
        level: "N3",
        pattern: "〜によると / 〜によれば",
        meaning: "according to",
        supported: false,
        movedTo: "ni-yoru-to",
        note: 'Handled by particle pattern "ni-yoru-to" in src/particle-patterns.json (tests moved there).'
      },
      "161": {
        level: "N3",
        pattern: "〜に比べて",
        meaning: "compared to",
        supported: true,
        subsumes: ["4", "7", "28", "94"],
        seq: ["T:に比べて|に比べ|に比べると|に比べれば|にくらべて|と比べて|と比べると|と比べたら"],
        tests: {
          match: ["去年【に比べて】今年は暑い。", "東京【と比べると】大阪は小さい。", "兄【に比べ】、弟は静かだ。"],
          miss: ["二つの答えを比べてみる。"]
        }
      },
      "162": {
        level: "N3",
        pattern: "〜に関して",
        meaning: "regarding / in relation to",
        supported: false,
        movedTo: "ni-kanshite",
        note: 'Handled by particle pattern "ni-kanshite" in src/particle-patterns.json (tests moved there).'
      },
      "163": {
        level: "N3",
        pattern: "〜とおり / 〜どおり",
        meaning: "as / in accordance with",
        supported: true,
        alts: [
          ["~$PRED || p:名詞", "~s:の?", "s:とおり|通り&p:名詞,非自立"],
          ["~p:名詞", "s:どおり|通り&p:名詞,接尾"]
        ],
        tests: {
          match: ["先生が言った【とおり】にした。", "予定【どおり】に終わった。", "説明書の【とおり】に作る。"],
          miss: ["この通りを渡る。"]
        }
      },
      "164": {
        level: "N3",
        pattern: "〜うちに",
        meaning: "while (before it changes)",
        supported: true,
        subsumes: ["4"],
        seq: ["~$PRED || p:名詞", "~s:の?", "s:うち|内&p:名詞,非自立", "s:に"],
        tests: {
          match: ["若い【うちに】旅行したい。", "温かい【うちに】食べてください。", "日本にいる【うちに】富士山に登りたい。"],
          miss: ["うちに遊びに来て。"]
        }
      },
      "165": {
        level: "N3",
        pattern: "〜ないうちに",
        meaning: "before (something happens)",
        supported: true,
        subsumes: ["164", "25", "4"],
        seq: ["~p:動詞|助動詞", "s:ない&p:助動詞", "s:うち|内", "s:に"],
        tests: {
          match: ["暗くなら【ないうちに】帰ろう。", "雨が降ら【ないうちに】洗濯物を入れて。", "忘れ【ないうちに】メモする。"],
          miss: ["若いうちに旅行したい。"]
        }
      },
      "166": {
        level: "N3",
        pattern: "〜最中に",
        meaning: "in the middle of",
        supported: true,
        seq: ["~$PRED || p:名詞", "~s:の?", "s:最中&p:名詞", "s:に|だ|です?"],
        tests: {
          match: ["食事の【最中に】電話が鳴った。", "会議の【最中に】寝てしまった。", "今考えている【最中だ】。"],
          miss: ["最中というお菓子を食べた。"]
        }
      },
      "167": {
        level: "N3",
        pattern: "〜たびに",
        meaning: "every time",
        supported: true,
        subsumes: ["4"],
        seq: ["~$PRED || p:名詞", "~s:の?", "s:たび|度&r:タビ", "s:に"],
        tests: {
          match: ["会う【たびに】話が長くなる。", "旅行の【たびに】写真を撮る。", "この歌を聞く【度に】泣いてしまう。"],
          miss: ["来年は旅に出たい。"]
        }
      },
      "168": {
        level: "N3",
        pattern: "〜ついでに",
        meaning: "while (doing A), also do B",
        supported: true,
        subsumes: ["4"],
        seq: ["~$PRED || p:名詞", "~s:の?", "s:ついで&p:名詞", "s:に"],
        tests: {
          match: ["買い物の【ついでに】郵便局に寄った。", "駅に行く【ついでに】手紙を出して。", "散歩の【ついでに】パンを買った。"],
          miss: ["お茶を注いでください。"]
        }
      },
      "169": {
        level: "N3",
        pattern: "〜おかげで",
        meaning: "thanks to",
        supported: true,
        seq: ["~$PRED || p:名詞", "~s:の?", "s:おかげ|お陰|お蔭", "s:で|だ|です"],
        tests: {
          match: ["先生の【おかげで】合格した。", "薬を飲んだ【おかげで】よくなった。", "みんなが手伝ってくれた【お陰で】早く終わった。"],
          miss: ["木の陰で休む。"]
        }
      },
      "170": {
        level: "N3",
        pattern: "〜せいで",
        meaning: "because of (blame)",
        supported: true,
        seq: ["~$PRED || p:名詞", "~s:の?", "s:せい|所為&p:名詞", "s:で|だ|か|です"],
        tests: {
          match: ["雨の【せいで】試合が中止になった。", "寝坊した【せいで】遅刻した。", "君の【せいだ】よ。"],
          miss: ["先生に会った。"]
        }
      },
      "171": {
        level: "N3",
        pattern: "〜くせに",
        meaning: "even though (critical)",
        supported: true,
        subsumes: ["4"],
        seq: ["~$PRED || p:名詞", "~s:の?", "s:くせ|癖&p:名詞,非自立", "s:に"],
        tests: {
          match: ["知っている【くせに】教えてくれない。", "子供の【くせに】生意気だ。", "下手な【くせに】歌いたがる。"],
          miss: ["爪をかむ癖がある。"]
        }
      },
      "172": {
        level: "N3",
        pattern: "〜っぽい",
        meaning: "-ish / tends to",
        supported: true,
        alts: [
          ["b:っぽい&p:形容詞"],
          ["X:^.+っぽい$&p:形容詞"]
        ],
        tests: {
          match: ["彼は子供【っぽい】。", "この服は【安っぽい】。", "最近【忘れっぽく】なった。"],
          miss: ["箱は空っぽだ。"]
        }
      },
      "173": {
        level: "N3",
        pattern: "〜らしい (typical)",
        meaning: "typical of / befitting",
        supported: true,
        alts: [
          ["~p:名詞", "b:らしい&p:形容詞,接尾"],
          ["X:^(?!素晴|すば|新|あたら|珍|めずら|汚|きたな|いや|嫌|可愛|かわい|馬鹿|ばか|阿呆|あほ|わざと|憎|にく|もっとも|尤も).+らしい$&p:形容詞"],
          ["~p:名詞", "b:らしい&p:助動詞", "?=p:名詞"]
        ],
        tests: {
          match: ["彼は【男らしい】。", "今日は春【らしい】天気だ。", "子供【らしい】服を着ている。"],
          miss: ["とても素晴らしい。"]
        }
      },
      "174": {
        level: "N3",
        pattern: "〜ふりをする",
        meaning: "pretend to",
        supported: true,
        seq: ["~$PRED || p:名詞", "~s:の?", "s:ふり|振り&p:名詞", "s:を", "b:する"],
        tests: {
          match: ["知らない【ふりをする】。", "寝た【ふりをし】た。", "病気の【ふりをし】て休んだ。"],
          miss: ["雨が降り出した。"]
        }
      },
      "175": {
        level: "N3",
        pattern: "〜ばいい / 〜たらいい / 〜といい",
        meaning: "should / it would be good to",
        supported: true,
        subsumes: ["93", "92", "94"],
        alts: [
          ["~$PRED", "s:ば&p:助詞", "$IIYOI"],
          ["~$PRED", "s:たら|だら", "$IIYOI"],
          ["~p:動詞&f:基本形", "s:と&p:助詞", "s:いい|よい|良い"]
        ],
        tests: {
          match: ["どうすれ【ばいい】ですか。", "先生に聞い【たらいい】よ。", "早く治る【といい】ですね。"],
          miss: ["行けば分かる。"]
        }
      },
      "176": {
        level: "N3",
        pattern: "〜たらどう",
        meaning: "why don't you…? (suggestion)",
        supported: true,
        subsumes: ["92"],
        seq: ["~$PRED", "s:たら|だら", "s:どう|いかが", "b:だ|です?"],
        tests: {
          match: ["先生に聞い【たらどう】？", "少し休ん【だらどうです】か。", "もう寝【たらいかがです】か。"],
          miss: ["雨が降ったら行かない。"]
        }
      },
      "177": {
        level: "N3",
        pattern: "〜ばよかった",
        meaning: "I wish I had / should have",
        supported: true,
        subsumes: ["93", "92", "175", "69"],
        seq: ["~$PRED", "s:ば|たら|だら", "s:よかっ&b:よい|いい|良い", "s:た"],
        tests: {
          match: ["もっと勉強すれ【ばよかった】。", "早く来れ【ばよかった】のに。", "傘を持ってくれ【ばよかった】。"],
          miss: ["行けばいいよ。"]
        }
      },
      "178": {
        level: "N3",
        pattern: "〜ば〜ほど",
        meaning: "the more…, the more",
        supported: true,
        subsumes: ["93", "179"],
        seq: ["~$PRED", "s:ば&p:助詞", "gap:4", "~$PRED", "s:ほど|程"],
        tests: {
          match: ["読め【ば】読む【ほど】面白い。", "考えれ【ば】考える【ほど】分からなくなる。", "練習すれ【ば】する【ほど】上手になる。"],
          miss: ["死ぬほど疲れた。"]
        }
      },
      "179": {
        level: "N3",
        pattern: "〜ほど",
        meaning: "to the extent that / about",
        supported: true,
        seq: ["~$PRED || p:名詞", "s:ほど|程&p:助詞"],
        tests: {
          match: ["死ぬ【ほど】疲れた。", "泣きたい【ほど】嬉しい。", "今年は去年【ほど】寒くない。"],
          miss: ["ほどほどにしよう。"]
        }
      },
      "180": {
        level: "N3",
        pattern: "〜さえ",
        meaning: "even",
        supported: true,
        seq: ["s:さえ|でさえ&p:助詞"],
        tests: {
          match: ["子供で【さえ】分かる。", "名前【さえ】書けない。", "水【さえ】飲めなかった。"],
          miss: ["今日は頭がさえている。"]
        }
      },
      "181": {
        level: "N3",
        pattern: "〜さえ〜ば",
        meaning: "if only / as long as",
        supported: true,
        subsumes: ["180", "93"],
        seq: ["s:さえ&p:助詞", "gap:4", "~$PRED", "s:ば|たら|なら"],
        tests: {
          match: ["お金【さえ】あれ【ば】買える。", "薬を飲み【さえ】すれ【ば】治る。", "時間【さえ】あれ【ば】行きたい。"],
          miss: ["名前さえ書けない。"]
        }
      },
      "182": {
        level: "N3",
        pattern: "〜こそ",
        meaning: "precisely / it is … that (emphasis)",
        supported: true,
        seq: ["s:こそ&p:助詞"],
        tests: {
          match: ["今度【こそ】勝つ。", "こちら【こそ】よろしく。", "これ【こそ】本物だ。"],
          miss: ["こっそり出かけた。"]
        }
      },
      "183": {
        level: "N3",
        pattern: "〜なんか / 〜なんて",
        meaning: "things like (dismissive)",
        supported: true,
        seq: ["~p:名詞|動詞|助動詞|形容詞", "s:なんか|なんて|なんぞ&p:助詞|フィラー"],
        tests: {
          match: ["勉強【なんか】したくない。", "幽霊【なんて】いない。", "彼が来る【なんて】思わなかった。"],
          miss: ["なんか、眠い。"]
        }
      },
      "184": {
        level: "N3",
        pattern: "〜とか",
        meaning: "things like / or (casual listing)",
        supported: true,
        seq: ["s:とか&p:助詞"],
        tests: {
          match: ["犬【とか】猫とかが好き。", "本を読む【とか】、映画を見るとか。", "田中さん【とか】、来るの？"],
          miss: ["とかげがいる。"]
        }
      },
      "185": {
        level: "N3",
        pattern: "〜たとたん(に)",
        meaning: "just as / the moment",
        supported: true,
        seq: ["~p:動詞", "s:た|だ&p:助動詞&t:特殊・タ", "s:とたん|途端", "s:に?"],
        tests: {
          match: ["家を出【たとたんに】雨が降り出した。", "立ち上がっ【た途端】、めまいがした。", "ドアを開け【たとたん】、猫が逃げた。"],
          miss: ["その途端、電気が消えた。"]
        }
      },
      "186": {
        level: "N3",
        pattern: "〜っけ",
        meaning: "was it…? (trying to recall)",
        supported: true,
        seq: ["s:っけ|け&p:助詞,終助詞"],
        tests: {
          match: ["あの人の名前は何だ【っけ】。", "明日は休みだった【っけ】？", "どこに置いた【っけ】。"],
          miss: ["けっこうです。"]
        }
      },
      "187": {
        level: "N3",
        pattern: "〜じゃないか / 〜じゃん",
        meaning: "isn't it? / you see (assertion)",
        supported: true,
        subsumes: ["61", "13"],
        alts: [
          ["s:じゃ|では", "s:ない&p:助動詞|形容詞", "s:か"],
          ["s:じゃ|では", "s:ない&p:助動詞|形容詞", "s:です", "s:か"],
          ["s:じゃん&p:助詞|助動詞"]
        ],
        tests: {
          match: ["いい【じゃないか】。", "なんだ、おいしい【じゃないか】。", "言った【じゃん】！"],
          miss: ["私は学生じゃない。"]
        }
      },
      "188": {
        level: "N3",
        pattern: "〜だけでなく",
        meaning: "not only … but also",
        supported: true,
        subsumes: ["67", "58"],
        alts: [
          ["s:だけ&p:助詞", "s:で", "s:なく|は"],
          ["s:だけ&p:助詞", "s:じゃ", "s:なく"]
        ],
        tests: {
          match: ["英語【だけでなく】中国語も話せる。", "安い【だけでなく】おいしい。", "子供【だけじゃなく】大人も楽しめる。"],
          miss: ["一つだけです。"]
        }
      },
      "189": {
        level: "N3",
        pattern: "〜てたまらない",
        meaning: "unbearably / dying to",
        supported: true,
        subsumes: ["28"],
        alts: [
          ["~$PRED", "$TE", "b:たまらない|堪らない"],
          ["~$PRED", "$TE", "b:たまる|堪る", "$NEG"]
        ],
        tests: {
          match: ["寒く【てたまらない】。", "会いたく【てたまらない】。", "嬉しく【てたまりません】。"],
          miss: ["お金が貯まらない。"]
        }
      },
      "190": {
        level: "N3",
        pattern: "〜てしょうがない / 〜て仕方がない",
        meaning: "extremely / can't help it",
        supported: true,
        subsumes: ["28"],
        seq: ["~$PRED", "$TE", "s:しょうが|仕方|しかた|しよう&p:名詞", "s:が?", "$NAI"],
        tests: {
          match: ["眠く【てしょうがない】。", "暑く【て仕方がない】。", "彼のことが気になっ【てしかたない】。"],
          miss: ["仕方がない。"]
        }
      },
      "191": {
        level: "N3",
        pattern: "〜に違いない",
        meaning: "must be / no doubt",
        supported: true,
        subsumes: ["4"],
        seq: [
          "s:に&p:助詞",
          "s:違い|ちがい",
          {
            alt: [
              ["$NAI"],
              ["b:ある", "$NEG"]
            ]
          }
        ],
        tests: {
          match: ["彼は来る【に違いない】。", "犯人はあの男【に違いない】。", "きっと疲れている【に違いありません】。"],
          miss: ["二つの違いが分からない。"]
        }
      },
      "192": {
        level: "N3",
        pattern: "〜に決まっている",
        meaning: "certainly / bound to",
        supported: true,
        subsumes: ["4", "29"],
        alts: [
          ["~$PRED || p:名詞", "s:に&p:助詞", "b:決まる|きまる", "$TE", "b:いる&p:動詞,非自立"],
          ["~$PRED || p:名詞", "s:に&p:助詞", "b:決まる|きまる", "b:てる&p:動詞,非自立"]
        ],
        tests: {
          match: ["そんなことをしたら怒られる【に決まっている】。", "高い【に決まってる】よ。", "うそ【に決まってい】ます。"],
          miss: ["会議の日が決まった。"]
        }
      },
      "193": {
        level: "N3",
        pattern: "〜べきだ",
        meaning: "should / ought to",
        supported: true,
        seq: ["b:べし|べき&p:助動詞"],
        tests: {
          match: ["もっと勉強する【べき】だ。", "約束は守る【べき】です。", "行く【べき】ではない。"],
          miss: ["すべて終わった。"]
        }
      },
      "194": {
        level: "N3",
        pattern: "〜につれて",
        meaning: "as (one thing changes, another does)",
        supported: true,
        subsumes: ["4"],
        seq: ["T:につれて|につれ"],
        tests: {
          match: ["年をとる【につれて】体が弱くなる。", "時間がたつ【につれて】寒くなった。", "経済の発展【につれ】、生活が豊かになった。"],
          miss: ["子供を連れて行く。"]
        }
      },
      "195": {
        level: "N3",
        pattern: "〜わりに",
        meaning: "considering / for (unexpectedly)",
        supported: true,
        seq: ["~$PRED || p:名詞", "~s:の?", "s:わり|割&p:名詞", "s:に|には"],
        tests: {
          match: ["値段の【わりに】おいしい。", "よく食べる【わりに】太らない。", "年の【割に】若く見える。"],
          miss: ["割り勘にしよう。"]
        }
      },
      "196": {
        level: "N3",
        pattern: "〜始める / 〜出す",
        meaning: "start to / burst into",
        supported: true,
        alts: [
          ["~p:動詞&f:連用", "b:始める|はじめる|出す|だす&p:動詞,非自立"],
          ["X:^.+(出す|だす|始める)$&p:動詞&!X:^(取り出す|思い出す|引き出す|追い出す|呼び出す|差し出す|持ち出す|飛び出す|抜け出す|生み出す|作り出す|見出す|見いだす|乗り出す|貸し出す|打ち出す|送り出す|売り出す|案出す|提出す|輸出す)$"]
        ],
        tests: {
          match: ["雨が【降り出し】た。", "急に泣き【出し】た。", "本を読み【始め】た。"],
          miss: ["昔のことを思い出した。"]
        }
      },
      "197": {
        level: "N3",
        pattern: "〜終わる / 〜続ける",
        meaning: "finish doing / keep doing",
        supported: true,
        alts: [
          ["~p:動詞&f:連用", "b:終わる|おわる|終える|続ける|つづける|続く&p:動詞"],
          ["X:^.+(終わる|続ける)$&p:動詞"]
        ],
        tests: {
          match: ["本を読み【終わっ】た。", "雨が降り【続け】ている。", "三時間も歩き【続け】た。"],
          miss: ["授業が終わった。"]
        }
      },
      "198": {
        level: "N3",
        pattern: "〜までに",
        meaning: "by (deadline)",
        supported: true,
        subsumes: ["12", "4"],
        seq: ["s:まで&p:助詞", "s:に&p:助詞"],
        tests: {
          match: ["五時【までに】帰る。", "明日【までに】レポートを出してください。", "夏【までに】やせたい。"],
          miss: ["駅まで歩く。"]
        }
      },
      "199": {
        level: "N3",
        pattern: "〜間 / 〜間に",
        meaning: "during / while",
        supported: true,
        seq: ["~$PRED || p:名詞", "~s:の?", "s:間|あいだ&p:名詞", "s:に|は|中|じゅう?", "?!s:で|では|にて", "?!b:合う|あう|合わせる|合わす"],
        tests: {
          match: ["夏休みの【間に】旅行した。", "母が寝ている【間に】家を出た。", "長い【間】待っていた。"],
          miss: ["時間がない。", "電車に間に合った。", "専門家の間では意見が分かれている。"]
        }
      },
      "200": {
        level: "N3",
        pattern: "〜中 / 〜中に",
        meaning: "during / throughout / currently",
        supported: true,
        alts: [
          ["~p:名詞", "s:中|じゅう|ちゅう&p:名詞,接尾", "s:に?"],
          ["x:^(一日|一年|一晩|世界|日本|町|体|家|午前|今日|今週|今月|今年|仕事|授業|会議|勉強|食事|電話|工事|準備|営業|休暇|旅行)中$&p:名詞", "s:に?"]
        ],
        tests: {
          match: ["今は仕事【中】です。", "【一日中】雨だった。", "今週【中に】終わらせる。"],
          miss: ["部屋の中に入る。"]
        }
      },
      "201": {
        level: "N3",
        pattern: "〜ずつ",
        meaning: "each / at a time",
        supported: true,
        seq: ["s:ずつ|づつ&p:助詞"],
        tests: {
          match: ["一つ【ずつ】取ってください。", "少し【ずつ】上手になる。", "一人二枚【ずつ】配る。"],
          miss: ["ずっと待っていた。"]
        }
      },
      "202": {
        level: "N3",
        pattern: "尊敬語 (special honorific verbs)",
        meaning: "いらっしゃる・おっしゃる・召し上がる・なさる・ご覧になる",
        supported: true,
        alts: [
          ["b:いらっしゃる|おっしゃる|召し上がる|めしあがる|なさる|お越し|ご存じ|ご存知|ご覧&!p:動詞,非自立"],
          ["s:ご|御&p:接頭詞", "s:覧|存じ|存知"]
        ],
        tests: {
          match: ["先生が【いらっしゃい】ました。", "社長は何と【おっしゃっ】たの？", "どうぞ【召し上がっ】てください。"],
          miss: ["先生が来ました。"]
        }
      },
      "203": {
        level: "N3",
        pattern: "謙譲語 (special humble verbs)",
        meaning: "参る・申す・伺う・いたす・拝見する・おる",
        supported: true,
        alts: [
          ["b:参る|まいる|申す|申し上げる|伺う|うかがう|いたす|致す|存じる|存ずる|拝見|拝借|拝読|頂戴|お目にかかる"],
          ["~s:て|で&p:助詞", "s:おり|おる|おっ|おれ|居り|居る"],
          ["b:いただく|頂く&p:動詞,自立"]
        ],
        tests: {
          match: ["田中と【申し】ます。", "明日そちらに【伺い】ます。", "父は今出かけて【おり】ます。"],
          miss: ["明日そちらに行きます。"]
        }
      },
      "204": {
        level: "N3",
        pattern: "お〜ください",
        meaning: "please (honorific request)",
        supported: true,
        alts: [
          [
            "x:^[おご御].&p:名詞",
            "s:ください|下さい"
          ],
          ["s:お|ご|御&p:接頭詞", "~p:名詞|動詞", "s:ください|下さい"]
        ],
        tests: {
          match: ["少々【お待ちください】。", "こちらに【お】座り【ください】。", "お名前を【ご】記入【ください】。"],
          miss: ["これをください。"]
        }
      },
      "205": {
        level: "N3",
        pattern: "〜てよかった",
        meaning: "I'm glad that",
        supported: true,
        subsumes: ["32", "69", "28"],
        seq: ["~$PRED", "$TE", "s:よかっ&b:よい|いい|良い", "s:た"],
        tests: {
          match: ["日本に来【てよかった】。", "会え【てよかった】です。", "間に合っ【てよかった】ね。"],
          miss: ["これでよかった。"]
        }
      },
      "206": {
        level: "N3",
        pattern: "〜てばかりいる",
        meaning: "do nothing but",
        supported: true,
        subsumes: ["129", "28"],
        seq: ["~$PRED", "$TE", "s:ばかり|ばっかり", "b:いる|おる"],
        tests: {
          match: ["弟は遊ん【でばかりいる】。", "毎日寝【てばかりい】ます。", "泣い【てばっかりいる】。"],
          miss: ["肉ばかり食べる。"]
        }
      },
      "207": {
        level: "N3",
        pattern: "〜ないことはない",
        meaning: "it's not that … not (double negative)",
        supported: true,
        subsumes: ["152", "143", "25"],
        seq: ["~p:動詞|助動詞|形容詞", "s:ない&p:助動詞|形容詞", "s:こと|事", "s:は|も", "b:ない"],
        tests: {
          match: ["行け【ないことはない】。", "食べられ【ないことはない】けど。", "でき【ないこともない】。"],
          miss: ["心配することはない。"]
        }
      },
      "208": {
        level: "N3",
        pattern: "〜しかない",
        meaning: "have no choice but to",
        supported: true,
        subsumes: ["115"],
        seq: ["~p:動詞&f:基本形", "s:しか&p:助詞", "b:ない"],
        tests: {
          match: ["もうやる【しかない】。", "歩いて帰る【しかない】。", "謝る【しかなかっ】た。"],
          miss: ["百円しかない。"]
        }
      },
      "209": {
        level: "N3",
        pattern: "〜にしたがって",
        meaning: "in accordance with / as",
        supported: false,
        movedTo: "ni-shitagatte",
        note: 'Handled by particle pattern "ni-shitagatte" in src/particle-patterns.json (tests moved there).'
      },
      "210": {
        level: "N3",
        pattern: "〜がち / 〜気味",
        meaning: "tend to / a touch of",
        supported: true,
        seq: ["s:がち|気味|ぎみ&p:名詞,接尾"],
        tests: {
          match: ["最近忘れ【がち】だ。", "風邪【気味】です。", "冬は病気になり【がち】です。"],
          miss: ["試合に勝ちたい。"]
        }
      },
      "211": {
        level: "N3",
        pattern: "〜だらけ",
        meaning: "full of / covered in (negative)",
        supported: true,
        seq: ["s:だらけ"],
        tests: {
          match: ["間違い【だらけ】の作文。", "部屋がごみ【だらけ】だ。", "子供は泥【だらけ】になった。"],
          miss: ["だらしない格好だ。"]
        }
      },
      "212": {
        level: "N3",
        pattern: "〜向け / 〜向き",
        meaning: "for / suited to",
        supported: true,
        seq: ["~p:名詞", "s:向け|向き|むけ|むき&p:名詞,接尾"],
        tests: {
          match: ["これは子供【向け】の本だ。", "初心者【向き】のコースです。", "海外【向け】の商品。"],
          miss: ["後ろを向きなさい。"]
        }
      },
      "213": {
        level: "N2",
        pattern: "〜にもかかわらず",
        meaning: "despite / in spite of",
        supported: true,
        subsumes: ["4", "8"],
        seq: ["T:にもかかわらず|にも関わらず|にも拘わらず|にもかかわらない"],
        tests: {
          match: ["雨【にもかかわらず】、試合は行われた。", "努力した【にもかかわらず】、失敗した。", "忙しい【にも関わらず】来てくれた。"],
          miss: ["その事件に関わらない方がいい。"]
        }
      },
      "214": {
        level: "N2",
        pattern: "〜ものの",
        meaning: "although / but",
        supported: true,
        alts: [
          ["~$PRED", "s:ものの&p:助詞"],
          ["~$PRED", "s:もの&p:名詞", "s:の&p:助詞", "?!p:名詞"]
        ],
        tests: {
          match: ["買った【ものの】、まだ使っていない。", "行くと言った【ものの】、行きたくない。", "安い【ものの】、品質が悪い。"],
          miss: ["これは私のものの一つだ。"]
        }
      },
      "215": {
        level: "N2",
        pattern: "〜ものだ",
        meaning: "should / used to / it's natural that",
        supported: true,
        seq: ["~$PRED", "s:もの|もん&p:名詞,非自立", "s:だ|です|でし|だっ&b:だ|です", "?!s:か|から"],
        tests: {
          match: ["人の話はよく聞く【ものだ】。", "子供の頃はよく遊んだ【ものだ】。", "時間がたつのは早い【ものです】ね。"],
          miss: ["これは兄の物だ。", "戻れるものなら戻りたい。"]
        }
      },
      "216": {
        level: "N2",
        pattern: "〜ものか / 〜もんか",
        meaning: "no way! (strong denial)",
        supported: true,
        seq: ["~$PRED", "s:もの|もん&p:名詞,非自立", "s:か&p:助詞", "?!p:名詞|動詞"],
        tests: {
          match: ["あんな店、二度と行く【ものか】。", "負ける【もんか】！", "そんなこと、知る【ものか】。"],
          miss: ["何か食べるものがある？"]
        }
      },
      "217": {
        level: "N2",
        pattern: "〜ものなら",
        meaning: "if (it were possible) / if you dare",
        supported: true,
        seq: ["~$PRED", "s:もの|もん&p:名詞,非自立", "s:なら"],
        tests: {
          match: ["できる【ものなら】やってみたい。", "帰れる【ものなら】今すぐ帰りたい。", "あの頃に戻れる【ものなら】戻りたい。"],
          miss: ["欲しいものなどない。"]
        },
        subsumes: ["95"]
      },
      "218": {
        level: "N2",
        pattern: "〜もの / 〜もん (reason)",
        meaning: "because (casual excuse)",
        supported: true,
        seq: ["~$PRED", "s:もの|もん&p:名詞|助詞", "?=s:。|！|!|…|ね|。"],
        tests: {
          match: ["だって、知らなかったんだ【もん】。", "行きたくない【もの】。", "仕方ないじゃない、子供なんだ【もん】。"],
          miss: ["好きなものを食べる。"]
        }
      },
      "219": {
        level: "N2",
        pattern: "〜ことか",
        meaning: "how (very)…! (exclamation)",
        supported: true,
        subsumes: ["143", "13"],
        seq: ["~$PRED", "s:こと&p:名詞,非自立", "s:か&p:助詞", "?=s:。|！|!|、"],
        tests: {
          match: ["どんなに心配した【ことか】。", "何度電話した【ことか】！", "彼に会えてどれほど嬉しかった【ことか】。"],
          miss: ["何をしたことがあるか。"]
        }
      },
      "220": {
        level: "N2",
        pattern: "〜ことだ (advice)",
        meaning: "you should",
        supported: true,
        subsumes: ["143"],
        seq: ["~p:動詞|助動詞&f:基本形", "s:こと&p:名詞,非自立", "s:だ|です", "?!s:から|けど|が|し"],
        tests: {
          match: ["上手になりたければ、毎日練習する【ことだ】。", "風邪のときは、よく寝る【ことです】。", "無理をしない【ことだ】。"],
          miss: ["大切なことだから覚えて。", "趣味は本を読むことです。"]
        },
        unlessSentence: "は[^、。！？!?]*ことだ|は[^、。！？!?]*ことです"
      },
      "221": {
        level: "N2",
        pattern: "〜ことに",
        meaning: "(emotion) …ly, to my …",
        supported: true,
        subsumes: ["143", "4"],
        seq: ["~b:残念|驚く|嬉しい|うれしい|悲しい|困る|面白い|おもしろい|幸い|不思議|意外|ありがたい|有難い|情けない|恥ずかしい|ラッキー", "~s:な|た?", "s:こと&p:名詞,非自立", "s:に&p:助詞"],
        tests: {
          match: ["残念な【ことに】、試合に負けた。", "驚いた【ことに】、彼は社長だった。", "嬉しい【ことに】、合格した。"],
          miss: ["毎朝走ることにした。"]
        }
      },
      "222": {
        level: "N2",
        pattern: "〜ことから",
        meaning: "from the fact that / because",
        supported: true,
        subsumes: ["143", "11"],
        seq: ["~$PRED", "s:こと&p:名詞,非自立", "s:から&p:助詞"],
        tests: {
          match: ["富士山が見える【ことから】、この名前がついた。", "顔が似ている【ことから】、兄弟だと分かった。", "形が星に似ている【ことから】、星形と呼ばれる。"],
          miss: ["このことから話そう。"]
        }
      },
      "223": {
        level: "N2",
        pattern: "〜ことなく",
        meaning: "without (ever) doing",
        supported: true,
        subsumes: ["143"],
        seq: ["~p:動詞&f:基本形", "s:こと&p:名詞,非自立", "s:なく|も&b:ない|も", "?<!s:も", "b:ない?"],
        tests: {
          match: ["彼は休む【ことなく】働いた。", "諦める【ことなく】最後まで頑張った。", "誰にも知られる【ことなく】家を出た。"],
          miss: ["心配することはない。"]
        }
      },
      "224": {
        level: "N2",
        pattern: "〜ないことには",
        meaning: "unless / if … not",
        supported: true,
        subsumes: ["143", "25", "4", "1"],
        seq: ["~p:動詞|助動詞|形容詞", "s:ない&p:助動詞|形容詞", "s:こと", "s:に", "s:は"],
        tests: {
          match: ["食べてみ【ないことには】、味は分からない。", "行ってみ【ないことには】分からない。", "やってみ【ないことには】、何も始まらない。"],
          miss: ["何も食べないことにした。"]
        }
      },
      "225": {
        level: "N2",
        pattern: "〜ばかりか",
        meaning: "not only … but also",
        supported: true,
        subsumes: ["129", "13"],
        seq: ["s:ばかり&p:助詞", "s:か&p:助詞"],
        tests: {
          match: ["彼は英語【ばかりか】、中国語も話せる。", "雨が降った【ばかりか】、風も強くなった。", "財布をなくした【ばかりか】、携帯まで盗まれた。"],
          miss: ["彼はゲームばかりしている。"]
        }
      },
      "226": {
        level: "N2",
        pattern: "〜ばかりに",
        meaning: "just because (bad result)",
        supported: true,
        subsumes: ["129", "4"],
        seq: ["~$PRED", "s:ばかり&p:助詞", "s:に&p:助詞"],
        tests: {
          match: ["お金がない【ばかりに】、大学に行けなかった。", "一言言った【ばかりに】、けんかになった。", "うそをついた【ばかりに】、信用を失った。"],
          miss: ["来たばかりで分からない。"]
        }
      },
      "227": {
        level: "N2",
        pattern: "〜ばかりでなく",
        meaning: "not only … but also",
        supported: true,
        subsumes: ["129", "58"],
        seq: ["s:ばかり&p:助詞", "s:で|じゃ", "s:なく|は", "s:なく?"],
        tests: {
          match: ["子供【ばかりでなく】大人も楽しめる。", "勉強【ばかりでなく】スポーツも得意だ。", "肉【ばかりでなく】野菜も食べなさい。"],
          miss: ["肉ばかり食べないで。"]
        }
      },
      "228": {
        level: "N2",
        pattern: "〜一方だ",
        meaning: "keeps on (increasing / decreasing)",
        supported: true,
        seq: ["~p:動詞&f:基本形", "s:一方&p:名詞", "b:だ|です"],
        tests: {
          match: ["物価は上がる【一方だ】。", "人口は減る【一方です】。", "状況は悪くなる【一方だ】。"],
          miss: ["一方、弟は静かだった。"]
        }
      },
      "229": {
        level: "N2",
        pattern: "〜一方で",
        meaning: "while / on the other hand",
        supported: true,
        seq: ["~$PRED", "s:一方&p:名詞", "s:で|では"],
        tests: {
          match: ["彼は厳しい【一方で】、優しいところもある。", "都会は便利な【一方で】、物価が高い。", "賛成する人がいる【一方で】、反対する人もいる。"],
          miss: ["物価は上がる一方だ。"]
        }
      },
      "230": {
        level: "N2",
        pattern: "〜上に",
        meaning: "on top of / besides",
        supported: true,
        seq: ["~$PRED", "s:上|うえ&p:名詞", "s:に&p:助詞"],
        tests: {
          match: ["この店は安い【上に】、おいしい。", "道に迷った【うえに】、雨まで降ってきた。", "彼は親切な【上に】、頭もいい。"],
          miss: ["机の上に本がある。"]
        }
      },
      "231": {
        level: "N2",
        pattern: "〜上で",
        meaning: "after / upon / in (doing)",
        supported: true,
        alts: [
          ["~p:動詞|助動詞", "s:上|うえ&p:名詞", "s:で|では|でも&p:助詞"],
          ["~p:名詞,サ変接続", "~s:の", "s:上|うえ&p:名詞", "s:で|では&p:助詞"]
        ],
        tests: {
          match: ["よく考えた【上で】決めます。", "相談の【上で】返事します。", "日本で生活する【上で】、敬語は大切だ。"],
          miss: ["テーブルの上で寝ている。"]
        }
      },
      "232": {
        level: "N2",
        pattern: "〜上は",
        meaning: "now that / since",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:上|うえ&p:名詞", "s:は&p:助詞"],
        tests: {
          match: ["約束した【上は】、守らなければならない。", "引き受けた【うえは】、最後までやる。", "こうなった【上は】、やるしかない。"],
          miss: ["机の上は汚い。"]
        }
      },
      "233": {
        level: "N2",
        pattern: "〜以上(は)",
        meaning: "since / now that",
        supported: true,
        seq: ["~p:動詞|助動詞|形容詞", "s:以上&p:名詞", "s:は?"],
        tests: {
          match: ["約束した【以上は】守る。", "学生である【以上】、勉強するべきだ。", "やると決めた【以上】、最後までやる。"],
          miss: ["百人以上が集まった。"]
        }
      },
      "234": {
        level: "N2",
        pattern: "〜からには",
        meaning: "since / now that (determination)",
        supported: true,
        subsumes: ["35", "4", "1"],
        seq: ["~$PRED", "T:からには|からは"],
        tests: {
          match: ["日本に来た【からには】、日本語を上手になりたい。", "やる【からには】、一番を目指す。", "約束した【からには】守るべきだ。"],
          miss: ["駅からは遠い。"]
        }
      },
      "235": {
        level: "N2",
        pattern: "〜かぎり (限り)",
        meaning: "as long as / as far as",
        supported: true,
        seq: ["~$PRED", "s:限り|かぎり&p:名詞|動詞", "s:は|では|で?"],
        tests: {
          match: ["私が知っている【限り】、彼は正直だ。", "雨が降らない【かぎり】、試合は行われる。", "生きている【限りは】、夢を追う。"],
          miss: ["期限は今日限りです。"]
        }
      },
      "236": {
        level: "N2",
        pattern: "〜に限って",
        meaning: "only when / of all (times / people)",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に限って|に限り|にかぎって"],
        tests: {
          match: ["急いでいる時【に限って】、電車が遅れる。", "うちの子【に限って】、そんなことはしない。", "今日【に限り】、半額です。"],
          miss: ["人数を限っている。"]
        }
      },
      "237": {
        level: "N2",
        pattern: "〜に限らず",
        meaning: "not only / not limited to",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に限らず|にかぎらず"],
        tests: {
          match: ["子供【に限らず】、大人も楽しめる。", "日本【に限らず】、世界中で人気だ。", "週末【に限らず】、毎日混んでいる。"],
          miss: ["急いでいる時に限って電車が遅れる。"]
        }
      },
      "238": {
        level: "N2",
        pattern: "〜とは限らない",
        meaning: "not necessarily",
        supported: true,
        subsumes: ["1"],
        seq: ["T:とは限らない|とはかぎらない|とは限りません|とも限らない"],
        tests: {
          match: ["高い物がいい【とは限らない】。", "日本人が敬語を上手に使える【とは限らない】。", "お金持ちが幸せだ【とは限りません】。"],
          miss: ["今日に限り半額です。"]
        }
      },
      "239": {
        level: "N2",
        pattern: "〜おそれがある",
        meaning: "there is a risk that",
        supported: true,
        subsumes: ["53"],
        seq: ["~$PRED || p:名詞", "~s:の?", "T:おそれ|恐れ|虞", "s:が|も", "b:ある"],
        tests: {
          match: ["台風が来る【おそれがある】。", "大雨の【恐れがあり】ます。", "病気が広がる【おそれがある】。"],
          miss: ["犬を恐れている。"]
        }
      },
      "240": {
        level: "N2",
        pattern: "〜かねない",
        meaning: "might well (bad outcome)",
        supported: true,
        seq: ["~p:動詞&f:連用", "b:かねる|兼ねる", "$NEG"],
        tests: {
          match: ["このままでは事故になり【かねない】。", "彼ならやり【かねない】。", "無理をすると病気になり【かねません】。"],
          miss: ["その質問にはお答えしかねます。"]
        }
      },
      "241": {
        level: "N2",
        pattern: "〜かねる",
        meaning: "cannot (politely refuse)",
        supported: true,
        seq: ["~p:動詞&f:連用", "b:かねる|兼ねる", "?!b:ない&p:助動詞", "?!s:ませ"],
        tests: {
          match: ["その質問にはお答えし【かねる】。", "私には決め【かね】ます。", "その意見には賛成し【かねる】。"],
          miss: ["事故になりかねない。"]
        }
      },
      "242": {
        level: "N2",
        pattern: "〜がたい",
        meaning: "hard to (emotionally)",
        supported: true,
        alts: [
          ["~p:動詞&f:連用", "b:がたい|難い&p:形容詞"],
          ["X:^.+(がたい|難い)$&p:形容詞&!X:^(ありがたい|有難い|有り難い)$"]
        ],
        tests: {
          match: ["その話は信じ【がたい】。", "彼の行動は理解し【がたい】。", "忘れ【がたい】思い出だ。"],
          miss: ["本当にありがたい。"]
        }
      },
      "243": {
        level: "N2",
        pattern: "〜ざるを得ない",
        meaning: "have no choice but to",
        supported: true,
        seq: ["T:ざるを得ない|ざるをえない|ざるを得なかった|ざるを得ません|ざるをえなかった"],
        tests: {
          match: ["中止にせ【ざるを得ない】。", "行か【ざるをえない】。", "認め【ざるを得なかった】。"],
          miss: ["行かずにはいられない。"]
        }
      },
      "244": {
        level: "N2",
        pattern: "〜ずにはいられない",
        meaning: "can't help doing",
        supported: true,
        subsumes: ["125", "1"],
        seq: ["T:ずにはいられない|ずにはいられなかった|ずにはいられません"],
        tests: {
          match: ["笑わ【ずにはいられない】。", "その話を聞いて、泣か【ずにはいられなかった】。", "言わ【ずにはいられない】。"],
          miss: ["何も言わずに帰った。"]
        }
      },
      "245": {
        level: "N2",
        pattern: "〜ないではいられない",
        meaning: "can't help doing",
        supported: true,
        subsumes: ["57", "1"],
        seq: ["T:ないではいられない|ないではいられなかった|ないではいられません"],
        tests: {
          match: ["笑わ【ないではいられない】。", "心配し【ないではいられなかった】。", "言わ【ないではいられない】。"],
          miss: ["笑わないで聞いて。"]
        }
      },
      "246": {
        level: "N2",
        pattern: "〜てならない",
        meaning: "extremely / can't help feeling",
        supported: true,
        subsumes: ["28"],
        tests: {
          match: ["将来が心配【でならない】。", "彼のことが気になっ【てならない】。", "残念に思え【てなりません】。"],
          miss: ["ここで泳いではならない。"]
        },
        alts: [
          ["~$PRED", "$TE", "b:なる&s:なら|なり", "$NEG"],
          ["~p:名詞,形容動詞語幹|名詞,サ変接続", "s:で", "b:なる&s:なら|なり", "$NEG"]
        ]
      },
      "247": {
        level: "N2",
        pattern: "〜ようがない",
        meaning: "there's no way to",
        supported: true,
        tests: {
          match: ["連絡先が分からないので、連絡【しようがない】。", "こんなに壊れていては直し【ようがない】。", "説明し【ようもない】。"],
          miss: ["雨が降るようだ。"]
        },
        alts: [
          ["~p:動詞&f:連用 || p:名詞,サ変接続", "s:よう|様&p:名詞", "s:が|も", "b:ない"],
          ["~p:名詞,サ変接続", "s:しよ&b:する", "s:う", "s:が|も", "b:ない"]
        ]
      },
      "248": {
        level: "N2",
        pattern: "〜っこない",
        meaning: "no way (casual)",
        supported: true,
        tests: {
          match: ["そんなこと、できっこない。", "彼が来る？ 来っこないよ。", "一日で全部なんて読めっこない。"],
          miss: ["そっちへ行こう。"]
        },
        alts: [
          ["~p:動詞&f:連用", "T:っこない|っこありません"],
          ["x:っ$&p:動詞", "s:こ&b:くる", "s:ない|なかっ"]
        ]
      },
      "249": {
        level: "N2",
        pattern: "〜にすぎない",
        meaning: "merely / no more than",
        supported: true,
        subsumes: ["4", "112"],
        seq: ["T:にすぎない|に過ぎない|にすぎません|に過ぎません|にすぎなかった|に過ぎなかった"],
        tests: {
          match: ["それは噂【にすぎない】。", "私は普通の学生【に過ぎない】。", "彼の話は言い訳【にすぎなかった】。"],
          miss: ["五時を過ぎた。"]
        }
      },
      "250": {
        level: "N2",
        pattern: "〜にほかならない",
        meaning: "nothing but / none other than",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にほかならない|に他ならない|にほかなりません|に他なりません"],
        tests: {
          match: ["成功は努力の結果【にほかならない】。", "これは愛情【に他ならない】。", "失敗の原因は準備不足【にほかなりません】。"],
          miss: ["ほかに質問はありますか。"]
        }
      },
      "251": {
        level: "N2",
        pattern: "〜に相違ない",
        meaning: "without doubt (formal)",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に相違ない|に相違ありません|に相違なかった"],
        tests: {
          match: ["犯人は彼【に相違ない】。", "それは事実【に相違ありません】。", "何かあった【に相違ない】。"],
          miss: ["意見の相違がある。"]
        }
      },
      "252": {
        level: "N2",
        pattern: "〜に越したことはない",
        meaning: "it's best to",
        supported: true,
        subsumes: ["4", "152", "143"],
        seq: ["T:に越したことはない|にこしたことはない|に越したことはありません"],
        tests: {
          match: ["安い【に越したことはない】。", "準備は早い【に越したことはない】。", "健康である【に越したことはありません】。"],
          miss: ["山を越した。"]
        }
      },
      "253": {
        level: "N2",
        pattern: "〜に沿って",
        meaning: "along / in line with",
        supported: false,
        movedTo: "ni-sotte",
        note: 'Handled by particle pattern "ni-sotte" in src/particle-patterns.json (tests moved there).'
      },
      "254": {
        level: "N2",
        pattern: "〜に基づいて",
        meaning: "based on",
        supported: false,
        movedTo: "ni-motozuite",
        note: 'Handled by particle pattern "ni-motozuite" in src/particle-patterns.json (tests moved there).'
      },
      "255": {
        level: "N2",
        pattern: "〜をもとに(して)",
        meaning: "based on / using as a basis",
        supported: false,
        movedTo: "wo-moto-ni",
        note: 'Handled by particle pattern "wo-moto-ni" in src/particle-patterns.json (tests moved there).'
      },
      "256": {
        level: "N2",
        pattern: "〜を中心に",
        meaning: "centred on / focusing on",
        supported: true,
        subsumes: ["3", "4"],
        seq: ["T:を中心に|を中心として|を中心にして|を中心とする|を中心とした"],
        tests: {
          match: ["東京【を中心に】雨が降った。", "若者【を中心として】人気がある。", "駅【を中心にして】町が広がる。"],
          miss: ["町の中心に駅がある。"]
        }
      },
      "257": {
        level: "N2",
        pattern: "〜を通じて / 〜を通して",
        meaning: "through / throughout",
        supported: false,
        movedTo: "wo-tsuujite",
        note: 'Handled by particle pattern "wo-tsuujite" in src/particle-patterns.json (tests moved there).'
      },
      "258": {
        level: "N2",
        pattern: "〜をめぐって",
        meaning: "concerning / over (dispute)",
        supported: false,
        movedTo: "wo-megutte",
        note: 'Handled by particle pattern "wo-megutte" in src/particle-patterns.json (tests moved there).'
      },
      "259": {
        level: "N2",
        pattern: "〜をきっかけに",
        meaning: "taking (something) as the trigger",
        supported: true,
        subsumes: ["3", "4"],
        seq: ["T:をきっかけに|をきっかけとして|をきっかけにして|がきっかけで"],
        tests: {
          match: ["留学【をきっかけに】日本が好きになった。", "病気【をきっかけとして】タバコをやめた。", "この本【がきっかけで】作家になった。"],
          miss: ["きっかけがない。"]
        }
      },
      "260": {
        level: "N2",
        pattern: "〜を契機に",
        meaning: "with (something) as an opportunity",
        supported: true,
        subsumes: ["3", "4"],
        seq: ["T:を契機に|を契機として|を契機にして"],
        tests: {
          match: ["結婚【を契機に】引っ越した。", "事故【を契機として】規則が変わった。", "転職【を契機に】、生活が変わった。"],
          miss: ["いい契機になった。"]
        }
      },
      "261": {
        level: "N2",
        pattern: "〜をはじめ(として)",
        meaning: "starting with / including",
        supported: true,
        subsumes: ["3"],
        seq: ["T:をはじめ|を始め|をはじめとして|を始めとして|をはじめとする|を始めとする", "?!s:た|て|まし|ます|たい|よう|ない|られ|させ|ましょ"],
        tests: {
          match: ["東京【をはじめ】、大阪や京都にも店がある。", "社長【をはじめとして】、社員全員が参加した。", "日本【を始めとする】アジアの国々。"],
          miss: ["ピアノをはじめた。"]
        }
      },
      "262": {
        level: "N2",
        pattern: "〜を問わず",
        meaning: "regardless of",
        supported: true,
        subsumes: ["3"],
        seq: ["T:を問わず|をとわず|は問わない|は問いません"],
        tests: {
          match: ["年齢【を問わず】参加できる。", "経験【は問いません】。", "男女【を問わず】人気がある。"],
          miss: ["責任を問われた。"]
        }
      },
      "263": {
        level: "N2",
        pattern: "〜をこめて",
        meaning: "with (feeling)",
        supported: true,
        subsumes: ["3"],
        seq: ["T:をこめて|を込めて|を込め|をこめ"],
        tests: {
          match: ["心【を込めて】料理を作る。", "愛【をこめて】手紙を書いた。", "感謝【を込めて】、花を贈ります。"],
          miss: ["銃に弾を込める。"]
        }
      },
      "264": {
        level: "N2",
        pattern: "〜にこたえて",
        meaning: "in response to",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にこたえて|に応えて|に応える|に応え|にこたえる"],
        tests: {
          match: ["ファンの声【に応えて】、もう一曲歌った。", "期待【にこたえて】優勝した。", "要望【に応え】、営業時間を延長する。"],
          miss: ["質問に答えて。"]
        }
      },
      "265": {
        level: "N2",
        pattern: "〜に応じて",
        meaning: "according to / in response to",
        supported: false,
        movedTo: "ni-oujite",
        note: 'Handled by particle pattern "ni-oujite" in src/particle-patterns.json (tests moved there).'
      },
      "266": {
        level: "N2",
        pattern: "〜に反して",
        meaning: "contrary to",
        supported: false,
        movedTo: "ni-hanshite",
        note: 'Handled by particle pattern "ni-hanshite" in src/particle-patterns.json (tests moved there).'
      },
      "267": {
        level: "N2",
        pattern: "〜にわたって",
        meaning: "over / throughout (a span)",
        supported: false,
        movedTo: "ni-watatte",
        note: 'Handled by particle pattern "ni-watatte" in src/particle-patterns.json (tests moved there).'
      },
      "268": {
        level: "N2",
        pattern: "〜にかけて",
        meaning: "through / over (from … to)",
        supported: false,
        movedTo: "ni-kakete",
        note: 'Handled by particle pattern "ni-kakete" in src/particle-patterns.json (tests moved there).'
      },
      "269": {
        level: "N2",
        pattern: "〜に際して",
        meaning: "on the occasion of",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に際して|に際し|にさいして|に際しての"],
        tests: {
          match: ["出発【に際して】注意事項を説明する。", "入学【に際し】、書類を提出する。", "契約【に際しての】注意点。"],
          miss: ["際どい勝負だった。"]
        }
      },
      "270": {
        level: "N2",
        pattern: "〜にあたって",
        meaning: "when / on the occasion of",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にあたって|に当たって|にあたり|に当たり|にあたっては"],
        tests: {
          match: ["新年を迎える【にあたって】、目標を立てる。", "開会【に当たり】、ご挨拶申し上げます。", "留学する【にあたって】、準備をした。"],
          miss: ["ボールが頭に当たった。"]
        }
      },
      "271": {
        level: "N2",
        pattern: "〜において",
        meaning: "in / at (formal)",
        supported: false,
        movedTo: "ni-oite",
        note: 'Handled by particle pattern "ni-oite" in src/particle-patterns.json (tests moved there).'
      },
      "272": {
        level: "N2",
        pattern: "〜に伴って",
        meaning: "along with / as",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に伴って|にともなって|に伴い|に伴う|にともない"],
        tests: {
          match: ["人口の増加【に伴って】、問題も増えた。", "経済の発展【に伴い】、生活が変わった。", "台風【に伴う】大雨。"],
          miss: ["友達を伴って来た。"]
        }
      },
      "273": {
        level: "N2",
        pattern: "〜に加えて",
        meaning: "in addition to",
        supported: false,
        movedTo: "ni-kuwaete",
        note: 'Handled by particle pattern "ni-kuwaete" in src/particle-patterns.json (tests moved there).'
      },
      "274": {
        level: "N2",
        pattern: "〜につけ(て)",
        meaning: "whenever / every time",
        supported: true,
        subsumes: ["4"],
        seq: ["~$PRED || p:名詞", "?<!s:身|気|味方|手", "T:につけ|につけて|につけても"],
        tests: {
          match: ["この写真を見る【につけ】、昔を思い出す。", "何事【につけ】、彼は文句を言う。", "その歌を聞く【につけて】、故郷が恋しくなる。"],
          miss: ["技術を身につける。"]
        }
      },
      "275": {
        level: "N2",
        pattern: "〜にしては",
        meaning: "for (unexpectedly)",
        supported: false,
        movedTo: "ni-shite-wa",
        note: 'Handled by particle pattern "ni-shite-wa" in src/particle-patterns.json (tests moved there).'
      },
      "276": {
        level: "N2",
        pattern: "〜にしても / 〜にしろ / 〜にせよ",
        meaning: "even if / whether … or",
        supported: true,
        subsumes: ["4", "124"],
        seq: ["~$PRED || p:名詞", "?<!s:それ|これ|あれ", "T:にしても|にしろ|にせよ"],
        tests: {
          match: ["行く【にしても】、連絡はするべきだ。", "賛成【にせよ】反対にせよ、意見を言ってください。", "冗談【にしろ】、言いすぎだ。"],
          miss: ["それにしても暑いね。"]
        }
      },
      "277": {
        level: "N2",
        pattern: "〜としても",
        meaning: "even if / even supposing",
        supported: true,
        subsumes: ["to-shite"],
        seq: ["~p:動詞|形容詞|助動詞", "T:としても|としたって"],
        tests: {
          match: ["雨が降った【としても】、行きます。", "失敗した【としても】、後悔しない。", "高い【としても】買いたい。"],
          miss: ["彼は先生としても優秀だ。"]
        }
      },
      "278": {
        level: "N2",
        pattern: "〜としたら / 〜とすれば",
        meaning: "if / supposing",
        supported: true,
        seq: ["~$PRED || p:名詞", "?<!s:う|よう", "T:としたら|とすれば|とすると"],
        tests: {
          match: ["宝くじが当たった【としたら】、何をしますか。", "彼が犯人だ【とすれば】、話が合う。", "行く【とすれば】、来週だ。"],
          miss: ["出かけようとしたら雨が降った。"]
        }
      },
      "279": {
        level: "N2",
        pattern: "〜とともに",
        meaning: "together with / as",
        supported: false,
        movedTo: "to-tomo-ni",
        note: 'Handled by particle pattern "to-tomo-ni" in src/particle-patterns.json (tests moved there).'
      },
      "280": {
        level: "N2",
        pattern: "〜どころか",
        meaning: "far from / let alone",
        supported: true,
        seq: ["T:どころか"],
        tests: {
          match: ["雨は止む【どころか】、強くなった。", "貯金【どころか】、借金がある。", "漢字【どころか】、ひらがなも読めない。"],
          miss: ["ところで、明日は暇？"]
        }
      },
      "281": {
        level: "N2",
        pattern: "〜どころではない",
        meaning: "it's no time for / out of the question",
        supported: true,
        subsumes: ["61"],
        seq: ["T:どころではない|どころじゃない|どころではありません|どころではなかった|どころじゃなかった"],
        tests: {
          match: ["忙しくて、旅行【どころではない】。", "試験前で、遊ぶ【どころじゃない】。", "熱があって、勉強【どころではなかった】。"],
          miss: ["雨は止むどころか強くなった。"]
        }
      },
      "282": {
        level: "N2",
        pattern: "〜はともかく",
        meaning: "setting aside / regardless of",
        supported: true,
        subsumes: ["1"],
        seq: ["T:はともかく|はともかくとして"],
        tests: {
          match: ["値段【はともかく】、味はいい。", "結果【はともかくとして】、よく頑張った。", "見た目【はともかく】、おいしい。"],
          miss: ["ともかく、急ごう。"]
        }
      },
      "283": {
        level: "N2",
        pattern: "〜はもちろん / 〜はもとより",
        meaning: "not to mention",
        supported: true,
        subsumes: ["1"],
        seq: ["T:はもちろん|はもとより|はもちろんのこと"],
        tests: {
          match: ["英語【はもちろん】、フランス語も話せる。", "子供【はもとより】、大人も楽しめる。", "平日【はもちろんのこと】、週末も働く。"],
          miss: ["もちろん行くよ。"]
        }
      },
      "284": {
        level: "N2",
        pattern: "〜は別として",
        meaning: "apart from / except for",
        supported: true,
        subsumes: ["1", "to-shite"],
        seq: ["T:は別として|は別にして|は別に"],
        tests: {
          match: ["値段【は別として】、デザインがいい。", "結果【は別にして】、参加することに意味がある。", "冗談【は別として】、本当に困っている。"],
          miss: ["別々に払う。"]
        }
      },
      "285": {
        level: "N2",
        pattern: "〜もかまわず",
        meaning: "without caring about",
        supported: true,
        subsumes: ["8", "125"],
        seq: ["T:もかまわず|も構わず"],
        tests: {
          match: ["人目【もかまわず】泣いた。", "雨に濡れるの【も構わず】走った。", "周りの迷惑【もかまわず】、大声で話す。"],
          miss: ["行ってもかまわない。"]
        }
      },
      "286": {
        level: "N2",
        pattern: "〜てからでないと",
        meaning: "not until / unless … first",
        supported: true,
        subsumes: ["34", "61", "94"],
        seq: ["~$PRED", "$TE", "T:からでないと|からでなければ|からじゃないと"],
        tests: {
          match: ["お金を払っ【てからでないと】、入れない。", "よく考え【てからでなければ】、答えられない。", "宿題をし【てからじゃないと】遊べない。"],
          miss: ["ご飯を食べてから出かける。"]
        }
      },
      "287": {
        level: "N2",
        pattern: "〜次第 (as soon as)",
        meaning: "as soon as",
        supported: true,
        seq: ["~p:動詞&f:連用 || p:名詞,サ変接続", "s:次第|しだい&p:名詞", "?!s:で|だ|です|では"],
        tests: {
          match: ["準備ができ【次第】出発します。", "分かり【次第】、連絡します。", "到着【次第】、お電話ください。"],
          miss: ["天気次第で決める。"]
        }
      },
      "288": {
        level: "N2",
        pattern: "〜次第で / 〜次第だ",
        meaning: "depending on",
        supported: true,
        seq: ["~p:名詞", "s:次第|しだい&p:名詞", "s:で|だ|です|では"],
        tests: {
          match: ["天気【次第で】決める。", "成功するかどうかは努力【次第だ】。", "結果は君【次第です】。"],
          miss: ["分かり次第連絡します。"]
        }
      },
      "289": {
        level: "N2",
        pattern: "〜たところ",
        meaning: "when I did (and found)",
        supported: true,
        seq: ["~p:動詞", "s:た|だ&t:特殊・タ", "s:ところ|所&p:名詞", "?!s:だ|です|でし|に|へ|で|を|は|の"],
        tests: {
          match: ["先生に聞い【たところ】、すぐ教えてくれた。", "電話し【たところ】、留守だった。", "調べ【たところ】、間違いが見つかった。"],
          miss: ["ちょうど着いたところだ。"]
        }
      },
      "290": {
        level: "N2",
        pattern: "〜たきり / 〜っきり",
        meaning: "since (and never again) / only",
        supported: true,
        seq: ["~p:動詞", "s:た|だ&t:特殊・タ", "s:きり|っきり"],
        tests: {
          match: ["彼は出かけ【たきり】帰ってこない。", "一度会っ【たきり】だ。", "父は朝出かけ【たきり】、まだ帰らない。"],
          miss: ["はっきり言って。"]
        }
      },
      "291": {
        level: "N2",
        pattern: "〜っぱなし",
        meaning: "leaving (something) on / continuously",
        supported: true,
        alts: [
          ["T:っぱなし|っ放し"],
          ["x:.+(っぱなし|っ放し)$"]
        ],
        tests: {
          match: ["電気をつけ【っぱなし】にしないで。", "窓を【開けっぱなし】だった。", "一日中立ち【っぱなし】で疲れた。"],
          miss: ["話をしている。"]
        }
      },
      "292": {
        level: "N2",
        pattern: "〜つつ / 〜つつも",
        meaning: "while / although",
        supported: true,
        seq: ["~p:動詞&f:連用", "s:つつ&p:助詞", "s:も?", "?!b:ある"],
        tests: {
          match: ["悪いと知り【つつも】、うそをついた。", "音楽を聞き【つつ】、勉強する。", "やめようと思い【つつ】、また食べてしまった。"],
          miss: ["景気は回復しつつある。"]
        }
      },
      "293": {
        level: "N2",
        pattern: "〜つつある",
        meaning: "is in the process of",
        supported: true,
        seq: ["~p:動詞&f:連用", "s:つつ&p:助詞", "b:ある"],
        tests: {
          match: ["景気は回復し【つつある】。", "地球の気温は上がり【つつある】。", "状況は変わり【つつあり】ます。"],
          miss: ["音楽を聞きつつ勉強する。"]
        }
      },
      "294": {
        level: "N2",
        pattern: "〜て以来",
        meaning: "ever since",
        supported: true,
        seq: ["~$PRED", "$TE", "s:以来&p:名詞"],
        tests: {
          match: ["日本に来【て以来】、ずっと東京に住んでいる。", "卒業し【て以来】、彼に会っていない。", "結婚し【て以来】、料理を始めた。"],
          miss: ["卒業以来、会っていない。"]
        }
      },
      "295": {
        level: "N2",
        pattern: "〜てはじめて",
        meaning: "only after / not until",
        supported: true,
        tests: {
          match: ["病気になっ【てはじめて】、健康の大切さが分かった。", "親になっ【て初めて】、親の気持ちが分かる。", "失っ【てはじめて】気づく。"],
          miss: ["初めて日本に来た。"]
        },
        alts: [
          ["~$PRED", "$TE", "s:はじめて|初めて|始めて"],
          ["~$PRED", "$TE", "s:はじめ|初め|始め", "s:て"]
        ]
      },
      "296": {
        level: "N2",
        pattern: "〜てまで / 〜までして",
        meaning: "even going so far as to",
        supported: true,
        subsumes: ["12", "28"],
        alts: [
          ["~$PRED", "$TE", "s:まで&p:助詞"],
          ["~p:名詞", "s:まで&p:助詞", "b:する&s:し", "s:て"]
        ],
        tests: {
          match: ["借金をし【てまで】車を買いたくない。", "徹夜【までして】レポートを書いた。", "うそをつい【てまで】行きたかった。"],
          miss: ["駅まで歩いた。"]
        }
      },
      "297": {
        level: "N2",
        pattern: "〜までもない",
        meaning: "there's no need to",
        supported: true,
        subsumes: ["12", "8"],
        tests: {
          match: ["【言うまでもない】。", "わざわざ行く【までもない】。", "説明する【までもなく】、分かるだろう。"],
          miss: ["駅までも遠い。"]
        },
        alts: [
          ["~p:動詞&f:基本形", "T:までもない|までもありません|までもなく"],
          ["X:^.+までもない$"]
        ]
      },
      "298": {
        level: "N2",
        pattern: "〜得る / 〜得ない",
        meaning: "can / cannot possibly",
        supported: true,
        alts: [
          ["~p:動詞&f:連用", "b:得る|える|うる&p:動詞,非自立|動詞,接尾|動詞,自立", "?!s:た"],
          ["X:^.+(得る|得ない)$&p:動詞|形容詞"],
          ["~p:動詞&f:連用", "s:得|え", "s:ない"]
        ],
        tests: {
          match: ["それはあり【得る】話だ。", "そんなことはあり【得ない】。", "考え【得る】方法はすべて試した。"],
          miss: ["賞を得た。"]
        }
      },
      "299": {
        level: "N2",
        pattern: "〜げ",
        meaning: "-looking / seeming",
        supported: true,
        seq: ["~p:形容詞|名詞,形容動詞語幹|助動詞|動詞", "s:げ&p:名詞,接尾"],
        tests: {
          match: ["彼は悲し【げ】な顔をした。", "子供たちは楽し【げ】に遊んでいる。", "自信あり【げ】に話す。"],
          miss: ["げんきです。"]
        }
      },
      "300": {
        level: "N2",
        pattern: "〜かのようだ",
        meaning: "as if",
        supported: true,
        subsumes: ["105", "13"],
        seq: ["T:かのようだ|かのように|かのような|かのようです"],
        tests: {
          match: ["まるで夢を見ている【かのようだ】。", "何もなかった【かのように】笑った。", "春が来た【かのような】暖かさ。"],
          miss: ["夢のようだ。"]
        }
      },
      "301": {
        level: "N2",
        pattern: "〜反面 / 〜半面",
        meaning: "on the other hand",
        supported: true,
        seq: ["~$PRED", "s:反面|半面"],
        tests: {
          match: ["この仕事は楽しい【反面】、大変だ。", "便利な【反面】、危険もある。", "自由がある【半面】、責任も重い。"],
          miss: ["反面教師にする。"]
        }
      },
      "302": {
        level: "N2",
        pattern: "〜くらいなら",
        meaning: "rather than",
        supported: true,
        subsumes: ["66", "95"],
        seq: ["~$PRED", "T:くらいなら|ぐらいなら"],
        tests: {
          match: ["あんな人と結婚する【くらいなら】、一人でいたい。", "謝る【ぐらいなら】、最初からするな。", "途中でやめる【くらいなら】、始めないほうがいい。"],
          miss: ["百円くらいなら払う。"]
        }
      },
      "303": {
        level: "N2",
        pattern: "〜まい",
        meaning: "will not / probably not",
        supported: true,
        seq: ["b:まい&p:助動詞"],
        tests: {
          match: ["もう二度と行く【まい】。", "彼は来る【まい】。", "こんなことは言う【まい】と思った。"],
          miss: ["毎日走る。"]
        }
      },
      "304": {
        level: "N2",
        pattern: "〜抜きで / 〜抜きにして",
        meaning: "without / leaving out",
        supported: true,
        seq: ["~p:名詞", "s:抜き|ぬき&p:名詞", "s:で|に|には|の"],
        tests: {
          match: ["朝ご飯【抜きで】出かけた。", "冗談【抜きに】、本当に困っている。", "わさび【ぬきで】お願いします。"],
          miss: ["空気を抜く。"]
        }
      },
      "305": {
        level: "N2",
        pattern: "〜ものがある",
        meaning: "there is something (touching / striking) about",
        subsumes: ["53"],
        alts: [
          ["~s:心|胸|目|耳|琴線&p:名詞", "~s:に|を&p:助詞", "~p:動詞", "b:もの|物&p:名詞", "s:が|は&p:助詞", "b:ある&p:動詞"],
          ["~b:迫る|見張る|感じる|訴える|響く|光る|通じる|驚く|惹く|ひく|惹きつける|惹き付ける|引きつける|感じさせる|感動|共感|胸打つ&p:動詞|名詞", "~s:さ|す|する|できる&p:動詞?", "~s:せる|させる&p:動詞?", "b:もの|物&p:名詞", "s:が|は&p:助詞", "b:ある&p:動詞"],
          ["~b:考える", "~b:させる", "b:もの|物&p:名詞", "s:が|は&p:助詞", "b:ある&p:動詞"],
          ["~b:感慨深い|目覚ましい|すさまじい|凄まじい|著しい|並々ならぬ|計り知れる|物悲しい|切ない&p:形容詞|動詞|連体詞", "~$NEG?", "b:もの|物&p:名詞", "s:が|は&p:助詞", "b:ある&p:動詞"]
        ],
        supported: true,
        tests: {
          match: ["彼の言葉には胸に迫る【ものがある】。", "この絵には心を打つ【ものがある】。", "彼の成長には目を見張る【ものがあっ】た。", "彼女の歌には人の心に訴える【ものがあり】ます。", "この映画には考えさせる【ものがある】。", "故郷の写真を見ると、感慨深い【ものがあり】ますね。"],
          miss: ["冷蔵庫に食べるものがある。", "机の上に大事なものがある。", "彼に話したいものがある。"]
        }
      },
      "306": {
        level: "N2",
        pattern: "〜てこそ",
        meaning: "only by / only when",
        supported: true,
        subsumes: ["182", "28"],
        seq: ["~$PRED", "$TE", "s:こそ&p:助詞"],
        tests: {
          match: ["努力し【てこそ】、成功できる。", "自分でやっ【てこそ】分かる。", "苦労し【てこそ】、ありがたさが分かる。"],
          miss: ["今度こそ勝つ。"]
        }
      },
      "307": {
        level: "N2",
        pattern: "〜からといって",
        meaning: "just because",
        supported: true,
        subsumes: ["35", "118"],
        seq: ["T:からといって|からって|からとて"],
        tests: {
          match: ["高い【からといって】、いい物とは限らない。", "日本人だ【からといって】、敬語が上手とは限らない。", "嫌いだ【からって】、残すのはよくない。"],
          miss: ["暑いから窓を開けた。"]
        }
      },
      "308": {
        level: "N2",
        pattern: "〜からして",
        meaning: "judging from / starting with",
        supported: true,
        subsumes: ["11"],
        seq: ["~p:名詞", "T:からして"],
        tests: {
          match: ["タイトル【からして】面白そうだ。", "話し方【からして】、彼は関西の人だ。", "名前【からして】強そうだ。"],
          miss: ["駅から歩いて来た。"]
        }
      },
      "309": {
        level: "N2",
        pattern: "〜からすると / 〜から見ると",
        meaning: "from the viewpoint of",
        supported: true,
        subsumes: ["11"],
        seq: ["~p:名詞", "T:からすると|からすれば|から見ると|から見れば|からみると|からみれば|から見て|から言うと|から言えば|からいうと|からいえば"],
        tests: {
          match: ["子供【からすると】、難しい問題だ。", "親【から見ると】、心配だ。", "私の経験【から言えば】、それは無理だ。"],
          miss: ["窓から海が見える。"]
        }
      },
      "310": {
        level: "N2",
        pattern: "〜わけだから / 〜のだから",
        meaning: "since (obviously)",
        supported: true,
        subsumes: ["35", "144", "148"],
        seq: ["~$PRED", "s:わけ|の|ん&p:名詞", "s:だ|です", "s:から&p:助詞"],
        tests: {
          match: ["もう大人な【んだから】、自分で決めなさい。", "約束した【のだから】、守るべきだ。", "毎日練習している【わけだから】、上手なはずだ。"],
          miss: ["暑いから窓を開けた。"]
        }
      },
      "311": {
        level: "N1",
        pattern: "〜ともなく / 〜ともなしに",
        meaning: "without really meaning to / somewhere (vague)",
        supported: true,
        seq: ["T:ともなく|ともなしに"],
        tests: {
          match: ["どこから【ともなく】音楽が聞こえてきた。", "見る【ともなく】テレビを見ていた。", "聞く【ともなしに】話を聞いていた。"],
          miss: ["友達となく。"]
        }
      },
      "312": {
        level: "N1",
        pattern: "〜ながらも",
        meaning: "although / while",
        supported: true,
        subsumes: ["39"],
        seq: ["T:ながらも"],
        tests: {
          match: ["狭い【ながらも】快適な部屋だ。", "知っていると言い【ながらも】、何も教えてくれない。", "残念【ながらも】、諦めた。"],
          miss: ["歩きながら話す。"]
        }
      },
      "313": {
        level: "N1",
        pattern: "〜ながらに",
        meaning: "while / as (state kept since)",
        supported: true,
        tests: {
          match: ["彼は【生まれながらに】才能があった。", "涙【ながらに】話した。", "【昔ながらの】町並み。"],
          miss: ["歩きながら話す。"]
        },
        alts: [
          ["T:ながらに|ながらの"],
          ["x:.+ながら$&p:副詞", "s:に|の"]
        ]
      },
      "314": {
        level: "N1",
        pattern: "〜なり (as soon as)",
        meaning: "as soon as / the moment",
        supported: true,
        seq: ["~p:動詞&f:基本形", "s:なり&p:助詞", "?!s:に|の|と"],
        tests: {
          match: ["彼は家に帰る【なり】寝てしまった。", "部屋に入る【なり】、窓を開けた。", "顔を見る【なり】泣き出した。"],
          miss: ["私なりに頑張った。"]
        }
      },
      "315": {
        level: "N1",
        pattern: "〜や否や / 〜や",
        meaning: "as soon as",
        supported: true,
        alts: [
          ["~p:動詞&f:基本形", "T:や否や|やいなや"],
          ["~p:動詞&f:基本形", "s:や&p:助詞", "?=s:、"]
        ],
        tests: {
          match: ["ベルが鳴る【や否や】、教室を飛び出した。", "家に着く【やいなや】、電話が鳴った。", "ドアが開く【や】、子供たちが走ってきた。"],
          miss: ["本やペンを買った。"]
        }
      },
      "316": {
        level: "N1",
        pattern: "〜が早いか",
        meaning: "no sooner than",
        supported: true,
        seq: ["~p:動詞", "T:が早いか|がはやいか"],
        tests: {
          match: ["ベルが鳴る【が早いか】、教室を出た。", "席に着く【が早いか】、食べ始めた。", "言う【が早いか】走り出した。"],
          miss: ["朝が早い。"]
        }
      },
      "317": {
        level: "N1",
        pattern: "〜そばから",
        meaning: "no sooner … than (repeatedly)",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:そば|側&p:名詞", "s:から"],
        tests: {
          match: ["覚える【そばから】忘れてしまう。", "片付けた【そばから】子供が散らかす。", "作る【そばから】食べられてしまう。"],
          miss: ["駅のそばから歩いた。"]
        }
      },
      "318": {
        level: "N1",
        pattern: "〜をもって",
        meaning: "with / by means of / as of",
        supported: true,
        subsumes: ["3"],
        seq: ["T:をもって|を以て|を以って|をもちまして"],
        tests: {
          match: ["本日【をもって】閉店いたします。", "書面【をもって】通知する。", "これ【をもちまして】、会を終わります。"],
          miss: ["荷物を持って行く。"]
        }
      },
      "319": {
        level: "N1",
        pattern: "〜をものともせず",
        meaning: "in defiance of / undaunted by",
        supported: true,
        subsumes: ["3"],
        seq: ["T:をものともせず|をものともせずに"],
        tests: {
          match: ["彼は怪我【をものともせず】、試合に出た。", "嵐【をものともせずに】出航した。", "周囲の反対【をものともせず】、結婚した。"],
          miss: ["ものともしない。"]
        }
      },
      "320": {
        level: "N1",
        pattern: "〜をよそに",
        meaning: "ignoring / in disregard of",
        supported: true,
        subsumes: ["3", "4"],
        seq: ["T:をよそに"],
        tests: {
          match: ["親の心配【をよそに】、彼は旅に出た。", "周りの期待【をよそに】、彼女は引退した。", "反対【をよそに】、工事が始まった。"],
          miss: ["よその家に行く。"]
        }
      },
      "321": {
        level: "N1",
        pattern: "〜をおいて (他にない)",
        meaning: "other than / except for",
        supported: true,
        subsumes: ["3"],
        seq: ["T:をおいて", "?!b:いく|行く|くる|来る|おく|ある|いる"],
        tests: {
          match: ["この仕事を任せられるのは彼【をおいて】他にいない。", "リーダーは君【をおいて】他にない。", "今【をおいて】チャンスはない。"],
          miss: ["荷物を置いて行く。"]
        }
      },
      "322": {
        level: "N1",
        pattern: "〜を皮切りに",
        meaning: "starting with",
        supported: true,
        subsumes: ["3", "4"],
        seq: ["T:を皮切りに|を皮切りとして|をかわきりに"],
        tests: {
          match: ["東京【を皮切りに】、全国でコンサートを行う。", "この事件【を皮切りに】、問題が次々と起きた。", "大阪公演【を皮切りとして】ツアーが始まる。"],
          miss: ["皮をむく。"]
        }
      },
      "323": {
        level: "N1",
        pattern: "〜を限りに",
        meaning: "as of (last time)",
        supported: true,
        subsumes: ["3", "4"],
        seq: ["T:を限りに|をかぎりに|を限りとして"],
        tests: {
          match: ["今日【を限りに】タバコをやめる。", "今月【を限りに】閉店します。", "声【を限りに】叫んだ。"],
          miss: ["人数を限る。"]
        }
      },
      "324": {
        level: "N1",
        pattern: "〜を禁じ得ない",
        meaning: "cannot help (feeling)",
        supported: true,
        subsumes: ["3", "298"],
        seq: ["T:を禁じ得ない|を禁じえない|を禁じ得なかった"],
        tests: {
          match: ["同情【を禁じ得ない】。", "怒り【を禁じえない】。", "驚き【を禁じ得なかった】。"],
          miss: ["喫煙を禁じる。"]
        }
      },
      "325": {
        level: "N1",
        pattern: "〜を余儀なくされる",
        meaning: "be forced to",
        supported: true,
        subsumes: ["3", "132"],
        seq: ["T:を余儀なく|をよぎなく"],
        tests: {
          match: ["大雨で、試合は中止【を余儀なく】された。", "工場は閉鎖【を余儀なく】された。", "彼は引退【を余儀なく】されました。"],
          miss: ["余計なことを言うな。"]
        }
      },
      "326": {
        level: "N1",
        pattern: "〜をいいことに",
        meaning: "taking advantage of",
        supported: true,
        subsumes: ["3", "4", "143"],
        seq: ["T:をいいことに|を良いことに|をいい事に"],
        tests: {
          match: ["親がいないの【をいいことに】、遊んでばかりいる。", "先生が優しいの【をいいことに】、宿題をしない。", "誰も見ていないの【をいいことに】、ずるをした。"],
          miss: ["いいことがあった。"]
        }
      },
      "327": {
        level: "N1",
        pattern: "〜にかかわる",
        meaning: "affecting / concerning (serious)",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にかかわる|に関わる|に係わる|にかかわり|に関わり"],
        tests: {
          match: ["命【にかかわる】問題だ。", "会社の信用【に関わる】。", "将来【にかかわる】大切な決断。"],
          miss: ["人と関わるのが苦手だ。"]
        }
      },
      "328": {
        level: "N1",
        pattern: "〜にかたくない",
        meaning: "easy to (imagine)",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にかたくない|に難くない|にかたくありません"],
        tests: {
          match: ["彼女の悲しみは想像する【にかたくない】。", "親の苦労は察する【に難くない】。", "その影響は想像【にかたくない】。"],
          miss: ["この肉は固くない。"]
        }
      },
      "329": {
        level: "N1",
        pattern: "〜に至る / 〜に至って / 〜に至るまで",
        meaning: "reach / up to / even",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に至る|に至って|に至っては|に至るまで|に至り|に至った|にいたる|にいたるまで|にいたって"],
        tests: {
          match: ["事故は死者を出す【に至った】。", "子供から老人【に至るまで】、皆知っている。", "この段階【に至って】も、彼は反対している。"],
          miss: ["至る所に花が咲いている。"]
        }
      },
      "330": {
        level: "N1",
        pattern: "〜に即して",
        meaning: "in line with / based on (facts)",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に即して|に即した|に即し|にそくして"],
        tests: {
          match: ["事実【に即して】判断する。", "現状【に即した】対策。", "法律【に即し】、処理する。"],
          miss: ["即座に答えた。"]
        }
      },
      "331": {
        level: "N1",
        pattern: "〜にひきかえ",
        meaning: "in contrast to",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にひきかえ|に引き換え|に引きかえ"],
        tests: {
          match: ["兄【にひきかえ】、弟はよく勉強する。", "去年【に引き換え】、今年は雨が多い。", "働き者の妻【にひきかえ】、夫は怠け者だ。"],
          miss: ["商品と引き換えにお金を払う。"]
        }
      },
      "332": {
        level: "N1",
        pattern: "〜に足る",
        meaning: "worthy of / sufficient to",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に足る|に足りる|に足らない|に足りない|にたる"],
        tests: {
          match: ["彼は信頼する【に足る】人物だ。", "尊敬する【に足りる】先生。", "取る【に足らない】問題だ。"],
          miss: ["お金が足りない。"]
        }
      },
      "333": {
        level: "N1",
        pattern: "〜に堪える / 〜に堪えない",
        meaning: "worth / unbearable to",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に堪える|に堪えない|にたえる|にたえない|に耐える|に耐えない|に堪えません"],
        tests: {
          match: ["見る【に堪えない】映画だった。", "鑑賞【に堪える】作品。", "聞く【に堪えない】悪口。"],
          miss: ["痛みを我慢する。"]
        }
      },
      "334": {
        level: "N1",
        pattern: "〜にもまして",
        meaning: "even more than",
        supported: true,
        subsumes: ["4", "8"],
        seq: ["T:にもまして|にも増して"],
        tests: {
          match: ["今年は去年【にもまして】暑い。", "以前【にも増して】忙しくなった。", "何【にもまして】健康が大切だ。"],
          miss: ["水が増した。"]
        }
      },
      "335": {
        level: "N1",
        pattern: "〜にあって",
        meaning: "in (a situation / time), being in",
        alts: [
          ["~x:(時代|状況|非常時|逆境|立場|地位|社会|世|局面|渦中|時期|不況|混乱|最中|苦境|情勢|現代|今日|戦時|有事|時下|困難|危機|状態|乱世|環境)$&p:名詞", "s:に&p:助詞,格助詞", "b:ある&s:あっ|あり&p:動詞", "s:て|ながら&p:助詞?", "s:は|も&p:助詞?"]
        ],
        supported: true,
        tests: {
          match: ["非常時【にあって】、彼は冷静さを失わなかった。", "このような厳しい状況【にあっても】、希望を捨ててはいけない。", "責任ある立場【にあって】、そんな発言は許されない。", "現代社会【にあっては】、情報が何より大切だ。", "逆境【にありながら】、彼女は笑顔を忘れなかった。"],
          miss: ["机の上にあって便利だ。", "駅の近くにあって、とても便利です。", "箱の中にあった本を読んだ。"]
        }
      },
      "336": {
        level: "N1",
        pattern: "〜に先立って",
        meaning: "prior to",
        supported: true,
        subsumes: ["4"],
        seq: ["T:に先立って|に先立ち|に先立つ|にさきだって"],
        tests: {
          match: ["試合【に先立って】、開会式が行われた。", "発売【に先立ち】、説明会を開く。", "工事【に先立つ】調査。"],
          miss: ["先に立って歩く。"]
        }
      },
      "337": {
        level: "N1",
        pattern: "〜にとどまらず",
        meaning: "not limited to / beyond",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にとどまらず|に留まらず|にとどまらない"],
        tests: {
          match: ["被害は東京【にとどまらず】、全国に広がった。", "彼の人気は国内【に留まらず】、海外にも及ぶ。", "問題は一つ【にとどまらない】。"],
          miss: ["家にとどまった。"]
        }
      },
      "338": {
        level: "N1",
        pattern: "〜にかこつけて",
        meaning: "using … as an excuse",
        supported: true,
        subsumes: ["4"],
        seq: ["T:にかこつけて|に託けて"],
        tests: {
          match: ["仕事【にかこつけて】、旅行を楽しんだ。", "病気【にかこつけて】学校を休んだ。", "出張【に託けて】、観光した。"],
          miss: ["かこつけたつもりはない。"]
        }
      },
      "339": {
        level: "N1",
        pattern: "〜にしたところで",
        meaning: "even (if/for)",
        supported: true,
        subsumes: ["4", "289"],
        seq: ["T:にしたところで|にしたって"],
        tests: {
          match: ["私【にしたところで】、どうしようもない。", "彼【にしたって】、知らなかったのだ。", "今から急いだ【にしたところで】、間に合わない。"],
          miss: ["休みにしたところ、喜ばれた。"]
        }
      },
      "340": {
        level: "N1",
        pattern: "〜ではあるまいし / 〜じゃあるまいし",
        meaning: "it's not as if",
        supported: true,
        subsumes: ["303"],
        seq: ["T:ではあるまいし|じゃあるまいし|でもあるまいし"],
        tests: {
          match: ["子供【じゃあるまいし】、泣くな。", "初めて【ではあるまいし】、緊張しなくていい。", "冗談【でもあるまいし】、本気か。"],
          miss: ["子供ではない。"]
        }
      },
      "341": {
        level: "N1",
        pattern: "〜てやまない",
        meaning: "never stop (wishing)",
        supported: true,
        subsumes: ["28"],
        tests: {
          match: ["皆様の幸せを願っ【てやまない】。", "平和を祈っ【てやみません】。", "彼が愛し【てやまない】故郷。"],
          miss: ["雨がやまない。"]
        },
        alts: [
          ["~$PRED", "$TE", "b:やむ|止む&s:やま|止ま", "$NEG"],
          ["~$PRED", "$TE", "s:やみ|止み", "s:ませ", "s:ん"]
        ]
      },
      "342": {
        level: "N1",
        pattern: "〜てはばからない",
        meaning: "do without hesitation",
        supported: true,
        subsumes: ["28"],
        seq: ["~$PRED", "$TE", "T:はばからない|憚らない|はばかりません"],
        tests: {
          match: ["彼は自分が天才だと言っ【てはばからない】。", "会社の方針を批判し【てはばからない】。", "反対だと公言し【て憚らない】。"],
          miss: ["人目をはばかる。"]
        }
      },
      "343": {
        level: "N1",
        pattern: "〜てからというもの",
        meaning: "ever since",
        supported: true,
        subsumes: ["34", "28"],
        seq: ["~$PRED", "$TE", "T:からというもの|からというものは"],
        tests: {
          match: ["子供が生まれ【てからというもの】、生活が変わった。", "彼女に会っ【てからというもの】、毎日が楽しい。", "日本に来【てからというもの】、和食ばかりだ。"],
          miss: ["ご飯を食べてから寝る。"]
        }
      },
      "344": {
        level: "N1",
        pattern: "〜ても差し支えない",
        meaning: "it's acceptable to",
        supported: true,
        subsumes: ["124", "28"],
        seq: ["~$PRED", "$TE", "T:も差し支えない|も差し支えありません|もさしつかえない|も差支えない"],
        tests: {
          match: ["鉛筆で書い【ても差し支えない】。", "明日来【ても差し支えありません】。", "多少遅れ【てもさしつかえない】。"],
          miss: ["仕事に差し支える。"]
        }
      },
      "345": {
        level: "N1",
        pattern: "〜てしかるべきだ",
        meaning: "it is only natural that / should",
        supported: true,
        subsumes: ["28"],
        seq: ["~$PRED", "$TE", "T:しかるべき|然るべき"],
        tests: {
          match: ["彼は表彰され【てしかるべき】だ。", "謝っ【て然るべき】だ。", "もっと評価され【てしかるべき】作品。"],
          miss: ["しかるべき人に聞く。"]
        }
      },
      "346": {
        level: "N1",
        pattern: "〜とあって",
        meaning: "because (special circumstances)",
        supported: true,
        seq: ["~$PRED || p:名詞", "T:とあって|とあっては"],
        tests: {
          match: ["連休【とあって】、どこも混んでいる。", "人気歌手が来る【とあって】、大勢集まった。", "初めての海外旅行【とあって】、緊張している。"],
          miss: ["手紙にそう書いてあった。"]
        }
      },
      "347": {
        level: "N1",
        pattern: "〜とあれば",
        meaning: "if it's (for) …",
        supported: true,
        seq: ["~$PRED || p:名詞", "T:とあれば"],
        tests: {
          match: ["子供のため【とあれば】、何でもする。", "社長の命令【とあれば】、仕方がない。", "君の頼み【とあれば】断れない。"],
          miss: ["あれば便利だ。"]
        }
      },
      "348": {
        level: "N1",
        pattern: "〜といえども",
        meaning: "even though / even",
        supported: true,
        seq: ["T:といえども|と言えども"],
        tests: {
          match: ["子供【といえども】、責任がある。", "専門家【と言えども】、間違えることはある。", "冬【といえども】、今日は暖かい。"],
          miss: ["何と言えばいいか分からない。"]
        }
      },
      "349": {
        level: "N1",
        pattern: "〜といったらない",
        meaning: "extremely / indescribably",
        supported: true,
        seq: ["T:といったらない|ったらない|といったらありゃしない|と言ったらない"],
        tests: {
          match: ["その時の恥ずかしさ【といったらない】。", "うるさい【といったらない】。", "あの景色の美しさ【と言ったらない】。"],
          miss: ["何と言ったらいいか。"]
        }
      },
      "350": {
        level: "N1",
        pattern: "〜とばかりに",
        meaning: "as if to say",
        supported: true,
        seq: ["T:とばかりに|と言わんばかりに|とばかり"],
        tests: {
          match: ["今だ【とばかりに】走り出した。", "帰れ【と言わんばかりに】、ドアを開けた。", "チャンス【とばかりに】攻撃した。"],
          miss: ["肉ばかり食べる。"]
        }
      },
      "351": {
        level: "N1",
        pattern: "〜ともなると / 〜ともなれば",
        meaning: "when it comes to (a higher level)",
        supported: true,
        seq: ["T:ともなると|ともなれば|ともなって"],
        tests: {
          match: ["大学生【ともなると】、自分で考えなければならない。", "社長【ともなれば】、忙しいだろう。", "冬【ともなると】、この湖は凍る。"],
          miss: ["友達となると話は別だ。"]
        }
      },
      "352": {
        level: "N1",
        pattern: "〜と相まって",
        meaning: "combined with",
        supported: true,
        seq: ["T:と相まって|とあいまって|と相まった"],
        tests: {
          match: ["才能が努力【と相まって】、成功した。", "景色が音楽【とあいまって】美しかった。", "天候【と相まって】、客が増えた。"],
          miss: ["相談に乗る。"]
        }
      },
      "353": {
        level: "N1",
        pattern: "〜とは (surprise)",
        meaning: "to think that…! (sentence-final surprise)",
        subsumes: ["to-wa"],
        alts: [
          ["~p:動詞|形容詞|助動詞", "s:と&p:助詞,格助詞", "s:は&p:助詞,係助詞", "s:ね|な&p:助詞?", "?!s:、|，|,", "?!p:名詞|動詞|形容詞|助動詞|助詞|副詞|連体詞|接続詞|感動詞|接頭詞|フィラー"]
        ],
        supported: true,
        tests: {
          match: ["まさか彼が犯人だった【とは】。", "こんなに早く終わる【とは】！", "あの二人が結婚する【とはね】。", "一人で全部食べてしまう【とは】…", "彼が試験に落ちる【とは】。"],
          miss: ["彼が来るとは思わなかった。", "愛とは何か。", "高ければいいとは限らない。", "彼とは話さない。"]
        }
      },
      "354": {
        level: "N1",
        pattern: "〜ときたら",
        meaning: "when it comes to (critical)",
        supported: true,
        seq: ["~p:名詞", "T:ときたら|ときては"],
        tests: {
          match: ["うちの息子【ときたら】、勉強しない。", "最近の若者【ときたら】、挨拶もしない。", "あの店【ときたら】、いつも混んでいる。"],
          miss: ["友達が来たら教えて。"]
        }
      },
      "355": {
        level: "N1",
        pattern: "〜ところを (お忙しいところを)",
        meaning: "when you are (busy / resting) — polite apology / thanks",
        alts: [
          ["~s:お忙しい|ご多忙中|お忙しい中&p:名詞", "s:ところ|ところを&p:名詞", "s:を&p:助詞,格助詞?"],
          ["~s:忙しい&p:形容詞", "s:ところ&p:名詞", "s:を&p:助詞,格助詞"],
          ["~s:お|ご&p:接頭詞", "~s:休み|疲れ|急ぎ|取り込み|忙し|多忙|楽しみ|くつろぎ|寛ぎ|食事|仕事中|出かけ&p:名詞", "~s:の|中&p:助詞|名詞", "s:ところ&p:名詞", "s:を&p:助詞,格助詞?"]
        ],
        supported: true,
        tests: {
          match: ["お忙しい【ところを】ありがとうございます。", "お休みの【ところを】申し訳ありません。", "お疲れの【ところ】すみません。", "お急ぎの【ところを】恐れ入りますが、少々お待ちください。", "忙しい【ところを】来てくれてありがとう。"],
          miss: ["見たところを話してください。", "今いるところを教えて。", "休みのところに行った。"]
        }
      },
      "356": {
        level: "N1",
        pattern: "〜たところで",
        meaning: "even if (it would be useless)",
        supported: true,
        seq: ["~p:動詞", "s:た|だ&t:特殊・タ", "s:ところ", "s:で&p:助詞"],
        tests: {
          match: ["今から行っ【たところで】、間に合わない。", "謝っ【たところで】、許してもらえない。", "急い【だところで】無駄だ。"],
          miss: ["ところで、元気？"]
        }
      },
      "357": {
        level: "N1",
        pattern: "〜ものを",
        meaning: "if only … (but)",
        supported: true,
        seq: ["~$PRED", "s:もの|もん&p:名詞,非自立", "s:を&p:助詞", "?=s:。|、|…|！"],
        tests: {
          match: ["早く言えばいい【ものを】。", "連絡してくれれば迎えに行った【ものを】、どうして黙っていたの。", "黙っていればいい【ものを】、余計なことを言った。"],
          miss: ["食べるものを買う。"]
        }
      },
      "358": {
        level: "N1",
        pattern: "〜ものと思われる",
        meaning: "it is thought that",
        supported: true,
        subsumes: ["132"],
        seq: ["~$PRED || p:名詞 || p:助詞", "T:ものと思われる|ものとみられる|ものと見られる|ものと思われます|ものと考えられる"],
        tests: {
          match: ["犯人は東京にいる【ものと思われる】。", "事故の原因はブレーキの故障による【ものとみられる】。", "景気は回復する【ものと考えられる】。"],
          miss: ["食べ物と思われる。"]
        }
      },
      "359": {
        level: "N1",
        pattern: "〜べく",
        meaning: "in order to",
        supported: true,
        subsumes: ["193"],
        seq: ["s:べく&b:べし"],
        tests: {
          match: ["夢を叶える【べく】、努力している。", "問題を解決す【べく】、会議を開いた。", "記録を破る【べく】練習した。"],
          miss: ["行くべきだ。"]
        }
      },
      "360": {
        level: "N1",
        pattern: "〜べからず / 〜べからざる",
        meaning: "must not (formal)",
        supported: true,
        subsumes: ["193"],
        seq: ["T:べからず|べからざる"],
        tests: {
          match: ["芝生に入る【べからず】。", "欠く【べからざる】人物。", "ここで泳ぐ【べからず】。"],
          miss: ["行くべきだ。"]
        }
      },
      "361": {
        level: "N1",
        pattern: "〜まじき",
        meaning: "unbecoming of / should not",
        supported: true,
        seq: ["T:まじき|まじく"],
        tests: {
          match: ["教師にある【まじき】行為だ。", "許す【まじき】犯罪。", "社会人としてある【まじき】態度。"],
          miss: ["まじめに働く。"]
        }
      },
      "362": {
        level: "N1",
        pattern: "〜までだ / 〜までのことだ",
        meaning: "will simply / that's all",
        supported: true,
        subsumes: ["12"],
        seq: ["~p:動詞|助動詞", "T:までだ|までのことだ|までです|までのことです"],
        tests: {
          match: ["だめならやり直す【までだ】。", "聞かれたから答えた【までのことだ】。", "事実を言った【までです】。"],
          miss: ["駅まで歩く。"]
        }
      },
      "363": {
        level: "N1",
        pattern: "〜まみれ",
        meaning: "covered in",
        supported: true,
        tests: {
          match: ["汗【まみれ】になった。", "【泥まみれ】の靴。", "【血まみれ】の服。"],
          miss: ["ママに会う。"]
        },
        alts: [
          ["~p:名詞", "s:まみれ|塗れ"],
          ["x:.+(まみれ|塗れ)$"]
        ]
      },
      "364": {
        level: "N1",
        pattern: "〜ずくめ",
        meaning: "entirely / full of (good things)",
        supported: true,
        seq: ["~p:名詞", "s:ずくめ|尽くめ"],
        tests: {
          match: ["今年はいいこと【ずくめ】だった。", "黒【ずくめ】の服を着ている。", "規則【ずくめ】の学校。"],
          miss: ["ずっと待っていた。"]
        }
      },
      "365": {
        level: "N1",
        pattern: "〜めく",
        meaning: "show signs of / -ish",
        supported: true,
        alts: [
          ["~p:名詞", "b:めく&p:動詞"],
          ["X:^.+めく$&p:動詞&!X:^(ひらめく|閃く|きらめく|煌めく|ときめく|うごめく|蠢く|ざわめく|よろめく|どよめく)$"]
        ],
        tests: {
          match: ["だんだん【春めい】てきた。", "皮肉【めい】たことを言う。", "秘密【めい】た話。"],
          miss: ["胸がときめく。"]
        }
      },
      "366": {
        level: "N1",
        pattern: "〜じみる",
        meaning: "-like / smacking of",
        supported: true,
        alts: [
          ["~p:名詞", "b:じみる&p:動詞"],
          ["X:^.+じみる$&p:動詞"]
        ],
        tests: {
          match: ["子供【じみ】たことを言うな。", "年寄り【じみ】た服。", "説教【じみ】た話。"],
          miss: ["地味な服。"]
        }
      },
      "367": {
        level: "N1",
        pattern: "〜ごとき / 〜ごとく",
        meaning: "like / such as",
        supported: true,
        seq: ["s:ごとき|ごとく|ごとし|如き|如く|如し"],
        tests: {
          match: ["前述の【ごとく】、計画は変更された。", "私【ごとき】が言うことではない。", "光陰矢の【如し】。"],
          miss: ["ごとごと煮る。"]
        }
      },
      "368": {
        level: "N1",
        pattern: "〜たる",
        meaning: "as a (worthy) …",
        supported: true,
        seq: ["~p:名詞", "s:たる", "?=p:名詞|記号"],
        tests: {
          match: ["教師【たる】者、生徒の手本であるべきだ。", "王【たる】者の責任。", "大人【たる】もの、約束は守れ。"],
          miss: ["酒のたるを運ぶ。"]
        }
      },
      "369": {
        level: "N1",
        pattern: "〜なりに / 〜なりの",
        meaning: "in one's own way",
        supported: true,
        seq: ["~$PRED || p:名詞", "T:なりに|なりの"],
        tests: {
          match: ["私【なりに】頑張った。", "子供には子供【なりの】考えがある。", "安い【なりに】使える。"],
          miss: ["雨になりそうだ。"]
        }
      },
      "370": {
        level: "N1",
        pattern: "〜なくして(は)",
        meaning: "without",
        supported: true,
        seq: ["~p:名詞", "T:なくして|なくしては|無くして|無くしては"],
        tests: {
          match: ["努力【なくして】成功はない。", "愛【なくしては】生きられない。", "皆さんの協力【なくして】、完成しなかった。"],
          miss: ["鍵をなくした。"]
        }
      },
      "371": {
        level: "N1",
        pattern: "〜なしに(は)",
        meaning: "without",
        supported: true,
        tests: {
          match: ["【許可なしに】入ってはいけない。", "彼の助け【なしには】できなかった。", "連絡【なしに】休んだ。"],
          miss: ["話をした。"]
        },
        alts: [
          ["~p:名詞", "T:なしに|なしには|無しに|無しには|なしで|なしでは"],
          ["x:.+(なし|無し)$&p:形容詞", "s:に|には|で|では"]
        ]
      },
      "372": {
        level: "N1",
        pattern: "〜ならでは",
        meaning: "unique to",
        supported: true,
        seq: ["T:ならでは|ならではの"],
        tests: {
          match: ["京都【ならではの】景色。", "子供【ならではの】発想だ。", "この店【ならではの】味。"],
          miss: ["行くなら早く行こう。"]
        }
      },
      "373": {
        level: "N1",
        pattern: "〜ならいざしらず",
        meaning: "it may be different for … but",
        supported: true,
        subsumes: ["95"],
        seq: ["T:ならいざしらず|ならいざ知らず|はいざしらず|はいざ知らず"],
        tests: {
          match: ["子供【ならいざしらず】、大人がそんなことをするとは。", "初心者【ならいざ知らず】、プロがこんなミスをするなんて。", "昔【はいざしらず】、今は違う。"],
          miss: ["彼は知らないらしい。"]
        }
      },
      "374": {
        level: "N1",
        pattern: "〜にもほどがある",
        meaning: "there's a limit to",
        supported: true,
        subsumes: ["4", "8"],
        seq: ["T:にもほどがある|にも程がある"],
        tests: {
          match: ["冗談【にもほどがある】。", "わがまま【にも程がある】。", "ばか【にもほどがある】。"],
          miss: ["ほどほどにしよう。"]
        }
      },
      "375": {
        level: "N1",
        pattern: "〜ばそれまでだ",
        meaning: "if …, that's the end of it",
        supported: true,
        subsumes: ["93"],
        seq: ["s:ば|たら", "T:それまでだ|それまでです|それまで"],
        tests: {
          match: ["いくら準備しても、雨が降れ【ばそれまでだ】。", "死んでしまえ【ばそれまでだ】。", "見つかっ【たらそれまでだ】。"],
          miss: ["それまで待って。"]
        }
      },
      "376": {
        level: "N1",
        pattern: "〜ずじまい",
        meaning: "ended up never doing",
        supported: true,
        seq: ["~p:動詞&f:未然", "T:ずじまい|ず仕舞い"],
        tests: {
          match: ["結局、彼に会わ【ずじまい】だった。", "言え【ずじまい】で終わった。", "その本は読ま【ずじまい】だ。"],
          miss: ["お店をしまう。"]
        }
      },
      "377": {
        level: "N1",
        pattern: "〜ずにはおかない / 〜ないではおかない",
        meaning: "will definitely / cannot fail to",
        supported: true,
        subsumes: ["125", "57", "1"],
        seq: ["T:ずにはおかない|ずにはおかなかった|ないではおかない|ずにはおきません"],
        tests: {
          match: ["彼の演技は観客を感動させ【ずにはおかない】。", "この映画は人を泣かせ【ないではおかない】。", "真実を明らかにせ【ずにはおかない】。"],
          miss: ["何も言わずにおいた。"]
        }
      },
      "378": {
        level: "N1",
        pattern: "〜ずにはすまない",
        meaning: "must (it won't end without)",
        supported: true,
        subsumes: ["125", "1"],
        seq: ["T:ずにはすまない|ずには済まない|ないではすまない|ずにはすまされない"],
        tests: {
          match: ["こんなことをしたら、謝ら【ずにはすまない】。", "責任を取ら【ずには済まない】。", "説明し【ないではすまない】。"],
          miss: ["何も言わずに済んだ。"]
        }
      },
      "379": {
        level: "N1",
        pattern: "〜であれ / 〜であろうと",
        meaning: "whether / even if (it is)",
        supported: true,
        seq: ["T:であれ|であろうと|であろうが|であっても"],
        tests: {
          match: ["どんな理由【であれ】、遅刻はよくない。", "子供【であろうと】、ルールは守るべきだ。", "誰【であれ】、入ってはいけない。"],
          miss: ["学生であることを証明する。"]
        }
      },
      "380": {
        level: "N1",
        pattern: "〜たりとも",
        meaning: "not even (one)",
        supported: true,
        seq: ["T:たりとも"],
        tests: {
          match: ["一日【たりとも】休まなかった。", "一円【たりとも】無駄にできない。", "一秒【たりとも】目を離すな。"],
          miss: ["本を読んだりした。"]
        }
      },
      "381": {
        level: "N1",
        pattern: "〜だに",
        meaning: "even (just)",
        supported: true,
        seq: ["~p:動詞&f:基本形 || p:名詞 || p:助詞", "s:だに&p:助詞"],
        tests: {
          match: ["想像する【だに】恐ろしい。", "考える【だに】腹が立つ。", "夢に【だに】思わなかった。"],
          miss: ["ただに見えない。"]
        }
      },
      "382": {
        level: "N1",
        pattern: "〜すら",
        meaning: "even",
        supported: true,
        seq: ["s:すら|ですら&p:助詞"],
        tests: {
          match: ["名前【すら】書けない。", "専門家で【すら】分からない。", "水【すら】飲めなかった。"],
          miss: ["すらすら読める。"]
        }
      },
      "383": {
        level: "N1",
        pattern: "〜はおろか",
        meaning: "let alone / not to mention",
        supported: true,
        subsumes: ["1"],
        seq: ["T:はおろか"],
        tests: {
          match: ["漢字【はおろか】、ひらがなも読めない。", "海外旅行【はおろか】、国内旅行もしたことがない。", "車【はおろか】、自転車もない。"],
          miss: ["愚かなことをした。"]
        }
      },
      "384": {
        level: "N1",
        pattern: "〜もさることながら",
        meaning: "not only … but also (more importantly)",
        supported: true,
        subsumes: ["8"],
        seq: ["T:もさることながら|も然ることながら"],
        tests: {
          match: ["味【もさることながら】、見た目も美しい。", "能力【もさることながら】、人柄がいい。", "値段【もさることながら】、品質が大切だ。"],
          miss: ["彼は去ることになった。"]
        }
      },
      "385": {
        level: "N1",
        pattern: "〜いかんにかかわらず / 〜いかんによらず",
        meaning: "regardless of",
        supported: true,
        seq: ["T:いかんにかかわらず|いかんに関わらず|いかんによらず|いかんを問わず|如何にかかわらず|如何によらず"],
        tests: {
          match: ["理由の【いかんにかかわらず】、返金できません。", "結果の【いかんによらず】、報告してください。", "国籍の【いかんを問わず】、応募できる。"],
          miss: ["行かんといけない。"]
        }
      },
      "386": {
        level: "N1",
        pattern: "〜いかんで / 〜いかんだ",
        meaning: "depending on",
        supported: true,
        seq: ["~s:の", "T:いかんで|いかんだ|いかんによっては|いかんでは|如何で|如何だ|如何によっては"],
        tests: {
          match: ["結果の【いかんで】決める。", "成功は努力の【いかんだ】。", "状況の【いかんによっては】中止する。"],
          miss: ["そんなことしたらいかんぞ。"]
        }
      },
      "387": {
        level: "N1",
        pattern: "〜かたがた",
        meaning: "while also / combined with",
        supported: true,
        seq: ["~p:名詞", "T:かたがた|旁々|旁"],
        tests: {
          match: ["お礼【かたがた】、伺いました。", "散歩【かたがた】、買い物に行く。", "ご挨拶【かたがた】ご報告します。"],
          miss: ["あの方がたは誰ですか。"]
        }
      },
      "388": {
        level: "N1",
        pattern: "〜がてら",
        meaning: "while / on the way",
        supported: true,
        seq: ["~p:名詞 || p:動詞&f:連用", "T:がてら"],
        tests: {
          match: ["散歩【がてら】パンを買いに行った。", "駅まで送り【がてら】、買い物した。", "見物【がてら】、京都に寄った。"],
          miss: ["がらがら空いている。"]
        }
      },
      "389": {
        level: "N1",
        pattern: "〜かたわら",
        meaning: "while (also doing), alongside",
        supported: true,
        seq: ["~p:動詞&f:基本形 || p:名詞", "~s:の?", "s:かたわら|傍ら", "?!s:に|で|を"],
        tests: {
          match: ["彼は会社員として働く【かたわら】、小説を書いている。", "仕事の【傍ら】、ボランティアをしている。", "子育ての【かたわら】、勉強を続けた。"],
          miss: ["道のかたわらに花が咲いている。"]
        }
      },
      "390": {
        level: "N1",
        pattern: "〜手前",
        meaning: "out of consideration for (face)",
        supported: true,
        seq: ["~p:動詞|助動詞", "s:手前&p:名詞"],
        tests: {
          match: ["やると言った【手前】、やめられない。", "約束した【手前】、行かないわけにはいかない。", "大口をたたいた【手前】、負けられない。"],
          miss: ["駅の手前で降りる。"]
        }
      },
      "391": {
        level: "N1",
        pattern: "〜きらいがある",
        meaning: "tend to (bad tendency)",
        supported: true,
        subsumes: ["53"],
        seq: ["~$PRED || p:名詞", "~s:の?", "T:きらいがある|嫌いがある|きらいがあり"],
        tests: {
          match: ["彼は物事を大げさに言う【きらいがある】。", "最近の若者は本を読まない【きらいがある】。", "彼女は自分を責める【嫌いがある】。"],
          miss: ["野菜が嫌いだ。"]
        }
      },
      "392": {
        level: "N1",
        pattern: "〜極まる / 〜極まりない",
        meaning: "extremely",
        supported: true,
        alts: [
          ["~p:名詞", "T:極まる|極まりない|きわまる|きわまりない|極まりません"],
          ["X:^.+(極まる|極まりない)$"]
        ],
        tests: {
          match: ["失礼【極まりない】態度だ。", "危険【極まる】行為。", "不愉快【きわまりない】。"],
          miss: ["問題を見極める。"]
        }
      },
      "393": {
        level: "N1",
        pattern: "〜の至り",
        meaning: "the height of",
        supported: true,
        seq: ["~p:名詞", "T:の至り|のいたり"],
        tests: {
          match: ["光栄【の至り】です。", "若気【の至り】でした。", "感激【の至り】だ。"],
          miss: ["至る所に花がある。"]
        }
      },
      "394": {
        level: "N1",
        pattern: "〜の極み",
        meaning: "the utmost / peak of",
        supported: true,
        seq: ["~p:名詞", "T:の極み|のきわみ"],
        tests: {
          match: ["贅沢【の極み】だ。", "疲労【の極み】に達した。", "感動【の極み】です。"],
          miss: ["山を極める。"]
        }
      },
      "395": {
        level: "N1",
        pattern: "〜んがため(に)",
        meaning: "in order to (literary)",
        supported: true,
        seq: ["~p:動詞&f:未然", "T:んがため|んがために|んがための"],
        tests: {
          match: ["勝た【んがために】、練習を重ねた。", "目的を果たさ【んがため】、努力した。", "夢を実現せ【んがための】努力。"],
          miss: ["お金がないんだ。"]
        }
      },
      "396": {
        level: "N1",
        pattern: "〜んばかり",
        meaning: "as if about to",
        supported: true,
        seq: ["~p:動詞&f:未然", "T:んばかり|んばかりに|んばかりの|んばかりだ"],
        tests: {
          match: ["泣か【んばかりの】顔をしていた。", "今にも雨が降ら【んばかりの】空。", "飛び上がら【んばかりに】喜んだ。"],
          miss: ["来たばかりです。"]
        }
      },
      "397": {
        level: "N1",
        pattern: "〜ようでは",
        meaning: "if (that's how it is), then (bad)",
        supported: true,
        subsumes: ["105"],
        seq: ["~$PRED", "s:よう&p:名詞,非自立", "s:で|じゃ", "s:は|あ?"],
        tests: {
          match: ["こんな問題も解けない【ようでは】、合格できない。", "遅刻する【ようでは】困る。", "すぐ諦める【ようじゃ】成功しない。"],
          miss: ["雨が降るようだ。"]
        }
      },
      "398": {
        level: "N1",
        pattern: "〜ようものなら",
        meaning: "if (one dared to) … (bad result)",
        supported: true,
        subsumes: ["217", "79"],
        seq: ["p:動詞&f:未然ウ接続|未然形", "T:うものなら|ようものなら|うもんなら|ようもんなら"],
        tests: {
          match: ["遅刻【しようものなら】、怒られる。", "そんなことを【言おうものなら】、大変なことになる。", "失敗【しようもんなら】、首だ。"],
          miss: ["できるものなら行きたい。"]
        }
      },
      "399": {
        level: "N1",
        pattern: "〜(よ)うが / 〜(よ)うと",
        meaning: "no matter (whether)",
        supported: true,
        subsumes: ["79"],
        seq: ["p:動詞|助動詞|形容詞&f:未然ウ接続|未然形", "s:う|よう|かろ&p:助動詞", "s:が|と&p:助詞", "?!b:思う|する|おもう|考える|決める|言う"],
        tests: {
          match: ["誰が何を【言おうと】、私は行く。", "雨が【降ろうが】、試合はある。", "どんなに【高かろうと】買う。"],
          miss: ["今日は早く寝ようと思う。"]
        }
      },
      "400": {
        level: "N1",
        pattern: "〜(よ)うが〜まいが",
        meaning: "whether or not",
        supported: true,
        subsumes: ["399", "303"],
        tests: {
          match: ["【行こうが】行く【まいが】、自由だ。", "【食べようが】食べる【まいが】、君次第だ。", "【来ようと】来る【まいと】、関係ない。"],
          miss: ["もう二度と行くまい。"]
        },
        alts: [
          ["p:動詞|助動詞&f:未然ウ接続|未然形", "s:う|よう&p:助動詞", "s:が|と&p:助詞", "gap:2", "s:まい&p:助動詞", "s:が|と"],
          ["p:動詞&f:連用", "s:よう&p:名詞,接尾", "s:が|と&p:助詞", "gap:2", "s:まい&p:助動詞", "s:が|と"]
        ]
      },
      "401": {
        level: "N1",
        pattern: "〜(よ)うにも〜ない",
        meaning: "want to … but can't",
        supported: true,
        tests: {
          match: ["【帰ろうにも】電車が【ない】。", "連絡【しようにも】電話番号が分から【ない】。", "【出かけようにも】お金が【ない】。"],
          miss: ["帰ろうと思う。"]
        },
        alts: [
          ["p:動詞&f:未然ウ接続|未然形", "s:う|よう&p:助動詞", "s:に", "s:も", "gap:4", "s:ない|なかっ|ませ&b:ない|ます"],
          ["p:動詞&f:連用", "s:よう&p:名詞,接尾", "s:に", "s:も", "gap:4", "s:ない|なかっ|ませ&b:ない|ます"]
        ]
      },
      "402": {
        level: "N1",
        pattern: "〜べくもない",
        meaning: "cannot possibly",
        supported: true,
        subsumes: ["359", "193"],
        seq: ["T:べくもない|べくもなかった|べくもありません"],
        tests: {
          match: ["そんなことは知る【べくもない】。", "勝てるとは望む【べくもない】。", "比べる【べくもなかった】。"],
          miss: ["行くべきではない。"]
        }
      },
      "403": {
        level: "N1",
        pattern: "〜ないまでも",
        meaning: "even if not",
        supported: true,
        subsumes: ["25", "12", "8"],
        seq: ["T:ないまでも|ぬまでも"],
        tests: {
          match: ["毎日とは言わ【ないまでも】、週に一回は運動したい。", "優勝でき【ないまでも】、決勝には出たい。", "完璧では【ないまでも】、よくできた。"],
          miss: ["行かないで。"]
        }
      },
      "404": {
        level: "N1",
        pattern: "〜にして",
        meaning: "in just (an instant) / at (the age of) / only (X) could",
        alts: [
          ["~s:一瞬|一夜|一日|一晩|一朝|瞬時|一瞬間|一挙&p:名詞", "s:に&p:助詞", "s:し&b:する", "s:て", "?!s:は|も"],
          ["~p:名詞,数", "~s:歳|才|齢&p:名詞,接尾", "s:に&p:助詞", "s:し&b:する", "s:て", "?!s:は|も"],
          ["~s:一|1|１&p:名詞,数", "~s:日|夜|瞬|晩&p:名詞,接尾", "s:に&p:助詞", "s:し&b:する", "s:て", "?!s:は|も"],
          ["~s:初めて|はじめて", "s:に&p:助詞", "s:し&b:する", "s:て", "?!s:は|も"],
          ["~s:五十|六十|七十|八十|四十|三十|不惑|還暦|齢", "s:に&p:助詞", "s:し&b:する", "s:て", "?!s:は|も"]
        ],
        supported: true,
        tests: {
          match: ["一瞬【にして】町が消えた。", "一夜【にして】有名になった。", "彼は二十歳【にして】社長になった。", "人生で初めて【にして】最高の経験だった。", "ローマは一日【にして】成らず。"],
          miss: ["休みにして出かけた。", "二十歳にしては若く見える。", "一日を休みにして遊んだ。", "温度を三にしてください。"]
        }
      },
      "405": {
        level: "N1",
        pattern: "〜とはいえ",
        meaning: "although / even so",
        supported: true,
        subsumes: ["1"],
        seq: ["T:とはいえ|とは言え|とはいっても|とは言っても"],
        tests: {
          match: ["春【とはいえ】、まだ寒い。", "休み【とは言え】、やることが多い。", "安い【とはいっても】、私には高い。"],
          miss: ["彼は来ると言った。"]
        }
      },
      "406": {
        level: "N1",
        pattern: "〜といったところだ",
        meaning: "at most / roughly",
        supported: true,
        seq: ["T:といったところだ|といったところです|といったところ|ってところだ"],
        tests: {
          match: ["参加者は五十人【といったところだ】。", "合格の可能性は半々【といったところです】。", "完成度は八割【ってところだ】。"],
          miss: ["行ったところだ。"]
        }
      },
      "407": {
        level: "N1",
        pattern: "〜すべがない",
        meaning: "there's no way to",
        supported: true,
        seq: ["~p:動詞&f:基本形", "T:すべがない|術がない|すべもない|術もない|すべはない"],
        tests: {
          match: ["連絡する【すべがない】。", "彼を助ける【術がない】。", "知る【すべもない】。"],
          miss: ["すべて終わった。"]
        }
      },
      "408": {
        level: "N1",
        pattern: "〜はさておき",
        meaning: "setting aside",
        supported: true,
        subsumes: ["1"],
        seq: ["T:はさておき|はさておいて|はさて置き"],
        tests: {
          match: ["冗談【はさておき】、本題に入ろう。", "値段【はさておき】、品質はいい。", "結果【はさておいて】、よく頑張った。"],
          miss: ["さて、始めよう。"]
        }
      },
      "409": {
        level: "N1",
        pattern: "〜を踏まえて",
        meaning: "based on / taking into account",
        supported: true,
        subsumes: ["3"],
        seq: ["T:を踏まえて|をふまえて|を踏まえ|を踏まえた"],
        tests: {
          match: ["調査結果【を踏まえて】、計画を立てる。", "前回の反省【をふまえて】、改善した。", "現状【を踏まえた】提案。"],
          miss: ["ブレーキを踏んだ。"]
        }
      },
      "410": {
        level: "N1",
        pattern: "〜放題",
        meaning: "as much as one likes / unchecked",
        supported: true,
        seq: ["~p:名詞|動詞|助動詞", "s:放題|ほうだい"],
        tests: {
          match: ["食べ【放題】の店。", "言いたい【放題】言う。", "庭は荒れ【放題】だ。"],
          miss: ["問題を解く。"]
        }
      },
      "411": {
        level: "N5",
        pattern: "〜の (sentence-final)",
        meaning: "sentence-final の: soft question / explanation (casual)",
        supported: true,
        weak: true,
        seq: ["~$PRED", "s:の&p:助詞,終助詞"],
        tests: {
          match: ["どうした【の】？", "明日は行かない【の】？", "もう帰る【の】。"],
          miss: ["私の本です。", "歌うのが好きだ。"]
        }
      },
      "412": {
        level: "N5",
        pattern: "〜と (quotation)",
        meaning: 'quotation marker: "…" と (said / thought / replied)',
        supported: true,
        weak: true,
        seq: ["~$PRED || p:記号,括弧閉 || p:感動詞", "s:と&p:助詞,格助詞,引用"],
        tests: {
          match: ["「はい」【と】返事した。", "「行こう」【と】誘った。", "彼は来る【と】答えた。"],
          miss: ["友達と映画を見た。", "春になると暖かくなる。"]
        }
      },
      "413": {
        level: "N5",
        pattern: "〜ので",
        meaning: "because / so (softer, objective)",
        seq: ["~$PRED", "s:ので|んで&p:助詞,接続助詞"],
        supported: true,
        tests: {
          match: ["雨が降っている【ので】、出かけません。", "時間がない【ので】、タクシーで行きます。", "静かな【ので】、よく眠れた。", "眠かった【んで】、先に寝た。"],
          miss: ["雨が降っているから、出かけません。", "食べるのに時間がかかる。"]
        }
      },
      "414": {
        level: "N5",
        pattern: "あまり〜ない / 全然〜ない",
        meaning: "not very / not at all",
        seq: ["s:あまり|あんまり|全然|ぜんぜん&p:副詞", "?!s:に", "gap:6", "$NAI"],
        supported: true,
        tests: {
          match: ["【あまり】好きじゃ【ない】。", "【全然】分から【ない】。", "この映画は【あまり】面白く【なかっ】た。", "昨日は【全然】寝られ【ません】でした。"],
          miss: ["全然大丈夫です。", "あまりに暑くて、外に出られない。", "とても好きです。"]
        }
      },
      "415": {
        level: "N5",
        pattern: "一度も / 一つも / 誰一人〜ない",
        meaning: "not even once / not a single one",
        subsumes: ["8"],
        alts: [
          ["s:一|1|１&p:名詞,数", "p:名詞,接尾,助数詞", "s:も&p:助詞", "gap:6", "$NAI"],
          ["s:一つ|ひとつ|一人|ひとり|一度|一回&p:名詞", "s:も&p:助詞", "gap:6", "$NAI"],
          ["s:誰|だれ|何|なに&p:名詞", "s:一&p:名詞,数", "p:名詞,接尾", "s:も&p:助詞?", "gap:6", "$NAI"],
          ["s:何一つ|誰一人", "s:も&p:助詞?", "gap:6", "$NAI"]
        ],
        supported: true,
        tests: {
          match: ["【一度も】行ったことが【ない】。", "【一つも】分から【ない】。", "【誰一人】来【なかっ】た。", "【何一つ】覚えてい【ない】。", "【一日も】休み【ません】でした。"],
          miss: ["一度行ったことがある。", "誰も来なかった。"]
        }
      },
      "416": {
        level: "N4",
        pattern: "〜てやる",
        meaning: "do for (someone lower) / I'll show you",
        subsumes: ["28"],
        seq: ["~p:動詞", "$TE", "b:やる&p:動詞,非自立"],
        supported: true,
        tests: {
          match: ["弟に宿題を手伝っ【てやっ】た。", "毎朝、犬を散歩に連れていっ【てやる】。", "絶対に勝っ【てやる】！", "子どもに本を読ん【でやろ】う。"],
          miss: ["毎朝、犬に餌をやる。", "弟に宿題を手伝ってあげた。"]
        }
      },
      "417": {
        level: "N4",
        pattern: "〜てさしあげる",
        meaning: "do for (someone above you), humble",
        subsumes: ["28"],
        seq: ["~p:動詞", "$TE", "b:さしあげる|差し上げる|差しあげる&p:動詞"],
        supported: true,
        tests: {
          match: ["先生に駅までの道を教え【てさしあげ】た。", "お客様を駅まで送っ【て差し上げ】ます。", "お荷物をお持ちし【てさしあげ】ましょうか。"],
          miss: ["先生にお土産を差し上げた。", "先生に道を教えてあげた。"]
        }
      },
      "418": {
        level: "N4",
        pattern: "〜気がする / 〜音・におい・味がする",
        meaning: "have a feeling / there's a sound, smell, taste",
        subsumes: ["2", "53"],
        seq: ["s:気|音|おと|におい|匂い|臭い|味|声|感じ|寒気|吐き気&p:名詞", "s:が&p:助詞", "b:する&p:動詞"],
        supported: true,
        tests: {
          match: ["明日は雨が降るような【気がする】。", "隣の部屋から変な【音がし】た。", "いい【においがし】ますね。", "このスープは少し甘い【味がする】。", "彼は来ない【気がし】たんだ。"],
          miss: ["気がつかなかった。", "音を出さないでください。", "料理をする。"]
        }
      },
      "419": {
        level: "N4",
        pattern: "ございます / でございます",
        meaning: "very polite ある / です",
        seq: ["s:で&p:助動詞?", "b:ござる&p:助動詞|動詞", "b:ます"],
        supported: true,
        tests: {
          match: ["お手洗いはあちら【でございます】。", "こちらに資料が【ございます】。", "申し訳【ございませ】ん。", "何かご質問は【ございませ】んか。"],
          miss: ["トイレはあちらです。", "ありがとう。"]
        }
      },
      "420": {
        level: "N4",
        pattern: "〜ということ",
        meaning: "the fact that (nominaliser)",
        subsumes: ["116", "118", "119"],
        alts: [
          ["s:という|って&p:助詞", "s:こと&p:名詞,非自立"],
          ["s:と&p:助詞,格助詞,引用", "s:いう|言う&f:基本形", "s:こと&p:名詞,非自立"]
        ],
        supported: true,
        tests: {
          match: ["彼が結婚した【ということ】を知らなかった。", "彼が来る【ということ】を忘れていた。", "明日休む【ということ】は、もう伝えた。", "日本語が難しい【ってこと】は分かってる。"],
          miss: ["田中という人が来た。", "彼はそう言った。"]
        }
      },
      "421": {
        level: "N4",
        pattern: "〜に見える / 〜ように見える",
        meaning: "looks (like)",
        subsumes: ["4", "99", "105", "103"],
        unlessSentence: "目に見え",
        alts: [
          ["p:形容詞&f:連用", "b:見える&p:動詞"],
          ["~p:名詞|記号", "s:に&p:助詞", "b:見える&p:動詞"],
          ["s:よう|そう&p:名詞", "s:に", "b:見える&p:動詞"]
        ],
        supported: true,
        tests: {
          match: ["彼女は怒っている【ように見える】。", "彼は年より【若く見える】。", "この絵は写真【に見える】。", "簡単【そうに見える】が、難しい。", "元気【そうに見え】た。"],
          miss: ["窓から海が見える。", "目に見える効果があった。", "彼は若い。"]
        }
      },
      "422": {
        level: "N4",
        pattern: "Sentence-final なあ / かい / ぞ / さ / わ",
        meaning: "spoken endings: musing, friendly question, emphasis, breezy, soft",
        weak: true,
        alts: [
          ["?<!p:動詞", "?<!s:か", "s:な|なあ|なぁ&p:助詞,終助詞", "?!p:名詞|動詞|形容詞|助動詞|助詞,格助詞|助詞,係助詞|助詞,接続助詞"],
          ["s:かい|だい|ぞ|ぜ|わ&p:助詞,終助詞", "?!p:名詞|動詞|形容詞|助動詞|助詞,格助詞|助詞,係助詞|助詞,接続助詞"],
          ["s:さ&p:助詞,終助詞", "?!p:名詞|動詞|形容詞|助動詞|助詞,格助詞|助詞,係助詞|助詞,接続助詞"]
        ],
        supported: true,
        tests: {
          match: ["いい天気だ【なあ】。", "元気【かい】？", "行く【ぞ】！", "まあ、なんとかなる【さ】。", "そんなの、知らない【わ】。"],
          miss: ["いい天気だね。", "行くな！", "明日は晴れるかな。"]
        }
      },
      "423": {
        level: "N3",
        pattern: "〜ずに済む / 〜で済む / 〜なくて済む",
        meaning: "get away with (not) doing / X is enough",
        subsumes: ["125", "58", "28", "6"],
        alts: [
          ["~p:動詞", "s:ず&p:助動詞", "s:に", "b:済む|すむ&p:動詞"],
          ["~p:動詞", "s:なく&p:助動詞", "s:て", "b:済む|すむ&p:動詞"],
          ["~p:名詞", "s:で&p:助詞", "b:済む|すむ&p:動詞"]
        ],
        supported: true,
        tests: {
          match: ["払わ【ずに済ん】だ。", "電話【で済む】話だ。", "行か【なくて済ん】でよかった。", "傘を買わ【ずに済み】ました。"],
          miss: ["宿題が済んだ。", "何も食べずに出かけた。"]
        }
      },
      "424": {
        level: "N3",
        pattern: "〜というより",
        meaning: "rather than / more than",
        subsumes: ["118", "116", "46"],
        alts: [
          ["s:と&p:助詞,格助詞,引用", "b:いう|言う", "s:より&p:助詞"],
          ["s:という&p:助詞", "s:より&p:助詞"]
        ],
        supported: true,
        tests: {
          match: ["彼は先生【というより】友達だ。", "今日は暑い【というより】、もう痛い。", "寝ていた【というより】、気を失っていた。", "これは料理【というより】実験だね。"],
          miss: ["彼は先生より若い。", "彼は先生と言った。"]
        }
      },
      "425": {
        level: "N3",
        pattern: "〜際(に)",
        meaning: "on the occasion of / when (formal)",
        alts: [
          ["~$PRED", "s:際&p:名詞", "s:に|は|には?"],
          ["~p:名詞", "s:の&p:助詞,連体化", "s:際&p:名詞", "s:に|は|には?"]
        ],
        supported: true,
        tests: {
          match: ["お帰り【の際は】、忘れ物にご注意ください。", "日本に来た【際に】、彼に会った。", "出張【の際は】、領収書をもらってください。", "入室する【際】、ノックしてください。"],
          miss: ["帰るときに、電話してください。", "窓際の席に座った。"]
        }
      },
      "426": {
        level: "N3",
        pattern: "〜かわりに",
        meaning: "instead of / in exchange for",
        alts: [
          ["~$PRED", "s:かわり|代わり|替わり&p:名詞", "s:に&p:助詞"],
          ["~p:名詞", "s:の&p:助詞,連体化", "s:かわり|代わり|替わり&p:名詞", "s:に&p:助詞"],
          ["?<!p:名詞|助詞|動詞|助動詞", "s:かわり|代わり|替わり&p:名詞", "s:に&p:助詞", "?=p:記号"]
        ],
        supported: true,
        tests: {
          match: ["私【のかわりに】、兄が行きます。", "英語を教える【かわりに】、日本語を教えてもらった。", "この町は不便な【かわりに】、静かだ。", "肉【の代わりに】、豆腐を使った。"],
          miss: ["信号が青に変わった。", "代わりの人を探す。"]
        }
      },
      "427": {
        level: "N3",
        pattern: "〜たて",
        meaning: "freshly (done), just made",
        alts: [
          ["~p:動詞&f:連用 || p:名詞", "s:たて|立て|したて&p:名詞,接尾", "s:の|だ|です|で?"],
          [
            "X:^[ぁ-ん一-龯]+たて$&p:名詞&!s:たて",
            "s:の|だ|です|で?"
          ]
        ],
        supported: true,
        tests: {
          match: ["焼き【たての】パンはおいしい。", "入社【したての】頃は大変だった。", "このペンキは【塗りたてだ】。", "とれ【たての】野菜を買った。"],
          miss: ["パンを焼いた。", "新しいパンを買った。"]
        }
      },
      "428": {
        level: "N3",
        pattern: "〜おきに / 〜ごとに",
        meaning: "every other / every (each)",
        seq: ["~p:名詞", "s:おき|置き|ごと|毎&p:名詞,接尾", "s:に|の|は"],
        supported: true,
        tests: {
          match: ["一日【おきに】ジムに行く。", "バスは三十分【ごとに】来る。", "駅【ごとに】止まる電車です。", "二週間【おきの】会議。"],
          miss: ["毎日ジムに行く。", "朝早く起きた。"]
        }
      },
      "429": {
        level: "N3",
        pattern: "〜ぶり",
        meaning: "first time in (time) / manner of",
        alts: [
          ["~p:名詞|動詞&f:連用", "s:ぶり|振り&p:名詞,接尾"],
          ["~p:名詞", "s:ぶり|振り&p:名詞,接尾"],
          ["X:.+(ぶり|振り)$&p:名詞&!s:身振り|素振り|手振り|羽振り|身ぶり|手ぶり"]
        ],
        supported: true,
        tests: {
          match: ["三年【ぶり】に友達に会った。", "彼の【話しぶり】はおもしろい。", "【久しぶり】だね。", "十年【ぶり】の雪だ。"],
          miss: ["三年前に友達に会った。", "手を振りながら歩いた。"]
        }
      },
      "430": {
        level: "N3",
        pattern: "どんなに / いくら〜ても",
        meaning: "no matter how (much)",
        subsumes: ["124", "28", "8"],
        alts: [
          ["s:どんなに|いくら|どれだけ|どれほど&p:副詞", "gap:8", "s:て|で&p:助詞,接続助詞", "s:も&p:助詞"],
          ["s:どんなに|いくら|どれだけ|どれほど&p:副詞", "gap:8", "s:たって|だって|でも"]
        ],
        supported: true,
        tests: {
          match: ["【どんなに】頑張っ【ても】無理だ。", "【いくら】食べ【ても】太らない。", "【いくら】呼ん【でも】、返事がなかった。", "【どんなに】高く【たって】買うよ。"],
          miss: ["このりんごはいくらですか。", "頑張っても無理だ。"]
        }
      },
      "431": {
        level: "N3",
        pattern: "たとえ〜ても",
        meaning: "even if (hypothetical)",
        subsumes: ["124", "28", "8"],
        alts: [
          ["s:たとえ|たとい|仮令&p:副詞", "gap:8", "s:て|で&p:助詞,接続助詞", "s:も&p:助詞"],
          ["s:たとえ|たとい|仮令&p:副詞", "gap:8", "s:でも|たって|だって"]
        ],
        supported: true,
        tests: {
          match: ["【たとえ】雨【でも】行く。", "【たとえ】反対され【ても】、やめない。", "【たとえ】失敗し【ても】、後悔はしない。", "【たとえ】嫌【でも】、やるしかない。"],
          miss: ["雨でも行く。", "たとえば、りんごが好きです。"]
        }
      },
      "432": {
        level: "N3",
        pattern: "Compound verbs: 〜合う / 〜込む / 〜直す / 〜通す / 〜上げる",
        meaning: "each other / into, deeply / redo / to the end / up, finish",
        alts: [
          ["p:動詞&f:連用", "b:合う|込む|直す|通す|上げる&p:動詞"],
          [
            "X:^[一-龯々]+[いきしちひみりぎじびえけせてねめれげべ](合う|込む|直す|通す|上げる)$&p:動詞&!b:申し上げる|差し上げる|付き合う|間に合う"
          ]
        ],
        supported: true,
        tests: {
          match: ["みんなで【話し合っ】た。", "作文を【書き直し】た。", "最後まで【やり通す】。", "部屋に【飛び込ん】だ。", "一晩でレポートを【書き上げ】た。"],
          miss: ["みんなで話した。", "電車に間に合った。", "その服、よく似合うね。"]
        }
      },
      "433": {
        level: "N3",
        pattern: "できるだけ",
        meaning: "as much as possible",
        subsumes: ["67"],
        alts: [
          ["s:できるだけ|出来るだけ"],
          ["s:できる|出来る&f:基本形", "s:だけ&p:助詞", "?=p:形容詞|副詞|名詞|動詞|記号|助詞,連体化"]
        ],
        supported: true,
        tests: {
          match: ["【できるだけ】早く来て。", "【できるだけ】野菜を食べるようにしている。", "【出来るだけ】のことはした。", "【できるだけ】、ゆっくり話してください。"],
          miss: ["日本語ができる。", "一つだけ食べた。"]
        }
      },
      "434": {
        level: "N3",
        pattern: "〜んだって",
        meaning: "I hear that (casual)",
        subsumes: ["144", "119"],
        alts: [
          ["~p:動詞|形容詞|助動詞|名詞", "s:ん|の&p:助動詞|名詞", "s:だって", "?!p:名詞|動詞|形容詞|助動詞"],
          ["~p:動詞|形容詞|助動詞|名詞", "s:ん|の&p:助動詞|名詞", "s:だ&p:助動詞", "s:って"]
        ],
        supported: true,
        tests: {
          match: ["田中さん、結婚する【んだって】。", "明日は雨な【んだって】。", "あの店、閉まった【んだって】さ。", "彼、来ない【んだって】？"],
          miss: ["明日は雨だ。", "行くんだ。"]
        }
      },
      "435": {
        level: "N3",
        pattern: "〜てごらん",
        meaning: "try doing (said to a child / junior)",
        subsumes: ["28", "139"],
        seq: ["~p:動詞", "$TE", "s:ごらん|ご覧", "s:なさい?"],
        supported: true,
        tests: {
          match: ["空を見【てごらん】。", "ちょっと食べ【てごらん】。", "自分でやっ【てごらんなさい】。"],
          miss: ["ちょっと食べてみて。", "新聞をご覧ください。"]
        }
      },
      "436": {
        level: "N3",
        pattern: "〜的",
        meaning: "-ic / -al (noun → な-adjective)",
        seq: ["~p:名詞", "s:的&p:名詞,接尾", "s:な|に|だ|です?"],
        supported: true,
        tests: {
          match: ["この車は経済【的だ】。", "個人【的に】は反対です。", "基本【的な】問題", "具体【的に】説明してください。"],
          miss: ["経済の問題", "矢が的に当たった。"]
        }
      },
      "437": {
        level: "N3",
        pattern: "〜ても始まらない / 〜てもしょうがない",
        meaning: "it's no use doing",
        subsumes: ["124", "28"],
        seq: [
          "~$PRED",
          "$TE",
          "s:も&p:助詞",
          {
            alt: [
              [
                "b:始まる",
                {
                  alt: [
                    ["b:ない&p:助動詞|形容詞"],
                    ["s:ませ&b:ます", "s:ん"],
                    ["s:ず|ぬ|ん&p:助動詞"]
                  ]
                }
              ],
              ["s:しょうが|しよう", "b:ない"],
              ["s:仕方|しかた", "s:が&p:助詞?", "b:ない"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["今さら後悔し【ても始まらない】。", "心配し【てもしょうがない】。", "泣い【ても始まらない】よ。", "今さら言っ【ても仕方がない】。"],
          miss: ["泣いてもいいよ。", "心配でしょうがない。"]
        }
      },
      "438": {
        level: "N3",
        pattern: "〜と言えば / 〜というと",
        meaning: "speaking of / when you say X",
        subsumes: ["118", "93", "94", "92"],
        alts: [
          ["s:と&p:助詞,格助詞,引用", "s:言え|いえ&b:言う|いう", "s:ば"],
          ["~p:名詞", "s:と&p:助詞,格助詞,引用", "s:言う|いう&f:基本形", "s:と&p:助詞,接続助詞"],
          ["~p:名詞", "s:と&p:助詞,格助詞,引用", "s:言っ|いっ", "s:たら", "?!b:ない|ありゃ"]
        ],
        supported: true,
        tests: {
          match: ["夏【と言えば】、花火だ。", "京都【といえば】、お寺が有名だ。", "明日【というと】、日曜日ですか。", "日本料理【といったら】、やっぱりすしでしょ。"],
          miss: ["夏は花火をする。", "暑いといったらない。"]
        }
      },
      "439": {
        level: "N3",
        pattern: "〜といっても",
        meaning: "even though I say X (it's only…)",
        subsumes: ["118", "124", "28"],
        seq: ["s:と&p:助詞,格助詞,引用", "s:は&p:助詞?", "s:言っ|いっ&b:言う|いう", "s:て&p:助詞", "s:も&p:助詞"],
        supported: true,
        tests: {
          match: ["旅行【といっても】、一泊だけです。", "料理ができる【といっても】、簡単なものだけです。", "社長【と言っても】、社員は三人だけだ。", "寒い【とはいっても】、コートはいらない。"],
          miss: ["雨が降っても行きます。", "何度言っても聞かない。"]
        }
      },
      "440": {
        level: "N3",
        pattern: "〜とみえる",
        meaning: "it appears that (judging from the signs)",
        seq: ["~$PRED", "s:と&p:助詞,格助詞,引用", "b:みえる|見える&p:動詞"],
        supported: true,
        tests: {
          match: ["電気が消えている。もう寝た【とみえる】。", "彼はよほど疲れていた【とみえ】て、すぐに寝てしまった。", "この店は人気がある【とみえ】て、いつも人が並んでいる。"],
          miss: ["電気が消えている。もう寝たと思う。", "遠くに山が見える。"]
        }
      },
      "441": {
        level: "N3",
        pattern: "とても〜ない",
        meaning: "can't possibly",
        subsumes: ["25"],
        seq: [
          "s:とても|とうてい|到底&p:副詞",
          "gap:6",
          {
            alt: [
              ["b:ない&p:助動詞|形容詞"],
              ["s:ませ&b:ます", "s:ん"],
              ["s:ず|ぬ|ん&p:助動詞"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["こんなにたくさん、【とても】食べられ【ない】。", "【とても】一人ではでき【ません】。", "【到底】間に合わ【ない】。", "【とても】信じられ【なかっ】た。"],
          miss: ["とても食べたい。", "とてもおいしかった。"]
        }
      },
      "442": {
        level: "N3",
        pattern: "〜ている場合じゃない",
        meaning: "this is no time to (be doing)",
        subsumes: ["29", "145", "61", "28"],
        alts: [
          [
            "~p:動詞",
            "$TE",
            "b:いる&p:動詞,非自立",
            "s:場合&p:名詞",
            {
              alt: [
                ["s:じゃ|では"],
                ["s:で", "s:は"]
              ]
            },
            "b:ない|ある"
          ],
          [
            "~p:動詞",
            "b:てる|でる&p:動詞,非自立",
            "s:場合&p:名詞",
            {
              alt: [
                ["s:じゃ|では"],
                ["s:で", "s:は"]
              ]
            },
            "b:ない|ある"
          ]
        ],
        supported: true,
        tests: {
          match: ["寝【ている場合じゃない】。", "遊ん【でいる場合じゃない】。", "笑っ【てる場合じゃない】よ。", "人の心配をし【ている場合ではあり】ません。"],
          miss: ["寝ている場合は、起こさないでね。"]
        }
      },
      "443": {
        level: "N2",
        pattern: "〜ねばならない",
        meaning: "must (literary)",
        subsumes: ["93", "25"],
        seq: [
          "~p:動詞&f:未然",
          "s:ね&p:助動詞",
          "s:ば",
          "b:なる&p:動詞",
          {
            alt: [
              ["$NAI"],
              ["s:ぬ&p:助動詞"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["明日までに出さ【ねばならない】。", "約束は守ら【ねばならぬ】。", "私が行か【ねばなりません】。", "早く決め【ねばならなかっ】た。"],
          miss: ["明日までに出さなければならない。", "雨が降れば中止だ。"]
        }
      },
      "444": {
        level: "N2",
        pattern: "〜てはいられない / 〜てばかりはいられない",
        meaning: "can't afford to (keep) doing",
        subsumes: ["132", "133", "28", "129", "1", "25"],
        seq: ["~p:動詞", "$TE", "s:ばかり&p:助詞?", "s:は&p:助詞", "b:いる|居る&p:動詞", "b:られる|れる&p:動詞,接尾", "$NAI"],
        supported: true,
        tests: {
          match: ["のんびりし【てはいられない】。", "遊ん【でばかりはいられない】。", "泣い【てばかりはいられません】。", "もう待っ【てはいられなかっ】た。"],
          miss: ["のんびりしていられない。", "ここにはいられない。"]
        }
      },
      "445": {
        level: "N2",
        pattern: "〜よりほかない / 〜より仕方がない",
        meaning: "no choice but to",
        subsumes: ["46", "1", "4", "53", "25"],
        alts: [
          [
            "~p:動詞&f:基本形",
            "s:より&p:助詞",
            "s:ほか|他|外&p:名詞",
            "s:は|に|しか&p:助詞?",
            {
              alt: [
                ["b:ない&p:形容詞|助動詞"],
                ["s:あり", "s:ませ", "s:ん"]
              ]
            }
          ],
          [
            "~p:動詞&f:基本形",
            "s:より&p:助詞",
            "s:仕方|しかた&p:名詞",
            "s:が|は&p:助詞?",
            {
              alt: [
                ["b:ない&p:形容詞|助動詞"],
                ["s:あり", "s:ませ", "s:ん"]
              ]
            }
          ]
        ],
        supported: true,
        tests: {
          match: ["歩いて帰る【よりほかない】。", "謝る【より仕方がない】。", "ここは待つ【よりほかはありません】。", "やる【よりほかになかっ】た。"],
          miss: ["バスより歩くほうが早い。", "仕方がない。"]
        }
      },
      "446": {
        level: "N2",
        pattern: "〜抜く",
        meaning: "do (to the end / thoroughly)",
        alts: [
          ["p:動詞&f:連用", "b:抜く|ぬく&p:動詞,非自立"],
          [
            "X:^[一-龯々]+[いきしちにひみりぎじびえけせてねめれげべ]抜く$&p:動詞&!b:追い抜く|引き抜く|見抜く|勝ち抜く|生き抜く|書き抜く|打ち抜く"
          ]
        ],
        supported: true,
        tests: {
          match: ["最後まで【考え抜い】た。", "マラソンを【走り抜い】た。", "一度決めたら【やり抜く】。", "【悩み抜い】た末に決めた。"],
          miss: ["歯を抜いた。", "前の車を追い抜いた。"]
        }
      },
      "447": {
        level: "N2",
        pattern: "〜あまり(に)",
        meaning: "so much that (too much)",
        alts: [
          ["~p:名詞", "s:の&p:助詞,連体化", "s:あまり|余り&p:名詞", "s:に&p:助詞?"],
          ["~p:動詞|助動詞&f:基本形|体言接続", "s:あまり|余り&p:名詞|副詞", "s:に&p:助詞?"],
          ["~p:動詞|助動詞&f:基本形|体言接続", "s:あまりに|余りに&p:副詞"]
        ],
        supported: true,
        tests: {
          match: ["心配【のあまり】、眠れなかった。", "うれしさ【のあまり】、泣いてしまった。", "急ぐ【あまりに】、財布を忘れた。", "緊張する【あまり】、何も言えなかった。"],
          miss: ["あまり好きじゃない。", "あまりに暑い。"]
        }
      },
      "448": {
        level: "N2",
        pattern: "〜ものだから / 〜もので",
        meaning: "because (excuse)",
        subsumes: ["58", "35", "215", "218", "60"],
        alts: [
          ["~$PRED", "s:もの|もん&p:名詞", "b:だ|です&p:助動詞", "s:から&p:助詞"],
          ["~$PRED", "s:もの|もん&p:名詞", "s:で&p:助動詞", "?!s:は|も|しか"]
        ],
        supported: true,
        tests: {
          match: ["電車が遅れた【もので】、遅刻しました。", "道が混んでいた【ものだから】、遅くなった。", "知らなかった【もんだから】、失礼しました。", "あまりに暑い【ものですから】、窓を開けました。"],
          miss: ["子供はよく遊ぶものだ。", "これは私のものではない。"]
        }
      },
      "449": {
        level: "N2",
        pattern: "〜ことだから",
        meaning: "knowing (X), … (judging from their nature)",
        subsumes: ["35", "60", "9"],
        seq: ["~p:名詞", "s:の&p:助詞,連体化", "s:こと&p:名詞", "b:だ|です&p:助動詞", "s:から&p:助詞"],
        supported: true,
        tests: {
          match: ["彼【のことだから】、また遅れるだろう。", "まじめな田中さん【のことだから】、きっと大丈夫だ。", "あの人【のことですから】、心配いりません。"],
          miss: ["大事なことだから、よく聞いて。", "彼のことが好きだ。"]
        }
      },
      "450": {
        level: "N2",
        pattern: "〜だけあって / 〜だけに / 〜だけのことはある",
        meaning: "as you'd expect from",
        subsumes: ["67", "53", "4", "28", "9", "1"],
        alts: [
          ["~p:動詞|形容詞|助動詞|名詞", "s:だけ&p:助詞", "s:あっ&b:ある", "s:て"],
          ["~p:動詞|形容詞|助動詞", "s:だけ&p:助詞", "s:に&p:助詞", "?!s:は|しか|も"],
          ["~p:動詞|形容詞|助動詞|名詞", "s:だけ&p:助詞", "s:の&p:助詞", "s:こと&p:名詞", "s:は|も&p:助詞", "b:ある"]
        ],
        supported: true,
        tests: {
          match: ["プロ【だけあって】、上手だ。", "期待していた【だけに】、がっかりした。", "有名な【だけに】、人が多い。", "さすが高い【だけのことはある】。"],
          miss: ["一つだけ食べた。", "あなただけに教えます。"]
        }
      },
      "451": {
        level: "N2",
        pattern: "〜に限る",
        meaning: "nothing beats / X is best",
        subsumes: ["4"],
        alts: [
          ["~p:名詞|動詞|助動詞", "s:に&p:助詞", "b:限る&p:動詞&f:基本形", "?=p:記号|助詞,終助詞|助動詞"],
          ["~p:名詞|動詞|助動詞", "s:に&p:助詞", "s:限り&b:限る", "s:ます", "?=p:記号|助詞,終助詞"]
        ],
        supported: true,
        tests: {
          match: ["暑い日はビール【に限る】。", "疲れたときは寝る【に限る】。", "旅行は春【に限ります】ね。"],
          miss: ["この店に限って、休みだ。", "日本に限らず、どこでもそうだ。"]
        }
      },
      "452": {
        level: "N2",
        pattern: "〜とのことだ",
        meaning: "I heard that (formal)",
        subsumes: ["9", "60", "7"],
        seq: ["s:と&p:助詞", "s:の&p:助詞,連体化", "s:こと&p:名詞", "s:だ|です|で&p:助動詞"],
        supported: true,
        tests: {
          match: ["部長は今日休む【とのことです】。", "会議は中止【とのことだ】。", "明日は雨【とのことで】、遠足は延期になった。"],
          miss: ["友達とのことを話した。", "会議は中止だそうだ。"]
        }
      },
      "453": {
        level: "N2",
        pattern: "〜ということだ",
        meaning: "it means / I heard that",
        subsumes: ["420", "116", "118", "119", "60"],
        alts: [
          ["s:という|って&p:助詞", "s:こと&p:名詞,非自立", "b:だ|です&p:助動詞", "?!s:から|けど|が"],
          ["s:と&p:助詞,格助詞,引用", "s:いう|言う&f:基本形", "s:こと&p:名詞,非自立", "b:だ|です&p:助動詞", "?!s:から|けど|が"]
        ],
        supported: true,
        tests: {
          match: ["彼は来月退職する【ということだ】。", "明日は休みだ【ということです】。", "つまり、もう間に合わない【ということだ】ね。", "全部売れた【ってことだ】。"],
          miss: ["彼が結婚したということを知らなかった。"]
        }
      },
      "454": {
        level: "N2",
        pattern: "〜か〜ないかのうちに",
        meaning: "almost before / just as",
        subsumes: ["13", "25", "9", "4"],
        seq: ["~p:動詞", "s:か&p:助詞", "p:動詞", "$NAI", "s:か&p:助詞", "s:の&p:助詞", "s:うち|内&p:名詞", "s:に&p:助詞"],
        supported: true,
        tests: {
          match: ["電話が鳴る【か鳴らないかのうちに】、彼は出た。", "ベルが鳴る【か鳴らないかのうちに】、生徒は教室を出た。", "目が覚める【か覚めないかのうちに】、電話が来た。"],
          miss: ["行くか行かないか、まだ決めていない。"]
        }
      },
      "455": {
        level: "N2",
        pattern: "〜かと思うと / 〜かと思ったら",
        meaning: "no sooner had … than",
        subsumes: ["94", "92", "13", "7"],
        seq: [
          "~$PRED",
          "s:か&p:助詞",
          "s:と&p:助詞",
          "b:思う",
          {
            alt: [
              ["s:と&p:助詞,接続助詞"],
              ["s:たら"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["泣いた【かと思うと】、もう笑っている。", "雨がやんだ【かと思ったら】、また降ってきた。", "帰ってきた【かと思うと】、すぐ出かけた。"],
          miss: ["明日は雨かと思う。", "彼が来ると思う。"]
        }
      },
      "456": {
        level: "N2",
        pattern: "〜やら〜やら",
        meaning: "and … and (a chaotic list)",
        seq: ["~p:名詞|動詞|形容詞|助動詞", "s:やら&p:助詞", "gap:6", "s:やら&p:助詞"],
        supported: true,
        tests: {
          match: ["宿題【やら】バイト【やら】で忙しい。", "泣く【やら】笑う【やら】、大変だった。", "恥ずかしい【やら】悔しい【やら】で、顔が赤くなった。"],
          miss: ["何やら変な音がする。", "宿題とバイトで忙しい。"]
        }
      },
      "457": {
        level: "N2",
        pattern: "〜も〜ば〜も / 〜もあれば〜もある",
        meaning: "both … and / some … others",
        subsumes: ["8", "93", "53", "25"],
        alts: [
          ["s:も&p:助詞", "s:あれ|いれ&b:ある|いる", "s:ば&p:助詞,接続助詞", "gap:6", "s:も&p:助詞", "b:ある|いる&p:動詞"],
          ["s:も&p:助詞", "gap:3", "s:ば&p:助詞,接続助詞", "gap:6", "s:も&p:助詞"]
        ],
        supported: true,
        tests: {
          match: ["雨の日【もあれば】晴れの日【もある】。", "お金【も】なけれ【ば】時間【も】ない。", "彼は歌【も】歌え【ば】ダンス【も】する。", "好きな人【もいれば】嫌いな人【もいる】。"],
          miss: ["雨の日もある。", "お金があれば買う。"]
        }
      },
      "458": {
        level: "N2",
        pattern: "〜かいがある / 〜かいもなく",
        meaning: "worth the effort / in vain",
        subsumes: ["53", "2", "8"],
        alts: [
          ["~$PRED", "s:かい|甲斐&p:名詞", "s:が|も|は&p:助詞", "b:ある|ない"],
          ["~p:名詞", "s:の&p:助詞,連体化", "s:かい|甲斐&p:名詞", "s:が|も|は&p:助詞", "b:ある|ない"]
        ],
        supported: true,
        tests: {
          match: ["頑張った【かいがあっ】た。", "努力【のかいもなく】、負けてしまった。", "待った【かいがあり】ました。", "来た【かいがない】ね。"],
          miss: ["元気かい？", "頑張ったけど、だめだった。"]
        }
      },
      "459": {
        level: "N2",
        pattern: "〜ばかりだ",
        meaning: "keeps getting (more / worse)",
        subsumes: ["129", "60"],
        seq: [
          "~p:動詞&f:基本形",
          "s:ばかり&p:助詞",
          {
            alt: [
              ["b:だ|です&p:助動詞"],
              ["s:で&p:助動詞"],
              ["s:の&p:助詞"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["病状は悪くなる【ばかりだ】。", "物価は上がる【ばかりです】。", "借金は増える【ばかりで】、減らない。"],
          miss: ["肉ばかり食べている。", "今、着いたばかりだ。"]
        }
      },
      "460": {
        level: "N2",
        pattern: "〜だけましだ",
        meaning: "at least it's not worse",
        subsumes: ["67"],
        alts: [
          ["s:だけ&p:助詞", "s:まし|マシ&p:名詞|形容詞", "s:だ|です|な|か&p:助動詞|助詞?"],
          ["s:だけ&p:助詞", "s:まし|マシ&b:ます", "s:だ|です|な&p:助動詞?"]
        ],
        supported: true,
        tests: {
          match: ["けががなかった【だけましだ】。", "雨が降らない【だけましです】。", "仕事がある【だけマシだ】よ。"],
          miss: ["一つだけ食べた。", "こっちのほうがましだ。"]
        }
      },
      "461": {
        level: "N2",
        pattern: "〜だって",
        meaning: "even (X) / because (casual)",
        alts: [
          ["~p:名詞&!s:ん|の", "s:だって&p:助詞,副助詞", "?!p:記号|助詞,終助詞"],
          ["s:だって&p:接続詞"]
        ],
        supported: true,
        tests: {
          match: ["そんなこと、子供【だって】分かる。", "【だって】、時間がなかったんだもん。", "先生【だって】間違えることはある。", "一度【だって】休んだことはない。"],
          miss: ["子供でも分かる。", "明日は休みだって。"]
        }
      },
      "462": {
        level: "N2",
        pattern: "〜ふうに",
        meaning: "in such a way / like this",
        alts: [
          ["~p:連体詞|動詞|助動詞", "s:ふう|風&p:名詞", "s:に|な|だ|です&p:助詞|助動詞"]
        ],
        supported: true,
        tests: {
          match: ["こんな【ふうに】書いてください。", "そういう【ふうに】言わないで。", "どんな【風に】作るんですか。", "そんな【ふうな】人じゃない。"],
          miss: ["風が強い。", "日本風の家。"]
        }
      },
      "463": {
        level: "N2",
        pattern: "〜上（じょう）",
        meaning: "from the standpoint of / in terms of",
        seq: ["~p:名詞&!p:名詞,代名詞|名詞,数", "s:上&p:名詞,接尾", "?=p:助詞|記号|形容詞|動詞|名詞"],
        supported: true,
        tests: {
          match: ["教育【上】よくない。", "健康【上】の理由で休みます。", "法律【上】は問題がない。", "仕事【上】、英語を使う。"],
          miss: ["机の上に本がある。", "三年以上かかった。"]
        }
      },
      "464": {
        level: "N2",
        pattern: "〜て当然だ / 〜のも当然だ",
        meaning: "no wonder / naturally",
        subsumes: ["28", "8", "60", "124"],
        alts: [
          ["~p:動詞|形容詞|助動詞", "$TE", "s:も&p:助詞?", "s:当然|当たり前"],
          ["~$PRED", "s:の&p:名詞", "s:も&p:助詞", "s:当然|当たり前"]
        ],
        supported: true,
        tests: {
          match: ["あんなに練習したのだから、勝っ【て当然】だ。", "彼が怒る【のも当然】だ。", "毎日遅刻すれば、怒られ【て当たり前】です。", "一晩中起きていたなら、眠い【のも当然】だよ。"],
          miss: ["当然、行きます。", "彼が怒った。"]
        }
      },
      "465": {
        level: "N2",
        pattern: "〜なくもない / 〜ないでもない",
        meaning: "not entirely un- / could (if pressed)",
        subsumes: ["8", "25", "124"],
        alts: [
          ["~p:動詞|形容詞|助動詞", "s:なく&p:助動詞|形容詞", "s:も&p:助詞", "b:ない"],
          ["~p:動詞|助動詞", "s:ない&p:助動詞", "s:で&p:助詞|助動詞", "s:も&p:助詞", "b:ない"],
          ["~p:動詞|助動詞", "s:ない&p:助動詞", "s:でも&p:助詞", "b:ない"]
        ],
        supported: true,
        tests: {
          match: ["その気持ちは分から【なくもない】。", "行け【なくもない】けど、ちょっと遠い。", "言いたいことは分から【ないでもない】。"],
          miss: ["その気持ちは分からない。", "何もない。"]
        }
      },
      "466": {
        level: "N2",
        pattern: "〜にて",
        meaning: "at / by (formal で)",
        seq: ["s:にて&p:助詞"],
        supported: true,
        tests: {
          match: ["会議は本社【にて】行います。", "結果はメール【にて】お知らせします。", "本日をもちまして、当店【にて】販売を終了いたしました。"],
          miss: ["会議は本社で行います。"]
        }
      },
      "467": {
        level: "N2",
        pattern: "〜のみ / 〜のみならず / ひとり・ただ〜のみ",
        meaning: "only / not only (formal)",
        subsumes: ["125", "25"],
        alts: [
          ["s:ひとり|ただ|唯&p:副詞|名詞", "gap:6", "s:のみ&p:助詞", "s:なら&b:なる?", "s:ず&p:助動詞?"],
          ["s:のみ&p:助詞", "s:なら&b:なる", "s:ず&p:助動詞"],
          ["s:のみ&p:助詞"]
        ],
        supported: true,
        tests: {
          match: ["日本【のみならず】、世界でも有名だ。", "会員【のみ】入場できます。", "ただ待つ【のみ】だ。", "これは【ひとり】日本【のみ】の問題ではない。"],
          miss: ["お酒を飲みに行った。", "会員だけ入場できます。"]
        }
      },
      "468": {
        level: "N2",
        pattern: "〜ぬ (classical negative)",
        meaning: "not (literary ない: 知らぬ間に, 思わぬ)",
        seq: ["~p:動詞&f:未然", "s:ぬ&p:助動詞", "?!s:か"],
        supported: true,
        tests: {
          match: ["知ら【ぬ】間に眠っていた。", "思わ【ぬ】事故が起きた。", "彼は何も言わ【ぬ】まま去った。", "言わ【ぬ】が花だ。"],
          miss: ["知らない間に眠っていた。", "雨が降らずに済んだ。"]
        }
      },
      "469": {
        level: "N2",
        pattern: "〜てでも",
        meaning: "even if I have to (do X)",
        subsumes: ["28"],
        seq: ["~p:動詞", "s:て&p:助詞,接続助詞", "s:でも&p:助詞"],
        supported: true,
        tests: {
          match: ["借金し【てでも】、家を買いたい。", "徹夜し【てでも】終わらせる。", "頭を下げ【てでも】頼むつもりだ。"],
          miss: ["お茶でも飲もう。", "雨が降っても行く。"]
        }
      },
      "470": {
        level: "N2",
        pattern: "〜ていては / 〜ては〜ては",
        meaning: "if you keep doing / repeatedly",
        subsumes: ["29", "28", "1"],
        alts: [
          ["~p:動詞", "$TE", "s:い&b:いる&p:動詞,非自立", "s:て&p:助詞", "s:は&p:助詞"],
          ["~p:動詞", "$TE", "s:は&p:助詞", "gap:4", "$TE", "s:は&p:助詞"]
        ],
        supported: true,
        tests: {
          match: ["そんなに寝【ていては】、体に悪い。", "文句ばかり言っ【ていては】、何も変わらない。", "食べ【ては】寝、食べ【ては】寝の毎日だ。", "書い【ては】消し、書い【ては】消した。"],
          miss: ["寝ていて、電話に出なかった。", "ここで食べてはいけない。"]
        }
      },
      "471": {
        level: "N2",
        pattern: "〜と同時に",
        meaning: "at the same time as",
        subsumes: ["94", "7"],
        alts: [
          ["s:と&p:助詞", "s:同時&p:名詞", "s:に|の&p:助詞?"],
          ["s:と&p:助詞", "s:同時に"]
        ],
        supported: true,
        tests: {
          match: ["ベルが鳴る【と同時に】、走り出した。", "卒業【と同時に】結婚した。", "彼は歌手である【と同時に】、俳優でもある。"],
          miss: ["二人は同時に着いた。", "ベルが鳴ると、走り出した。"]
        }
      },
      "472": {
        level: "N2",
        pattern: "〜というものだ / 〜というものではない",
        meaning: "that's what X is / it doesn't follow that",
        subsumes: ["116", "118", "215", "60", "61"],
        alts: [
          [
            "s:という&p:助詞",
            "s:もの|もん&p:名詞",
            {
              alt: [
                ["s:で|じゃ", "s:は&p:助詞?", "b:ない|ある"],
                ["s:だ|です|だっ|でし&p:助動詞"]
              ]
            }
          ],
          [
            "s:と&p:助詞,格助詞,引用",
            "s:いう|言う&f:基本形",
            "s:もの|もん&p:名詞",
            {
              alt: [
                ["s:で|じゃ", "s:は&p:助詞?", "b:ない|ある"],
                ["s:だ|です|だっ|でし&p:助動詞"]
              ]
            }
          ]
        ],
        supported: true,
        tests: {
          match: ["それが人生【というものだ】。", "高ければいい【というものではない】。", "約束を守るのが友達【というものです】。", "急げばいい【というもんじゃない】。"],
          miss: ["ドリアンという果物を食べた。", "これは私のものだ。"]
        }
      },
      "473": {
        level: "N2",
        pattern: "〜ところを見ると",
        meaning: "judging from (what I see)",
        subsumes: ["94", "3", "93"],
        seq: ["~$PRED", "s:ところ|所&p:名詞", "s:を&p:助詞", "s:見る|みる|見れ|みれ", "s:と|ば&p:助詞"],
        supported: true,
        tests: {
          match: ["笑っている【ところを見ると】、合格したらしい。", "返事がない【ところを見ると】、怒っているのだろう。", "何も言わない【ところを見ると】、知っているようだ。"],
          miss: ["彼が走っているところを見た。", "テレビを見ると眠くなる。"]
        }
      },
      "474": {
        level: "N2",
        pattern: "〜ようではないか",
        meaning: "let's (call to action)",
        subsumes: ["79", "61", "187", "13", "1"],
        seq: [
          "~p:動詞&f:未然",
          "s:う|よう&p:助動詞",
          {
            alt: [
              ["s:で", "s:は"],
              ["s:じゃ"]
            ]
          },
          {
            alt: [
              ["s:ない"],
              ["s:あり", "s:ませ", "s:ん"]
            ]
          },
          "s:か"
        ],
        supported: true,
        tests: {
          match: ["みんなで頑張ろ【うではないか】。", "もう一度やってみよ【うじゃないか】。", "一緒に戦お【うではありませんか】。"],
          miss: ["みんなで頑張ろう。", "これはペンではないか。"]
        }
      },
      "475": {
        level: "N2",
        pattern: "〜ことだし",
        meaning: "since (among other reasons)",
        subsumes: ["143", "111", "60"],
        seq: ["~$PRED", "s:こと&p:名詞", "s:だ|です&p:助動詞", "s:し&p:助詞"],
        supported: true,
        tests: {
          match: ["天気もいい【ことだし】、散歩しよう。", "みんな集まった【ことだし】、始めましょう。", "雨もやんだ【ことだし】、出かけようか。"],
          miss: ["天気もいいし、散歩しよう。", "大事なことだ。"]
        }
      },
      "476": {
        level: "N2",
        pattern: "お / ご〜いただく",
        meaning: "receive the favour of (humble)",
        alts: [
          ["s:お|ご&p:接頭詞", "~p:名詞|動詞", "b:いただく|頂く|いただける|頂ける&p:動詞"],
          [
            "x:^[おご].+&p:名詞",
            "b:いただく|頂く|いただける|頂ける&p:動詞"
          ]
        ],
        supported: true,
        tests: {
          match: ["【ご】利用【いただけ】ます。", "【ご】来店【いただき】、ありがとうございます。", "【お待ちいただけ】ますか。", "先生に【お越しいただい】た。"],
          miss: ["ケーキをいただいた。", "ご飯を食べた。"]
        }
      },
      "477": {
        level: "N2",
        pattern: "〜にしたら / 〜にすれば",
        meaning: "from X's point of view",
        subsumes: ["92", "93", "4", "80"],
        alts: [
          ["~p:名詞", "s:に&p:助詞", "s:し&b:する", "s:たら"],
          ["~p:名詞", "s:に&p:助詞", "s:すれ&b:する", "s:ば"],
          ["~p:名詞", "s:に&p:助詞", "s:し&b:する", "s:て", "s:みれ|見れ", "s:ば"]
        ],
        supported: true,
        tests: {
          match: ["親【にしたら】、心配なのは当然だ。", "子供【にすれば】、遊びたいのは当たり前だ。", "彼【にしてみれば】、迷惑な話だ。"],
          miss: ["親に話したら、怒られた。", "雨が降れば中止だ。"]
        }
      },
      "478": {
        level: "N2",
        pattern: "〜あげく",
        meaning: "in the end, after all that (bad result)",
        alts: [
          ["~p:動詞", "s:た|だ&p:助動詞", "s:あげく|挙句|挙げ句&p:名詞", "s:に|の&p:助詞?"],
          ["~p:名詞", "s:の&p:助詞,連体化", "s:あげく|挙句|挙げ句&p:名詞", "s:に|の&p:助詞?"]
        ],
        supported: true,
        tests: {
          match: ["迷っ【たあげく】、何も買わなかった。", "さんざん待たされ【たあげくに】、断られた。", "長い議論【のあげく】、計画は中止になった。"],
          miss: ["迷ったけど、何も買わなかった。"]
        }
      },
      "479": {
        level: "N2",
        pattern: "〜末(に)",
        meaning: "after (a long process)",
        alts: [
          ["~p:動詞", "s:た|だ&p:助動詞", "s:末&p:名詞", "s:に|の&p:助詞?"],
          ["~p:名詞,サ変接続", "s:の&p:助詞,連体化", "s:末&p:名詞", "s:に|の&p:助詞?"]
        ],
        supported: true,
        tests: {
          match: ["悩ん【だ末に】、会社を辞めた。", "話し合い【の末】、合意した。", "長い交渉【の末に】、契約が決まった。", "考え【た末の】結論だ。"],
          miss: ["今月の末に引っ越す。", "週末に会おう。"]
        }
      },
      "480": {
        level: "N1",
        pattern: "〜だの〜だの",
        meaning: "and … and (complaining list)",
        seq: ["~p:名詞|動詞|形容詞|助動詞", "T:だの", "gap:6", "T:だの"],
        supported: true,
        tests: {
          match: ["高い【だの】遠い【だの】、文句ばかり言う。", "会議【だの】出張【だの】、毎日忙しい。", "寒い【だの】眠い【だの】と言って、何もしない。"],
          miss: ["宿題やテストで忙しい。", "高いし遠い。"]
        }
      },
      "481": {
        level: "N1",
        pattern: "〜たが最後 / 〜たら最後",
        meaning: "once X happens, it's all over",
        subsumes: ["36", "92"],
        alts: [
          ["~p:動詞", "s:た|だ&p:助動詞", "s:が&p:助詞,接続助詞", "s:最後&p:名詞"],
          ["~p:動詞", "s:たら|だら&p:助動詞", "s:最後&p:名詞"]
        ],
        supported: true,
        tests: {
          match: ["彼に話し【たが最後】、みんなに知られてしまう。", "あの店に入っ【たら最後】、何か買ってしまう。", "一度寝【たら最後】、朝まで起きない。"],
          miss: ["最後に彼に話した。", "話したが、最後まで聞いてくれなかった。"]
        }
      },
      "482": {
        level: "N1",
        pattern: "〜ならまだしも",
        meaning: "X would be one thing, but",
        subsumes: ["95"],
        seq: ["s:なら&p:助動詞|助詞", "s:まだしも"],
        supported: true,
        tests: {
          match: ["子供【ならまだしも】、大人がそんなことをするなんて。", "一度【ならまだしも】、三回も遅刻した。", "冗談【ならまだしも】、本気で言っている。"],
          miss: ["子供なら、仕方がない。", "まだ子供だ。"]
        }
      },
      "483": {
        level: "N1",
        pattern: "〜ゆえ(に) / 〜ゆえの",
        meaning: "because of (formal)",
        alts: [
          ["~p:名詞|動詞|形容詞|助動詞|助詞,連体化", "s:ゆえ|故&p:名詞", "s:に|の|、&p:助詞|記号?"],
          ["~p:動詞|形容詞|助動詞", "s:が&p:助詞", "s:ゆえに|故に"]
        ],
        supported: true,
        tests: {
          match: ["貧しさ【ゆえに】、学校に行けなかった。", "若さ【ゆえの】失敗だ。", "雨の【ゆえに】、試合は中止された。", "愛する【がゆえに】、別れを選んだ。"],
          miss: ["故郷に帰った。", "雨のために、中止された。"]
        }
      },
      "484": {
        level: "N1",
        pattern: "〜始末だ",
        meaning: "and it ended up like this (bad result)",
        seq: ["~$PRED", "s:始末&p:名詞", "s:だ|です|で|に&p:助動詞|助詞?"],
        supported: true,
        tests: {
          match: ["遊んでばかりいて、ついに留年する【始末だ】。", "文句を言ったうえに、物を投げる【始末です】。", "借金を重ねて、家まで売る【始末】だった。"],
          miss: ["ごみの始末をする。", "後始末が大変だ。"]
        }
      },
      "485": {
        level: "N1",
        pattern: "〜ずとも",
        meaning: "even without (doing)",
        subsumes: ["125"],
        seq: ["~p:動詞&f:未然", "T:ずとも"],
        supported: true,
        tests: {
          match: ["言わ【ずとも】分かる。", "急が【ずとも】間に合う。", "説明せ【ずとも】、彼は理解した。"],
          miss: ["言わずに帰った。", "二人とも来た。"]
        }
      },
      "486": {
        level: "N1",
        pattern: "〜つ〜つ",
        meaning: "by turns / back and forth (持ちつ持たれつ)",
        seq: ["~p:動詞&f:連用", "s:つ&p:助動詞", "p:動詞", "p:動詞,接尾?", "s:つ&p:助動詞"],
        supported: true,
        tests: {
          match: ["近所の人とは持ち【つ持たれつ】の関係だ。", "抜き【つ抜かれつ】のいい試合だった。", "行き【つ戻りつ】しながら考えた。"],
          miss: ["持って帰った。", "一つずつ数えた。"]
        }
      },
      "487": {
        level: "N1",
        pattern: "〜あっての",
        meaning: "X is what makes Y possible",
        subsumes: ["53", "28", "9"],
        seq: ["~p:名詞", "s:あっ&b:ある", "s:て&p:助詞", "s:の&p:助詞|名詞", "?=p:名詞"],
        supported: true,
        tests: {
          match: ["お客様【あっての】商売です。", "健康【あっての】人生だ。", "ファン【あっての】アイドルだと思う。"],
          miss: ["お金があって、助かった。", "お客様の商売です。"]
        }
      },
      "488": {
        level: "N1",
        pattern: "〜ばこそ / 〜なればこそ",
        meaning: "precisely because",
        subsumes: ["93", "182"],
        seq: ["~$PRED", "s:ば&p:助詞", "s:こそ&p:助詞"],
        supported: true,
        tests: {
          match: ["あなたを思え【ばこそ】、厳しく言うのだ。", "健康であれ【ばこそ】、何でもできる。", "親なれ【ばこそ】、心配するのだ。"],
          miss: ["あなたを思えば、悲しくなる。", "今こそ行こう。"]
        }
      },
      "489": {
        level: "N1",
        pattern: "〜だろうに",
        meaning: "surely … (but) / it would have",
        subsumes: ["43", "4"],
        seq: ["~p:動詞|形容詞|助動詞|名詞", "s:だろ|でしょ&p:助動詞", "s:う&p:助動詞", "s:に&p:助詞", "?!p:名詞|動詞"],
        supported: true,
        tests: {
          match: ["もう少し早く来れば、間に合った【だろうに】。", "言ってくれれば手伝った【だろうに】。", "寒い【だろうに】、薄着で出かけた。"],
          miss: ["明日は雨だろう。", "晴れたらいいのに。"]
        }
      },
      "490": {
        level: "N1",
        pattern: "〜でなくてなんだろう",
        meaning: "if this isn't X, what is",
        subsumes: ["58", "43", "28"],
        seq: [
          "s:で&p:助動詞|助詞",
          "s:なく&p:助動詞|形容詞",
          "s:て&p:助詞",
          "s:なん|何&p:名詞",
          {
            alt: [
              ["s:だろ|でしょ", "s:う"],
              ["s:で", "s:あろ", "s:う"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["これが友情【でなくてなんだろう】。", "これが奇跡【でなくて何だろう】か。", "それが運命【でなくてなんであろう】。"],
          miss: ["これは愛ではない。", "これは何だろう。"]
        }
      },
      "491": {
        level: "N1",
        pattern: "〜がましい",
        meaning: "smacking of (押し付けがましい)",
        alts: [
          ["X:がましい$&p:形容詞"],
          ["~p:名詞|動詞", "T:がましい|がましく|がましさ|がましかった"]
        ],
        supported: true,
        tests: {
          match: ["【押し付けがましい】言い方はやめて。", "恩着せ【がましい】態度だ。", "言い訳【がましく】聞こえる。"],
          miss: ["うるさい言い方はやめて。"]
        }
      },
      "492": {
        level: "N1",
        pattern: "〜ぐるみ",
        meaning: "the whole … together (家族ぐるみ)",
        seq: ["~p:名詞", "s:ぐるみ&p:名詞,接尾", "s:で|の&p:助詞?"],
        supported: true,
        tests: {
          match: ["家族【ぐるみで】付き合っている。", "町【ぐるみの】取り組みだ。", "会社【ぐるみで】不正をしていた。"],
          miss: ["かわいいぬいぐるみを買った。", "家族で付き合っている。"]
        }
      },
      "493": {
        level: "N1",
        pattern: "〜羽目になる",
        meaning: "end up in a bad spot",
        subsumes: ["51", "4"],
        seq: ["~$PRED", "s:羽目|はめ&p:名詞", "s:に&p:助詞", "b:なる|陥る"],
        supported: true,
        tests: {
          match: ["寝坊して、走る【羽目になっ】た。", "一人で全部片付ける【羽目になる】。", "結局、謝る【羽目になり】ました。"],
          miss: ["走ることになった。", "手袋をはめた。"]
        }
      },
      "494": {
        level: "N1",
        pattern: "〜ほうがましだ",
        meaning: "would rather (lesser evil)",
        subsumes: ["47", "2"],
        seq: ["s:ほう|方&p:名詞", "s:が&p:助詞", "s:まし|マシ", "s:だ|です|な&p:助動詞?"],
        supported: true,
        tests: {
          match: ["謝るくらいなら、死んだ【ほうがましだ】。", "一人で行く【ほうがマシです】。", "こんな仕事なら、ない【方がましだ】。"],
          miss: ["こっちのほうがいい。", "ほうが高い。"]
        }
      },
      "495": {
        level: "N1",
        pattern: "〜か否か",
        meaning: "whether or not",
        subsumes: ["13"],
        seq: ["s:か&p:助詞", "s:否|いな&p:名詞", "s:か&p:助詞"],
        supported: true,
        tests: {
          match: ["参加する【か否か】、早く決めてください。", "事実【か否か】を確かめる。", "合格する【か否か】は分からない。"],
          miss: ["参加するかどうか決めて。", "否と答えた。"]
        }
      },
      "496": {
        level: "N1",
        pattern: "〜かと思いきや",
        meaning: "I thought … but no",
        subsumes: ["13", "7"],
        seq: ["s:か&p:助詞", "s:と&p:助詞", "s:思い&b:思う", "s:き&p:助動詞", "s:や&p:助詞"],
        supported: true,
        tests: {
          match: ["晴れる【かと思いきや】、雨が降ってきた。", "簡単【かと思いきや】、意外に難しかった。", "怒る【かと思いきや】、彼は笑った。"],
          miss: ["晴れるかと思った。", "晴れると思う。"]
        }
      },
      "497": {
        level: "N1",
        pattern: "〜限りだ",
        meaning: "extremely (feeling): 嬉しい限りだ",
        subsumes: ["235", "60"],
        alts: [
          ["~p:形容詞&f:基本形", "s:限り|かぎり&p:名詞", "s:だ|です|で&p:助動詞"],
          ["~p:名詞,形容動詞語幹", "s:な&p:助動詞", "s:限り|かぎり&p:名詞", "s:だ|です|で&p:助動詞"]
        ],
        supported: true,
        tests: {
          match: ["お会いできて嬉しい【限りです】。", "一人で暮らすのは心細い【限りだ】。", "残念【な限りです】。", "うらやましい【限りだ】ね。"],
          miss: ["私が知っている限り、彼は来ない。", "体力の限りがんばる。"]
        }
      },
      "498": {
        level: "N1",
        pattern: "〜きっての",
        meaning: "the most … in all of",
        seq: ["~p:名詞", "T:きっての"],
        supported: true,
        tests: {
          match: ["彼は社内【きっての】切れ者だ。", "町【きっての】名店だ。", "日本【きっての】ピアニストです。"],
          miss: ["切手を貼った。", "社内一の切れ者だ。"]
        }
      },
      "499": {
        level: "N1",
        pattern: "〜こそあれ / 〜こそすれ",
        meaning: "maybe X, but never Y",
        subsumes: ["182", "140"],
        seq: ["s:こそ&p:助詞", "s:あれ|すれ&p:動詞"],
        supported: true,
        tests: {
          match: ["感謝【こそすれ】、恨んだりしない。", "程度の差【こそあれ】、誰にでもある。", "喜び【こそすれ】、怒るはずがない。"],
          miss: ["今こそ行こう。", "あれが欲しい。"]
        }
      },
      "500": {
        level: "N1",
        pattern: "〜ことこの上ない",
        meaning: "nothing could be more",
        seq: [
          "~$PRED",
          "s:こと&p:名詞",
          {
            alt: [
              ["b:この上ない"],
              ["s:この", "s:上", "b:ない"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["失礼な【ことこの上ない】。", "面倒な【ことこの上ない】話だ。", "彼の態度は不愉快な【ことこの上なかっ】た。"],
          miss: ["この上に置いて。", "この上ない幸せです。"]
        }
      },
      "501": {
        level: "N1",
        pattern: "〜こととて",
        meaning: "since (apologetic)",
        seq: ["~$PRED", "T:こととて"],
        supported: true,
        tests: {
          match: ["急な【こととて】、何の準備もできませんでした。", "慣れない【こととて】、ご迷惑をおかけしました。", "子供のした【こととて】、許してやってください。"],
          miss: ["急なことで、すみません。"]
        }
      },
      "502": {
        level: "N1",
        pattern: "〜も同然",
        meaning: "as good as / practically",
        subsumes: ["8"],
        seq: ["s:も&p:助詞", "s:同然&p:名詞", "s:だ|です|の|で&p:助動詞|助詞?"],
        supported: true,
        tests: {
          match: ["この試合は勝った【も同然だ】。", "あの家はただ【も同然の】値段だった。", "彼は家族【も同然です】。"],
          miss: ["当然だ。", "彼も来た。"]
        }
      },
      "503": {
        level: "N1",
        pattern: "〜ないものでもない",
        meaning: "not entirely out of the question",
        subsumes: ["25", "58", "8", "465"],
        seq: [
          "~p:動詞|助動詞",
          "s:ない&p:助動詞",
          "s:もの&p:名詞",
          {
            alt: [
              ["s:で", "s:も"],
              ["s:でも"]
            ]
          },
          "b:ない"
        ],
        supported: true,
        tests: {
          match: ["条件次第では、引き受け【ないものでもない】。", "頼まれれば、行か【ないものでもない】。", "安くしてくれるなら、買わ【ないものでもない】。"],
          miss: ["引き受けないこともない。", "大したものでもない。"]
        }
      },
      "504": {
        level: "N1",
        pattern: "〜ないものか / 〜ないものだろうか",
        meaning: "isn't there some way to (wish)",
        subsumes: ["216", "25", "43"],
        seq: [
          "~p:動詞|助動詞",
          "s:ない&p:助動詞",
          "s:もの&p:名詞",
          {
            alt: [
              ["s:か&p:助詞"],
              ["s:だろ|でしょ", "s:う", "s:か"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["何とかなら【ないものか】。", "もっと安く買え【ないものだろうか】。", "この痛み、早く治ら【ないものでしょうか】。"],
          miss: ["行くものか。", "彼が来ないかな。"]
        }
      },
      "505": {
        level: "N1",
        pattern: "〜なりとも",
        meaning: "even (a little)",
        alts: [
          ["T:なりとも"],
          ["s:多少なりとも|少しなりとも"]
        ],
        supported: true,
        tests: {
          match: ["少し【なりとも】、お役に立てれば幸いです。", "一目【なりとも】会いたい。", "【多少なりとも】、手伝います。"],
          miss: ["少しでも手伝います。", "二人とも来た。"]
        }
      },
      "506": {
        level: "N1",
        pattern: "〜なり〜なり",
        meaning: "X or Y or something (suggesting)",
        subsumes: ["314"],
        seq: ["~p:名詞|動詞", "s:なり&p:助詞|動詞", "gap:5", "s:なり&p:助詞|動詞"],
        supported: true,
        tests: {
          match: ["電話【なり】メール【なり】で連絡してください。", "親【なり】先生【なり】に相談したら？", "行く【なり】帰る【なり】、好きにしなさい。"],
          miss: ["家に帰るなり、寝てしまった。", "電話かメールで連絡して。"]
        }
      },
      "507": {
        level: "N1",
        pattern: "〜に値する",
        meaning: "worthy of",
        subsumes: ["4"],
        alts: [
          ["s:に&p:助詞", "b:値する|あたいする"],
          ["s:に&p:助詞", "s:値|あたい", "b:する"]
        ],
        supported: true,
        tests: {
          match: ["彼の努力は尊敬【に値する】。", "この本は一読【に値する】。", "注目【に値する】結果だ。", "信頼【に値し】ない人だ。"],
          miss: ["値段が高い。", "尊敬している。"]
        }
      },
      "508": {
        level: "N1",
        pattern: "〜に言わせれば",
        meaning: "if you ask X / according to X",
        subsumes: ["131", "93", "4"],
        seq: ["~p:名詞", "s:に&p:助詞", "s:言わ|いわ&b:言う|いう", "s:せれ&b:せる", "s:ば"],
        supported: true,
        tests: {
          match: ["母【に言わせれば】、私はまだ子供だ。", "専門家【に言わせれば】、これは失敗だ。", "彼【にいわせれば】、全部私のせいらしい。"],
          miss: ["母に言わせた。", "母に言えば分かる。"]
        }
      },
      "509": {
        level: "N1",
        pattern: "〜にかまけて",
        meaning: "so caught up in X (that Y is neglected)",
        subsumes: ["4", "28"],
        seq: ["~p:名詞", "s:に&p:助詞", "b:かまける", "s:て&p:助詞"],
        supported: true,
        tests: {
          match: ["仕事【にかまけて】、家族をほったらかしにしていた。", "忙しさ【にかまけて】、連絡を忘れた。", "遊び【にかまけて】、勉強しない。"],
          miss: ["仕事に夢中で、連絡を忘れた。"]
        }
      },
      "510": {
        level: "N1",
        pattern: "〜に忍びない",
        meaning: "can't bear to",
        subsumes: ["4"],
        seq: ["~p:動詞&f:基本形", "s:に&p:助詞", "s:忍び|しのび", "b:ない"],
        supported: true,
        tests: {
          match: ["捨てる【に忍びない】。", "あの姿は見る【に忍びなかっ】た。", "断る【に忍びない】お願いだ。"],
          miss: ["捨てるのがもったいない。"]
        }
      },
      "511": {
        level: "N1",
        pattern: "〜には当たらない",
        meaning: "no call to / not worth (驚くには当たらない)",
        subsumes: ["4", "1", "25"],
        seq: [
          "~p:動詞&f:基本形 || p:名詞",
          "s:に&p:助詞",
          "s:は&p:助詞",
          "b:当たる|あたる",
          {
            alt: [
              ["b:ない&p:助動詞|形容詞"],
              ["s:ませ&b:ます", "s:ん"],
              ["s:ず|ぬ|ん&p:助動詞"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["驚く【には当たらない】。", "そんなことで心配する【には当たりません】。", "彼を責める【にはあたらない】。"],
          miss: ["ボールが当たらない。", "驚くことはない。"]
        }
      },
      "512": {
        level: "N1",
        pattern: "〜には及ばない",
        meaning: "no need to / no match for",
        subsumes: ["4", "1", "25"],
        seq: [
          "~p:動詞&f:基本形 || p:名詞",
          "s:に&p:助詞",
          "s:は&p:助詞",
          "b:及ぶ|およぶ",
          {
            alt: [
              ["b:ない&p:助動詞|形容詞"],
              ["s:ませ&b:ます", "s:ん"],
              ["s:ず|ぬ|ん&p:助動詞"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["わざわざ来る【には及ばない】。", "お礼【には及びません】。", "私の腕は、まだ先生【には及ばない】。"],
          miss: ["被害は町全体に及んだ。", "来る必要はない。"]
        }
      },
      "513": {
        level: "N1",
        pattern: "〜を押して / 〜を押し切って",
        meaning: "in spite of (illness / opposition)",
        subsumes: ["3", "28"],
        alts: [
          ["~s:病気|病|熱|痛み|反対|無理|悪天候|けが|怪我|疲れ|風邪|体調不良|高熱|雨|雪|嵐", "s:を&p:助詞", "s:押し|おし&b:押す|おす", "s:て"],
          ["~p:名詞", "s:を&p:助詞", "b:押し切る|おしきる", "s:て&p:助詞?"]
        ],
        supported: true,
        tests: {
          match: ["病気【を押して】、会議に出た。", "親の反対【を押し切って】結婚した。", "熱【を押して】試合に出場した。", "周りの反対【を押し切り】、会社を辞めた。"],
          miss: ["ボタンを押して、待つ。", "ドアを押して開けた。"]
        }
      },
      "514": {
        level: "N1",
        pattern: "〜そびれる",
        meaning: "miss the chance to",
        alts: [
          ["p:動詞&f:連用", "b:そびれる"],
          ["X:そびれる$&p:動詞"]
        ],
        supported: true,
        tests: {
          match: ["お礼を【言いそびれ】た。", "忙しくて昼ご飯を【食べそびれ】た。", "【話しそびれ】てしまった。"],
          miss: ["お礼を言い忘れた。"]
        }
      },
      "515": {
        level: "N1",
        pattern: "〜ためしがない",
        meaning: "has never once",
        subsumes: ["98", "2", "53"],
        alts: [
          ["~$PRED", "s:ためし|試し&p:名詞", "s:が|は&p:助詞", "b:ない&p:形容詞|助動詞"],
          ["~$PRED", "T:ためしがない|ためしはない|ためしがなかった|試しがない"]
        ],
        supported: true,
        tests: {
          match: ["彼が約束を守った【ためしがない】。", "天気予報が当たった【ためしがない】。", "彼女が時間通りに来た【ためしはない】。"],
          miss: ["試しに使ってみた。", "勉強のために来た。"]
        }
      },
      "516": {
        level: "N1",
        pattern: "〜たら〜たで / 〜ば〜で",
        meaning: "if X, that brings its own trouble",
        subsumes: ["92", "93", "26"],
        alts: [
          ["s:たら|だら&p:助動詞", "p:動詞|形容詞", "s:た|だ&p:助動詞", "s:で"],
          ["s:ば&p:助詞", "p:動詞|形容詞", "s:た|だ&p:助動詞", "s:で"],
          ["s:ば&p:助詞", "p:名詞|形容詞", "s:で&p:助動詞|助詞|終助詞"],
          ["s:なら&p:助動詞", "p:名詞", "s:で&p:助動詞"]
        ],
        supported: true,
        tests: {
          match: ["雨が降っ【たら降ったで】、困る。", "お金はあれ【ばあったで】、悩みが増える。", "暇【なら暇で】、つまらない。", "子供がい【たらいたで】大変だ。"],
          miss: ["雨が降ったら、困る。", "暇なら遊ぼう。"]
        }
      },
      "517": {
        level: "N1",
        pattern: "〜て(は)かなわない",
        meaning: "can't stand / unbearable",
        subsumes: ["28", "1", "25"],
        seq: [
          "~$PRED",
          "$TE",
          "s:は&p:助詞?",
          {
            alt: [
              [
                "s:かなわ|敵わ|叶わ&b:かなう|敵う|叶う",
                {
                  alt: [
                    ["b:ない&p:助動詞|形容詞"],
                    ["s:ませ&b:ます", "s:ん"],
                    ["s:ず|ぬ|ん&p:助動詞"]
                  ]
                }
              ],
              ["s:かない&b:かなう", "s:ませ", "s:ん"]
            ]
          }
        ],
        supported: true,
        tests: {
          match: ["毎日こう暑く【てかなわない】。", "隣がうるさく【てはかなわない】。", "何度も呼ばれ【てはかないません】。"],
          miss: ["夢がかなわない。", "暑くてたまらない。"]
        }
      },
      "518": {
        level: "N1",
        pattern: "〜てみせる",
        meaning: "I'll show you / I'll do it",
        subsumes: ["28"],
        seq: ["~p:動詞", "$TE", "b:みせる|見せる&p:動詞,非自立"],
        supported: true,
        tests: {
          match: ["次こそ合格し【てみせる】。", "絶対に勝っ【てみせ】ます。", "一人でやっ【てみせ】た。"],
          miss: ["写真を見せてください。", "合格してみたい。"]
        }
      },
      "519": {
        level: "N1",
        pattern: "〜といい〜といい",
        meaning: "both X and Y (praise / criticism)",
        subsumes: ["116", "118", "7", "412"],
        seq: ["s:と&p:助詞", "s:いい&b:いう|言う|いい", "gap:5", "s:と&p:助詞", "s:いい&b:いう|言う|いい"],
        supported: true,
        tests: {
          match: ["味【といい】値段【といい】、申し分ない。", "デザイン【といい】色【といい】、気に入った。", "顔【といい】声【といい】、父親にそっくりだ。"],
          miss: ["味がいいし、値段もいい。", "それでいいと言った。"]
        }
      },
      "520": {
        level: "N1",
        pattern: "〜という〜",
        meaning: "every single (窓という窓)",
        subsumes: ["116"],
        ifSentence: "([一-龯ァ-ヶー]{1,4})という\\1",
        seq: ["~p:名詞", "s:という&p:助詞", "~p:名詞"],
        supported: true,
        tests: {
          match: ["窓【という】窓が割れていた。", "店【という】店が閉まっていた。", "家【という】家が水につかった。"],
          miss: ["田中という人が来た。"]
        }
      },
      "521": {
        level: "N1",
        pattern: "〜といわず〜といわず",
        meaning: "X and Y alike",
        subsumes: ["118", "125", "412"],
        seq: ["s:と&p:助詞", "s:いわ|言わ&b:いう|言う", "s:ず&p:助動詞", "gap:5", "s:と&p:助詞", "s:いわ|言わ&b:いう|言う", "s:ず&p:助動詞"],
        supported: true,
        tests: {
          match: ["手【といわず】足【といわず】、泥だらけだ。", "昼【といわず】夜【といわず】、働いている。", "顔【と言わず】体【と言わず】、傷だらけだった。"],
          miss: ["何も言わずに帰った。"]
        }
      },
      "522": {
        level: "N1",
        pattern: "〜ときている",
        meaning: "and on top of that it's X",
        subsumes: ["42", "28", "29"],
        alts: [
          ["~p:動詞|形容詞|助動詞|名詞", "s:とき&p:名詞", "s:て&p:助詞", "b:いる&p:動詞,非自立"],
          ["~p:動詞|形容詞|助動詞|名詞", "s:とき&p:名詞", "b:てる&p:動詞,非自立"],
          ["~p:動詞|形容詞|助動詞|名詞", "s:と&p:助詞", "s:き&b:来る|くる", "s:て", "b:いる"]
        ],
        supported: true,
        tests: {
          match: ["この店は安いうえにおいしい【ときている】。", "彼は頭がいい上に、顔もいい【ときてる】。", "雨で、しかも寒い【ときている】から、外に出たくない。"],
          miss: ["子供のとき、よく遊んだ。", "安いときに買う。"]
        }
      },
      "523": {
        level: "N1",
        pattern: "〜と見るや",
        meaning: "the moment (they) saw",
        subsumes: ["315"],
        seq: ["s:と&p:助詞", "s:見る|みる", "s:や&p:助詞"],
        supported: true,
        tests: {
          match: ["敵が弱い【と見るや】、一気に攻めた。", "雨がやんだ【と見るや】、子供たちは外へ飛び出した。", "勝てない【と見るや】、すぐに逃げた。"],
          miss: ["彼を見るや否や、逃げた。", "テレビを見る。"]
        }
      },
      "524": {
        level: "N1",
        pattern: "〜となると / 〜となれば",
        meaning: "when it comes to / in that case",
        subsumes: ["94", "93", "51", "7", "412"],
        alts: [
          ["s:と&p:助詞", "s:なる&b:なる", "s:と&p:助詞,接続助詞"],
          ["s:と&p:助詞", "s:なれ&b:なる", "s:ば"]
        ],
        supported: true,
        tests: {
          match: ["いざ結婚【となると】、迷う。", "海外旅行【となれば】、準備が大変だ。", "社長が来る【となると】、掃除しなければ。"],
          miss: ["春になると、桜が咲く。", "大人になれば分かる。"]
        }
      },
      "525": {
        level: "N1",
        pattern: "〜とされる",
        meaning: "is held to be / is said to be (formal)",
        subsumes: ["132", "29", "28"],
        seq: [
          "s:と&p:助詞",
          "s:さ&b:する",
          "s:れる|れ&p:動詞,接尾",
          {
            alt: [
              ["$TE", "b:いる"],
              ["s:た"]
            ],
            q: "?"
          }
        ],
        supported: true,
        tests: {
          match: ["この寺は日本最古【とされる】。", "地震の原因は断層【とされている】。", "彼は犯人【とされた】。"],
          miss: ["彼は犯人だと言った。", "こうしてみると分かる。"]
        }
      },
      "526": {
        level: "N1",
        pattern: "〜ともあろうものが",
        meaning: "someone of X's standing (should know better)",
        seq: ["~p:名詞", "T:ともあろう者が|ともあろうものが|ともあろう人が|ともあろう方が|ともあろう者|ともあろうもの"],
        supported: true,
        tests: {
          match: ["教師【ともあろう者が】、うそをつくなんて。", "大臣【ともあろうものが】、そんな発言をするとは。", "社長【ともあろう人が】、ミスを認めない。"],
          miss: ["教師も人間だ。"]
        }
      },
      "527": {
        level: "N1",
        pattern: "〜としたことが",
        meaning: "of all people, I … (self-reproach)",
        subsumes: ["7", "2", "143", "26"],
        seq: ["~p:名詞", "s:と&p:助詞", "s:し&b:する", "s:た&p:助動詞", "s:こと&p:名詞", "s:が&p:助詞"],
        supported: true,
        tests: {
          match: ["私【としたことが】、鍵を忘れてしまった。", "僕【としたことが】、大事な約束を忘れていた。", "彼【としたことが】、こんなミスをするとは。"],
          miss: ["私がしたことが原因だ。"]
        }
      },
      "528": {
        level: "N1",
        pattern: "〜とて",
        meaning: "even (X) / even if (literary)",
        alts: [
          ["~p:名詞|助動詞", "s:とて&p:助詞"],
          ["~p:名詞|助動詞", "T:とて", "?!p:動詞"]
        ],
        supported: true,
        tests: {
          match: ["私【とて】、悲しくないわけではない。", "先生【とて】人間だ。", "今さら謝った【とて】、許されない。"],
          miss: ["私も悲しい。", "友達と出かけた。"]
        }
      },
      "529": {
        level: "N1",
        pattern: "〜ようによっては",
        meaning: "depending on how you (look at it)",
        subsumes: ["79"],
        alts: [
          ["~p:動詞&f:連用", "s:よう|様&p:名詞", "T:によっては"],
          ["p:動詞&f:未然ウ接続", "s:う&p:助動詞", "T:によっては"]
        ],
        supported: true,
        tests: {
          match: ["【考えようによっては】、いい経験だった。", "【見ようによっては】、猫に見える。", "言い【ようによっては】、失礼に聞こえる。"],
          miss: ["人によっては、嫌がる。", "考えよう。"]
        }
      },
      "530": {
        level: "N1",
        pattern: "〜を控えて",
        meaning: "with X just ahead",
        subsumes: ["3", "4", "28"],
        alts: [
          ["~p:名詞", "s:を&p:助詞", "p:名詞+", "s:に&p:助詞", "b:控える&p:動詞", "s:て|た&p:助詞|助動詞?"],
          ["~p:名詞&!s:酒|塩|塩分|砂糖|たばこ|タバコ|外出|発言|甘いもの|油|食事|カロリー|運動|名前|音量", "s:を&p:助詞", "b:控える&p:動詞", "s:て|た&p:助詞|助動詞", "?!b:いる|おく|ください|くださる|ほしい"]
        ],
        supported: true,
        tests: {
          match: ["試験【を明日に控えて】、緊張している。", "結婚式【を来月に控え】、忙しい。", "卒業【を控えた】学生たち。", "出発【を三日後に控えて】、準備をしている。"],
          miss: ["お酒を控えている。", "塩分を控えてください。"]
        }
      }
    }
  };

  // src/particle-patterns.json
  var particle_patterns_default = {
    version: 1,
    note: 'Multi-token particle patterns, matched before single particles (longest first, non-overlapping). Toggle state is keyed by "id". See README "Particle patterns".',
    questionWords: [
      "何",
      "なに",
      "なん",
      "いつ",
      "どこ",
      "誰",
      "だれ",
      "どれ",
      "どちら",
      "どっち",
      "どんな",
      "どう"
    ],
    particleRules: {
      に: "4",
      は: "1",
      で: "6",
      も: "8",
      と: "7",
      から: "11",
      まで: "12",
      へ: "5",
      を: "3"
    },
    patterns: [
      {
        id: "ni-tsuite",
        kind: "compound",
        level: "N3",
        surfaces: [
          "について",
          "についての",
          "については",
          "につき",
          "につきまして"
        ],
        components: [
          "に",
          "ついて"
        ],
        meanings: [
          {
            text: "about, concerning"
          }
        ],
        replacesRules: [
          "156"
        ],
        tests: {
          match: [
            "日本の歴史【について】話しました。",
            "日本の歴史【について】調べる。",
            "この問題【について】話しましょう。",
            "将来【について】考えた。"
          ],
          miss: [
            "駅に着いて電話した。"
          ]
        }
      },
      {
        id: "ni-taishite",
        kind: "compound",
        level: "N3",
        surfaces: [
          "に対して",
          "に対する",
          "に対し",
          "に対しては",
          "にたいして"
        ],
        components: [
          "に",
          "対して"
        ],
        meanings: [
          {
            text: "toward, against (a person / thing)"
          },
          {
            text: "in contrast to"
          }
        ],
        replacesRules: [
          "157"
        ],
        tests: {
          match: [
            "先生【に対して】失礼です。",
            "先生【に対して】失礼だ。",
            "質問【に対する】答え。",
            "兄は背が高いの【に対して】、弟は低い。"
          ],
          miss: [
            "その案に反対した。"
          ]
        }
      },
      {
        id: "ni-yotte",
        kind: "compound",
        level: "N3",
        surfaces: [
          "によって",
          "によっては",
          "による",
          "により",
          "によります"
        ],
        components: [
          "に",
          "よって"
        ],
        meanings: [
          {
            text: "by (agent / means)"
          },
          {
            text: "depending on (によっては: in some cases)"
          },
          {
            text: "due to, because of"
          }
        ],
        replacesRules: [
          "155"
        ],
        tests: {
          match: [
            "人【によって】考え方が違う。",
            "地震【による】被害が大きい。",
            "この絵はピカソ【によって】描かれた。"
          ],
          miss: [
            "コンビニに寄って帰る。"
          ]
        }
      },
      {
        id: "ni-yoru-to",
        kind: "compound",
        level: "N3",
        surfaces: [
          "によると",
          "によれば",
          "によりますと"
        ],
        components: [
          "に",
          "よる",
          "と"
        ],
        meanings: [
          {
            text: "according to"
          }
        ],
        replacesRules: [
          "160"
        ],
        tests: {
          match: [
            "天気予報【によると】、明日は雨です。",
            "天気予報【によると】明日は雨だ。",
            "ニュース【によれば】、事故があったらしい。",
            "先生の話【によると】試験は難しいそうだ。",
            "ニュースによれば、事故があった。"
          ],
          miss: [
            "人によって違う。"
          ]
        }
      },
      {
        id: "to-shite",
        kind: "compound",
        level: "N3",
        surfaces: [
          "として",
          "としては",
          "としての",
          "としても"
        ],
        components: [
          "と",
          "して"
        ],
        if: {
          prevPos: [
            "名詞",
            "記号,括弧閉"
          ]
        },
        meanings: [
          {
            text: "as, in the role / capacity of"
          }
        ],
        replacesRules: [
          "159"
        ],
        tests: {
          match: [
            "留学生【として】日本に来た。",
            "趣味【として】絵を描く。",
            "親【としては】心配だ。"
          ],
          miss: [
            "寝ようとしていた。"
          ]
        }
      },
      {
        id: "ni-totte",
        kind: "compound",
        level: "N3",
        surfaces: [
          "にとって",
          "にとっては",
          "にとっての",
          "にとっても"
        ],
        components: [
          "に",
          "とって"
        ],
        meanings: [
          {
            text: "for, from the standpoint of"
          }
        ],
        replacesRules: [
          "158"
        ],
        tests: {
          match: [
            "私【にとって】家族が一番大切だ。",
            "子供【にとって】難しい問題だ。",
            "学生【にとっては】高い。"
          ],
          miss: [
            "本を手に取って読んだ。"
          ]
        }
      },
      {
        id: "ni-kanshite",
        kind: "compound",
        level: "N3",
        surfaces: [
          "に関して",
          "に関する",
          "に関し",
          "に関しては",
          "にかんして"
        ],
        components: [
          "に",
          "関して"
        ],
        meanings: [
          {
            text: "regarding, in relation to (formal)"
          }
        ],
        replacesRules: [
          "162"
        ],
        tests: {
          match: [
            "この件【に関して】質問がある。",
            "環境【に関する】本を読んだ。",
            "その問題【に関しては】後で話す。"
          ],
          miss: [
            "この件に関係している。"
          ]
        }
      },
      {
        id: "ni-oite",
        kind: "compound",
        level: "N2",
        surfaces: [
          "において",
          "における",
          "においては",
          "においても",
          "に於いて",
          "に於ける"
        ],
        components: [
          "に",
          "おいて"
        ],
        meanings: [
          {
            text: "in, at (formal)"
          }
        ],
        replacesRules: [
          "271"
        ],
        tests: {
          match: [
            "会議は東京【において】行われる。",
            "現代社会【における】問題。",
            "この点【においては】賛成だ。"
          ],
          miss: [
            "いいにおいがする。"
          ]
        }
      },
      {
        id: "ni-shite-wa",
        kind: "compound",
        level: "N2",
        surfaces: [
          "にしては"
        ],
        components: [
          "に",
          "して",
          "は"
        ],
        meanings: [
          {
            text: "for (considering that), unexpectedly for"
          }
        ],
        replacesRules: [
          "275"
        ],
        tests: {
          match: [
            "初めて【にしては】上手だ。",
            "子供【にしては】よく知っている。",
            "十月【にしては】暑い。"
          ],
          miss: [
            "それをしては駄目だ。"
          ]
        }
      },
      {
        id: "wo-megutte",
        kind: "compound",
        level: "N2",
        surfaces: [
          "をめぐって",
          "をめぐる",
          "をめぐり",
          "を巡って",
          "を巡る",
          "を巡り"
        ],
        components: [
          "を",
          "めぐって"
        ],
        meanings: [
          {
            text: "over, surrounding (an issue / dispute)"
          }
        ],
        replacesRules: [
          "258"
        ],
        tests: {
          match: [
            "遺産【をめぐって】争いが起きた。",
            "この問題【を巡る】議論。",
            "新しい法律【をめぐり】、意見が分かれた。"
          ],
          miss: [
            "お寺を巡った。"
          ]
        }
      },
      {
        id: "ni-motozuite",
        kind: "compound",
        level: "N2",
        surfaces: [
          "に基づいて",
          "に基づく",
          "に基づき",
          "に基づいた",
          "にもとづいて"
        ],
        components: [
          "に",
          "基づいて"
        ],
        meanings: [
          {
            text: "based on"
          }
        ],
        replacesRules: [
          "254"
        ],
        tests: {
          match: [
            "データ【に基づいて】判断する。",
            "事実【に基づく】話。",
            "法律【に基づき】処理する。"
          ],
          miss: [
            "基本が大切だ。"
          ]
        }
      },
      {
        id: "ni-watatte",
        kind: "compound",
        level: "N2",
        surfaces: [
          "にわたって",
          "にわたる",
          "にわたり",
          "に渡って",
          "に渡る",
          "に渡り"
        ],
        components: [
          "に",
          "わたって"
        ],
        meanings: [
          {
            text: "over, throughout (a span of time / space)"
          }
        ],
        replacesRules: [
          "267"
        ],
        tests: {
          match: [
            "三日間【にわたって】会議が行われた。",
            "広い範囲【にわたる】被害。",
            "十年【にわたり】研究した。"
          ],
          miss: [
            "橋を渡って行く。"
          ]
        }
      },
      {
        id: "ni-sotte",
        kind: "compound",
        level: "N2",
        surfaces: [
          "に沿って",
          "に沿った",
          "に沿い",
          "に沿う",
          "にそって"
        ],
        components: [
          "に",
          "沿って"
        ],
        meanings: [
          {
            text: "along"
          },
          {
            text: "in line with"
          }
        ],
        replacesRules: [
          "253"
        ],
        tests: {
          match: [
            "川【に沿って】歩く。",
            "計画【に沿って】進める。",
            "お客様の希望【に沿った】商品。"
          ],
          miss: [
            "そって行く。"
          ]
        }
      },
      {
        id: "wo-tsuujite",
        kind: "compound",
        level: "N2",
        surfaces: [
          "を通じて",
          "を通して",
          "を通じ",
          "を通し",
          "をとおして",
          "をつうじて"
        ],
        components: [
          "を",
          "通じて"
        ],
        meanings: [
          {
            text: "through, via"
          },
          {
            text: "throughout (a period)"
          }
        ],
        replacesRules: [
          "257"
        ],
        tests: {
          match: [
            "友人【を通じて】彼と知り合った。",
            "一年【を通して】暖かい。",
            "インターネット【を通じ】、情報を集める。"
          ],
          miss: [
            "糸を針に通した。"
          ]
        }
      },
      {
        id: "ni-oujite",
        kind: "compound",
        level: "N2",
        surfaces: [
          "に応じて",
          "に応じた",
          "に応じ",
          "におうじて"
        ],
        components: [
          "に",
          "応じて"
        ],
        meanings: [
          {
            text: "in response to"
          },
          {
            text: "according to, in proportion to"
          }
        ],
        replacesRules: [
          "265"
        ],
        tests: {
          match: [
            "収入【に応じて】税金が変わる。",
            "レベル【に応じた】授業。",
            "必要【に応じ】、連絡します。"
          ],
          miss: [
            "電話に出なかった。"
          ]
        }
      },
      {
        id: "ni-shitagatte",
        kind: "compound",
        level: "N3",
        surfaces: [
          "に従って",
          "に従い",
          "にしたがって",
          "にしたがい"
        ],
        components: [
          "に",
          "従って"
        ],
        meanings: [
          {
            text: "in accordance with"
          },
          {
            text: "as X (changes), Y (changes)"
          }
        ],
        replacesRules: [
          "209"
        ],
        tests: {
          match: [
            "規則【に従って】行動する。",
            "年をとる【にしたがって】体が弱る。",
            "先生の指示【に従い】、避難した。"
          ],
          miss: [
            "ルールに従う。"
          ]
        }
      },
      {
        id: "ni-kakete",
        kind: "compound",
        level: "N2",
        surfaces: [
          "にかけて",
          "にかけては"
        ],
        components: [
          "に",
          "かけて"
        ],
        unless: {
          any: [
            {
              prevSurface: [
                "気",
                "心",
                "手",
                "鼻",
                "腰",
                "命",
                "名誉",
                "ハンガー",
                "椅子",
                "いす"
              ]
            },
            {
              nextBase: [
                "いる",
                "おく",
                "ある"
              ],
              nextWindow: 1
            }
          ]
        },
        meanings: [
          {
            text: "over, through (from … to …)"
          },
          {
            text: "when it comes to (にかけては)"
          }
        ],
        replacesRules: [
          "268"
        ],
        tests: {
          match: [
            "夜から朝【にかけて】雨が降る。",
            "九州から関東【にかけて】晴れるでしょう。",
            "数学【にかけては】誰にも負けない。"
          ],
          miss: [
            "彼女のことを気にかけている。"
          ]
        }
      },
      {
        id: "to-tomo-ni",
        kind: "compound",
        level: "N2",
        surfaces: [
          "とともに",
          "と共に"
        ],
        components: [
          "と",
          "ともに"
        ],
        meanings: [
          {
            text: "together with"
          },
          {
            text: "as X changes, Y changes; at the same time as"
          }
        ],
        replacesRules: [
          "279"
        ],
        tests: {
          match: [
            "家族【とともに】暮らす。",
            "年をとる【と共に】体力が落ちる。",
            "経済の発展【とともに】、生活が変わった。"
          ],
          miss: [
            "友達と一緒に行く。"
          ]
        }
      },
      {
        id: "ni-kuwaete",
        kind: "compound",
        level: "N2",
        surfaces: [
          "に加えて",
          "に加え",
          "にくわえて"
        ],
        components: [
          "に",
          "加えて"
        ],
        meanings: [
          {
            text: "in addition to"
          }
        ],
        replacesRules: [
          "273"
        ],
        tests: {
          match: [
            "雨【に加えて】風も強くなった。",
            "英語【に加え】、中国語も話せる。",
            "給料【に加えて】、ボーナスもある。"
          ],
          miss: [
            "塩を加えて混ぜる。"
          ]
        }
      },
      {
        id: "ni-hanshite",
        kind: "compound",
        level: "N2",
        surfaces: [
          "に反して",
          "に反する",
          "に反し",
          "に反した",
          "にはんして"
        ],
        components: [
          "に",
          "反して"
        ],
        meanings: [
          {
            text: "contrary to, against"
          }
        ],
        replacesRules: [
          "266"
        ],
        tests: {
          match: [
            "予想【に反して】、試合に負けた。",
            "親の期待【に反し】、彼は歌手になった。",
            "規則【に反する】行為。"
          ],
          miss: [
            "反対の意見を言った。"
          ]
        }
      },
      {
        id: "wo-moto-ni",
        kind: "compound",
        level: "N2",
        surfaces: [
          "をもとに",
          "をもとにして",
          "を元に",
          "を元にして",
          "を基に",
          "を基にして"
        ],
        components: [
          "を",
          "もとに"
        ],
        meanings: [
          {
            text: "based on (source material)"
          }
        ],
        replacesRules: [
          "255"
        ],
        tests: {
          match: [
            "事実【をもとに】映画を作った。",
            "アンケート【を基にして】報告書を書く。",
            "経験【を元に】小説を書いた。"
          ],
          miss: [
            "元に戻す。"
          ]
        }
      },
      {
        id: "ni-mukete",
        kind: "compound",
        level: "N2",
        surfaces: [
          "に向けて",
          "に向けた",
          "に向け",
          "にむけて"
        ],
        components: [
          "に",
          "向けて"
        ],
        meanings: [
          {
            text: "toward (a goal / event)"
          },
          {
            text: "aimed at, for (an audience)"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "目標【に向けて】頑張る。",
            "大会【に向けた】練習をしている。",
            "オリンピック【に向け】、準備が進む。"
          ],
          miss: [
            "顔を向けて話す。"
          ]
        }
      },
      {
        id: "ni-wa",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "には"
        ],
        components: [
          "に",
          "は"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "to / at / in X (as topic or contrast)"
          },
          {
            text: "in order to, for doing (dictionary-form verb + には)",
            when: {
              prevPos: [
                "動詞"
              ],
              prevForm: [
                "基本形"
              ]
            },
            mode: "override"
          },
          {
            text: "for X, as far as X is concerned (with ability / evaluation: 私には分からない)",
            when: {
              nextBase: [
                "分かる",
                "わかる",
                "できる",
                "出来る",
                "難しい",
                "むずかしい",
                "無理",
                "易しい",
                "やさしい",
                "簡単",
                "大変",
                "必要",
                "大切",
                "重要",
                "見える",
                "聞こえる",
                "理解",
                "多すぎる",
                "大きすぎる",
                "十分",
                "ふさわしい",
                "合う"
              ],
              nextWindow: 5
            },
            mode: "override"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "駅に行く【には】、バスが便利です。",
            "私【には】分からない。",
            "日本【には】四季がある。"
          ],
          miss: [
            "日本に行く。",
            "今日は休むわけにはいかない。"
          ],
          meanings: [
            [
              "駅に行く【には】、バスが便利です。",
              "in order to"
            ],
            [
              "私【には】分からない。",
              "for X"
            ],
            [
              "日本【には】四季がある。",
              "to / at / in X"
            ],
            [
              "日本【には】四季がある。",
              "!in order to"
            ]
          ]
        },
        unless: {
          nextText: [
            "いかない",
            "いきません",
            "いかなかった"
          ]
        }
      },
      {
        id: "ni-mo",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "にも"
        ],
        components: [
          "に",
          "も"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "also / even to, at, in X"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "私【にも】分からない。",
            "弟【にも】あげた。",
            "京都【にも】行きました。"
          ],
          miss: [
            "雨にもかかわらず出かけた。"
          ]
        },
        unless: {
          nextText: [
            "かかわらず",
            "関わらず",
            "拘わらず",
            "まして",
            "増して",
            "ほどが",
            "程が"
          ]
        }
      },
      {
        id: "de-wa",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "では"
        ],
        components: [
          "で",
          "は"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助動詞",
          "接続詞"
        ],
        meanings: [
          {
            text: "at / in / by X (as topic or contrast)"
          },
          {
            text: "is not (copula negation: 学生ではない)",
            when: {
              nextText: [
                "ない",
                "なかっ",
                "なく",
                "ありません",
                "ありませ",
                "あるまい"
              ]
            },
            mode: "override"
          },
          {
            text: "well then, in that case (conjunction)",
            when: {
              sentenceStart: true
            },
            mode: "override"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "学生【では】ありません。",
            "東京【では】雪が降った。",
            "日本【では】車は左を走る。",
            "【では】、始めましょう。"
          ],
          miss: [
            "本を読んではいけない。"
          ],
          meanings: [
            [
              "学生【では】ありません。",
              "is not"
            ],
            [
              "東京【では】雪が降った。",
              "!is not"
            ],
            [
              "東京【では】雪が降った。",
              "at / in / by X"
            ],
            [
              "【では】、始めましょう。",
              "well then"
            ],
            [
              "学生【では】ない。",
              "is not"
            ]
          ]
        }
      },
      {
        id: "de-mo",
        kind: "stacked",
        level: "N4",
        surfaces: [
          "でも"
        ],
        components: [
          "で",
          "も"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞",
          "助動詞",
          "接続詞"
        ],
        meanings: [
          {
            text: "even (at / with / in X); … or something (お茶でも)"
          },
          {
            text: "but, however (sentence-initial conjunction)",
            when: {
              sentenceStart: true
            },
            mode: "override"
          },
          {
            text: "any- (question word + でも: 何でも = anything, いつでも = any time)",
            when: {
              prevQuestionWord: true
            },
            mode: "override"
          }
        ],
        replacesRules: [
          "120",
          "121"
        ],
        tests: {
          match: [
            "【でも】、行きたくない。",
            "何【でも】食べます。",
            "子供【でも】分かる。",
            "お茶【でも】飲みませんか。",
            "いつ【でも】来てください。"
          ],
          miss: [
            "本を読んでも分からない。"
          ],
          meanings: [
            [
              "【でも】、行きたくない。",
              "but"
            ],
            [
              "何【でも】食べます。",
              "any-"
            ],
            [
              "子供【でも】分かる。",
              "even"
            ]
          ]
        }
      },
      {
        id: "to-wa",
        kind: "stacked",
        level: "N3",
        surfaces: [
          "とは"
        ],
        components: [
          "と",
          "は"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞"
        ],
        meanings: [
          {
            text: "with X (contrast: 君とは話さない)"
          },
          {
            text: 'X とは: defining X ("what is called X", "X means…")',
            when: {
              prevPos: [
                "名詞"
              ]
            },
            mode: "also"
          },
          {
            text: 'clause + とは: surprise ("to think that…!")',
            when: {
              prevPos: [
                "動詞",
                "形容詞",
                "助動詞"
              ]
            },
            mode: "override"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "愛【とは】何か。",
            "君【とは】話さない。",
            "彼が来る【とは】思わなかった。"
          ],
          miss: [
            "友達と話した。",
            "高い物がいいとは限らない。"
          ],
          meanings: [
            [
              "愛【とは】何か。",
              "defining X"
            ],
            [
              "愛【とは】何か。",
              "with X"
            ],
            [
              "彼が来る【とは】思わなかった。",
              "surprise"
            ],
            [
              "彼が来る【とは】思わなかった。",
              "!with X"
            ]
          ]
        },
        unless: {
          nextText: [
            "限ら",
            "限り",
            "言え",
            "いえ",
            "言って",
            "いって",
            "いう",
            "言う"
          ]
        }
      },
      {
        id: "to-mo",
        kind: "stacked",
        level: "N4",
        surfaces: [
          "とも"
        ],
        components: [
          "と",
          "も"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "with X too, also with X"
          },
          {
            text: "both / all (number or counter + とも: 二人とも)",
            when: {
              prevNumber: true
            },
            mode: "override"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "二人【とも】来た。",
            "三つ【とも】おいしい。",
            "彼【とも】話した。"
          ],
          miss: [
            "少なくとも三人いる。"
          ],
          meanings: [
            [
              "二人【とも】来た。",
              "both / all"
            ],
            [
              "彼【とも】話した。",
              "with X too"
            ]
          ]
        }
      },
      {
        id: "kara-wa",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "からは"
        ],
        components: [
          "から",
          "は"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "from X (as topic or contrast)"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "東京【からは】遠い。",
            "駅【からは】バスで行く。",
            "ここ【からは】見えない。"
          ],
          miss: [
            "暑いから、窓を開けた。"
          ]
        }
      },
      {
        id: "kara-mo",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "からも"
        ],
        components: [
          "から",
          "も"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "from X too, even from X"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "先生【からも】聞いた。",
            "海外【からも】客が来る。",
            "ここ【からも】見える。"
          ],
          miss: [
            "暑いからもう帰る。"
          ]
        }
      },
      {
        id: "made-wa",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "までは"
        ],
        components: [
          "まで",
          "は"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "up to / until X (as topic or contrast)"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "駅【までは】歩く。",
            "五時【までは】ここにいる。",
            "昨日【までは】元気だった。"
          ],
          miss: [
            "まだ来ない。"
          ]
        }
      },
      {
        id: "made-mo",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "までも"
        ],
        components: [
          "まで",
          "も"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "even X, even up to X"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "子供【までも】知っている。",
            "昨日【までも】雨だった。",
            "犬【までも】逃げた。"
          ],
          miss: [
            "言うまでもない。"
          ]
        }
      },
      {
        id: "e-wa",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "へは"
        ],
        components: [
          "へ",
          "は"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "to X (as topic or contrast)"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "学校【へは】行かない。",
            "東京【へは】新幹線で行く。",
            "海【へは】行ったことがない。"
          ],
          miss: [
            "へえ、そうなんだ。"
          ]
        }
      },
      {
        id: "e-mo",
        kind: "stacked",
        level: "N5",
        surfaces: [
          "へも"
        ],
        components: [
          "へ",
          "も"
        ],
        tokenPos: [
          "助詞,格助詞",
          "助詞,係助詞",
          "助詞,副助詞"
        ],
        meanings: [
          {
            text: "to X too"
          }
        ],
        replacesRules: [],
        tests: {
          match: [
            "大阪【へも】行った。",
            "北海道【へも】行きたい。",
            "そちら【へも】伺います。"
          ],
          miss: [
            "へえ、すごい。"
          ]
        }
      },
      {
        id: "ni-kawatte",
        kind: "compound",
        level: "N3",
        surfaces: [
          "に代わって",
          "に代わり",
          "に代わる",
          "にかわって",
          "にかわり",
          "に替わって",
          "に代わりまして"
        ],
        components: [
          "に",
          "代わって"
        ],
        if: {
          prevPos: [
            "名詞"
          ]
        },
        meanings: [
          {
            text: "on behalf of / in place of"
          }
        ],
        tests: {
          match: [
            "社長【に代わって】、私がご挨拶します。",
            "父【に代わり】、母が出席した。",
            "石油【に代わる】エネルギーを探す。",
            "部長【にかわって】説明します。"
          ],
          miss: [
            "信号が赤に変わって、止まった。",
            "雨が雪に変わった。"
          ]
        }
      },
      {
        id: "wo-nozoite",
        kind: "compound",
        level: "N3",
        surfaces: [
          "を除いて",
          "を除き",
          "を除く",
          "を除けば",
          "をのぞいて",
          "をのぞき"
        ],
        components: [
          "を",
          "除いて"
        ],
        meanings: [
          {
            text: "except (for)"
          }
        ],
        tests: {
          match: [
            "日曜日【を除いて】、毎日営業しています。",
            "一部【を除き】、工事は終わった。",
            "田中さん【を除く】全員が賛成した。",
            "雨の日【を除けば】、毎日歩いている。"
          ],
          miss: [
            "ごみを取り除いて、きれいにした。"
          ]
        }
      },
      {
        id: "no-moto-de",
        kind: "compound",
        level: "N2",
        surfaces: [
          "のもとで",
          "のもとに",
          "の下で",
          "の下に",
          "の元で",
          "の元に",
          "のもとでの"
        ],
        components: [
          "の",
          "もとで"
        ],
        if: {
          prevPos: [
            "名詞"
          ]
        },
        unless: {
          prevSurface: [
            "木",
            "机",
            "橋",
            "テーブル",
            "ベッド",
            "椅子",
            "いす",
            "屋根",
            "空",
            "傘",
            "雪",
            "布団",
            "窓",
            "桜",
            "床",
            "台",
            "石",
            "岩",
            "足",
            "目",
            "鼻",
            "腕",
            "線",
            "表",
            "皮膚",
            "水面",
            "地面"
          ]
        },
        meanings: [
          {
            text: "under (guidance / rule / condition of)"
          }
        ],
        tests: {
          match: [
            "先生の指導【のもとで】、研究を進めた。",
            "厳しい監視【の下に】置かれている。",
            "両親の愛情【のもとに】育った。",
            "新しい社長【の下で】働く。"
          ],
          miss: [
            "木の下で休んだ。",
            "机の下に猫がいる。"
          ]
        }
      },
      {
        id: "wo-zentei",
        kind: "compound",
        level: "N1",
        surfaces: [
          "を前提として",
          "を前提に",
          "を前提とした",
          "を前提とする",
          "を前提にして",
          "を前提にした"
        ],
        components: [
          "を",
          "前提として"
        ],
        meanings: [
          {
            text: "on the assumption of / on condition of"
          }
        ],
        tests: {
          match: [
            "結婚【を前提として】付き合っている。",
            "返済【を前提に】、お金を貸した。",
            "参加【を前提とした】計画だ。"
          ],
          miss: [
            "前提が間違っている。"
          ]
        }
      },
      {
        id: "wo-sakai-ni",
        kind: "compound",
        level: "N1",
        surfaces: [
          "を境に",
          "を境として",
          "を境にして",
          "をさかいに"
        ],
        components: [
          "を",
          "境に"
        ],
        meanings: [
          {
            text: "with X as the turning point"
          }
        ],
        tests: {
          match: [
            "あの日【を境に】、彼は変わった。",
            "病気【を境として】、生活が変わった。",
            "四月【を境にして】、値段が上がった。"
          ],
          miss: [
            "国境を越えた。"
          ]
        }
      },
      {
        id: "wo-hete",
        kind: "compound",
        level: "N1",
        surfaces: [
          "を経て",
          "を経た",
          "を経る",
          "を経ずに",
          "を経ないで"
        ],
        components: [
          "を",
          "経て"
        ],
        meanings: [
          {
            text: "via / after going through"
          }
        ],
        tests: {
          match: [
            "大阪【を経て】、東京に着いた。",
            "十年の歳月【を経て】、完成した。",
            "会議【を経た】上で決める。",
            "審査【を経ずに】採用された。"
          ],
          miss: [
            "時間が経った。"
          ]
        }
      },
      {
        id: "wo-ki-ni",
        kind: "compound",
        level: "N1",
        surfaces: [
          "を機に",
          "を機として",
          "を機にして"
        ],
        components: [
          "を",
          "機に"
        ],
        meanings: [
          {
            text: "taking (X) as the occasion to"
          }
        ],
        tests: {
          match: [
            "退職【を機に】、田舎に引っ越した。",
            "結婚【を機として】、たばこをやめた。",
            "入学【を機にして】、新しいパソコンを買った。"
          ],
          miss: [
            "機会があれば行きたい。"
          ]
        }
      },
      {
        id: "ni-matsuwaru",
        kind: "compound",
        level: "N1",
        surfaces: [
          "にまつわる",
          "にまつわって",
          "に纏わる"
        ],
        components: [
          "に",
          "まつわる"
        ],
        meanings: [
          {
            text: "connected with / surrounding"
          }
        ],
        tests: {
          match: [
            "この寺【にまつわる】伝説を聞いた。",
            "お金【にまつわる】トラブルが多い。",
            "名前【にまつわる】話をしよう。"
          ],
          miss: [
            "この寺について話した。"
          ]
        }
      },
      {
        id: "ni-nottotte",
        kind: "compound",
        level: "N1",
        surfaces: [
          "に則って",
          "に則り",
          "に則った",
          "にのっとって",
          "にのっとり"
        ],
        components: [
          "に",
          "則って"
        ],
        meanings: [
          {
            text: "in accordance with"
          }
        ],
        tests: {
          match: [
            "規則【に則って】処理する。",
            "伝統【に則り】、式を行った。",
            "法律【に則った】手続き。"
          ],
          miss: [
            "規則に従って処理する。"
          ]
        }
      },
      {
        id: "ni-sakigakete",
        kind: "compound",
        level: "N1",
        surfaces: [
          "に先駆けて",
          "に先駆け",
          "に先がけて",
          "にさきがけて"
        ],
        components: [
          "に",
          "先駆けて"
        ],
        meanings: [
          {
            text: "ahead of / before (others)"
          }
        ],
        tests: {
          match: [
            "他社【に先駆けて】、新製品を発売した。",
            "全国【に先駆け】、制度を導入した。",
            "春【に先がけて】、梅が咲いた。"
          ],
          miss: [
            "他社より先に発売した。"
          ]
        }
      },
      {
        id: "ni-terashite",
        kind: "compound",
        level: "N1",
        surfaces: [
          "に照らして",
          "に照らし",
          "に照らせば",
          "に照らしても",
          "に照らすと"
        ],
        components: [
          "に",
          "照らして"
        ],
        meanings: [
          {
            text: "in light of / against (rules)"
          }
        ],
        tests: {
          match: [
            "法律【に照らして】判断する。",
            "経験【に照らせば】、これは無理だ。",
            "基準【に照らし】、審査します。"
          ],
          miss: [
            "ライトで道を照らした。"
          ]
        }
      },
      {
        id: "wo-kaerimizu",
        kind: "compound",
        level: "N1",
        surfaces: [
          "を顧みず",
          "を顧みずに",
          "をかえりみず",
          "を省みず"
        ],
        components: [
          "を",
          "顧みず"
        ],
        meanings: [
          {
            text: "without regard for"
          }
        ],
        tests: {
          match: [
            "危険【を顧みず】、子供を助けた。",
            "家族【を顧みずに】働き続けた。",
            "自分の身【をかえりみず】、火の中に入った。"
          ],
          miss: [
            "過去を振り返る。"
          ]
        }
      },
      {
        id: "wo-kanete",
        kind: "compound",
        level: "N1",
        surfaces: [
          "を兼ねて",
          "を兼ねた",
          "を兼ね",
          "をかねて"
        ],
        components: [
          "を",
          "兼ねて"
        ],
        meanings: [
          {
            text: "also serving as / combined with"
          }
        ],
        tests: {
          match: [
            "散歩【を兼ねて】、買い物に行く。",
            "趣味と実益【を兼ねた】仕事だ。",
            "観光【を兼ね】、京都に出張した。"
          ],
          miss: [
            "彼は社長と部長を兼任している。"
          ]
        }
      }
    ]
  };

  // src/core/patterns.js
  var SENT_END = /^[。！？!?\n]$/;
  function compilePatterns(data) {
    const questionWords = new Set(data.questionWords || []);
    const list = (data.patterns || []).map((p) => ({
      ...p,
      surfaces: [...p.surfaces].sort((a, b) => b.length - a.length),
      weak: false,
      // patterns nest with longer numbered points (では inside 〜ではない) rather than hide
      subsumes: /* @__PURE__ */ new Set(),
      isPattern: true
    }));
    return { list, byId: new Map(list.map((p) => [p.id, p])), questionWords, particleRules: data.particleRules || {} };
  }
  function isNumberTok(t) {
    return t.p.startsWith("名詞,数") || t.p.startsWith("名詞,接尾,助数詞") || /^[0-9０-９一二三四五六七八九十百千万]+[人つ個本枚匹台回度]?$/.test(t.s);
  }
  function evalCond(c, ctx) {
    if (!c) return true;
    const { toks, i, j, qw, text, end } = ctx;
    const prev = toks[i - 1];
    if (c.any && !c.any.some((x) => evalCond(x, ctx))) return false;
    if (c.not && evalCond(c.not, ctx)) return false;
    if (c.prevPos && !(prev && c.prevPos.some((v) => prev.p.startsWith(v)))) return false;
    if (c.prevForm && !(prev && c.prevForm.some((v) => prev.f.startsWith(v)))) return false;
    if (c.prevSurface && !(prev && c.prevSurface.includes(prev.s))) return false;
    if (c.prevBase && !(prev && c.prevBase.includes(prev.b))) return false;
    if (c.prevQuestionWord && !(prev && (qw.has(prev.s) || qw.has(prev.b)))) return false;
    if (c.prevNumber && !(prev && isNumberTok(prev))) return false;
    if (c.sentenceStart) {
      for (let k = 0; k < i; k++) if (!toks[k].p.startsWith("記号")) return false;
    }
    if (c.nextText) {
      const after = text.slice(end);
      if (!c.nextText.some((v) => after.startsWith(v))) return false;
    }
    if (c.nextBase) {
      const win = c.nextWindow || 4;
      let ok = false;
      for (let k = j; k < toks.length && k < j + win; k++) {
        if (SENT_END.test(toks[k].s)) break;
        if (c.nextBase.includes(toks[k].b) || c.nextBase.includes(toks[k].s)) {
          ok = true;
          break;
        }
      }
      if (!ok) return false;
    }
    return true;
  }
  function selectMeanings(p, ctx) {
    const overrides = [];
    const also = [];
    const defaults = [];
    p.meanings.forEach((m, k) => {
      if (!m.when) defaults.push(k);
      else if (evalCond(m.when, ctx)) (m.mode === "also" ? also : overrides).push(k);
    });
    return overrides.length ? overrides : [...defaults, ...also];
  }
  function matchPatterns(cp, toks, text) {
    if (!cp || !cp.list.length) return [];
    const cands = [];
    for (let i = 0; i < toks.length; i++) {
      for (const p of cp.list) {
        for (const surf of p.surfaces) {
          if (!text.startsWith(surf, toks[i].start)) continue;
          let j = i;
          let len = 0;
          while (j < toks.length && len < surf.length) {
            len += toks[j].s.length;
            j++;
          }
          if (len !== surf.length) continue;
          if (p.tokenPos) {
            let ok = true;
            for (let k = i; k < j; k++) if (!p.tokenPos.some((v) => toks[k].p.startsWith(v))) {
              ok = false;
              break;
            }
            if (!ok) continue;
          }
          const ctx = { toks, i, j, qw: cp.questionWords, text, end: toks[j - 1].end };
          if (p.if && !evalCond(p.if, ctx)) continue;
          if (p.unless && evalCond(p.unless, ctx)) continue;
          cands.push({ p, i, j, len, ctx });
          break;
        }
      }
    }
    cands.sort((a, b) => b.len - a.len || a.i - b.i);
    const taken = new Uint8Array(toks.length);
    const out = [];
    for (const c of cands) {
      let free = true;
      for (let k = c.i; k < c.j; k++) if (taken[k]) {
        free = false;
        break;
      }
      if (!free) continue;
      for (let k = c.i; k < c.j; k++) taken[k] = 1;
      const start = toks[c.i].start;
      const end = toks[c.j - 1].end;
      out.push({ id: c.p.id, segs: [[start, end]], start, end, tokFrom: c.i, tokTo: c.j, meanings: selectMeanings(c.p, c.ctx), pattern: true });
    }
    return out.sort((a, b) => a.start - b.start);
  }

  // src/core/engine.js
  var SENT_END2 = /^[。！？!?\n]$/;
  function compileRules(rulesFile) {
    const macros = rulesFile.macros || {};
    const compiled2 = [];
    for (const [id, r] of Object.entries(rulesFile.rules)) {
      if (!r.supported) continue;
      const seqs = (r.alts || [r.seq]).filter(Boolean);
      if (!seqs.length) continue;
      try {
        const alts = seqs.map((s) => compileSeq(s, macros, 0));
        compiled2.push({
          id: String(id),
          alts,
          subsumes: new Set((r.subsumes || []).map(String)),
          weak: !!r.weak,
          // optional sentence-level guards (regex source strings in the rule)
          ifSentence: r.ifSentence ? new RegExp(r.ifSentence) : null,
          unlessSentence: r.unlessSentence ? new RegExp(r.unlessSentence) : null,
          req: alts.map(requiredAtoms)
        });
      } catch (e) {
        throw new Error(`rule #${id}: ${e.message}`);
      }
    }
    return compiled2;
  }
  function compileSeq(seq, macros, depth) {
    if (depth > 8) throw new Error("macro recursion too deep");
    const out = [];
    for (const el2 of seq) out.push(compileEl(el2, macros, depth));
    return out;
  }
  function compileEl(el2, macros, depth) {
    if (Array.isArray(el2)) return { kind: "group", alts: [compileSeq(el2, macros, depth + 1)], min: 1, max: 1, mark: true };
    if (typeof el2 === "object" && el2.look) {
      const inner = { kind: "group", alts: [compileSeq(el2.seq, macros, depth + 1)], min: 1, max: 1, mark: false };
      return { kind: "look", behind: el2.look.startsWith("<"), neg: el2.look.endsWith("!"), inner };
    }
    if (typeof el2 === "object") {
      const [min2, max2] = quant(el2.q || "");
      const alts = (el2.alt || [el2.seq]).map((s2) => compileSeq(s2, macros, depth + 1));
      return { kind: "group", alts, min: min2, max: max2, mark: el2.mark !== false };
    }
    let s = String(el2).trim();
    const lk = /^\?(<?)([=!])/.exec(s);
    if (lk) {
      const inner = compileEl(s.slice(lk[0].length), macros, depth);
      return { kind: "look", behind: lk[1] === "<", neg: lk[2] === "!", inner };
    }
    let mark = true;
    if (s.startsWith("~")) {
      mark = false;
      s = s.slice(1);
    }
    if (s.includes("||")) {
      const parts = s.split("||").map((x) => x.trim());
      let q2 = "";
      const qm2 = /(\{\d+,\d+\}|[?*+])$/.exec(parts[parts.length - 1]);
      if (qm2) {
        q2 = qm2[0];
        parts[parts.length - 1] = parts[parts.length - 1].slice(0, -q2.length);
      }
      const [min2, max2] = quant(q2);
      return { kind: "group", alts: parts.map((x) => [compileEl(x, macros, depth + 1)]), min: min2, max: max2, mark };
    }
    let q = "";
    const qm = /(\{\d+,\d+\}|[?*+])$/.exec(s);
    if (qm && s.length > qm[0].length) {
      q = qm[0];
      s = s.slice(0, -q.length);
    }
    const [min, max] = quant(q);
    if (s.startsWith("gap:")) return { kind: "gap", max: parseInt(s.slice(4), 10) || 5 };
    if (s.startsWith("$")) {
      const amp = s.indexOf("&");
      const name = amp < 0 ? s.slice(1) : s.slice(1, amp);
      const m = macros[name];
      if (m === void 0) throw new Error(`unknown macro $${name}`);
      if (amp >= 0) {
        if (typeof m !== "string") throw new Error(`macro $${name} is not a single token; cannot add conditions`);
        return compileEl((mark ? "" : "~") + m + s.slice(amp) + q, macros, depth + 1);
      }
      const inner = Array.isArray(m) ? m : [m];
      const altsDef = typeof m === "object" && !Array.isArray(m) ? m.alt : null;
      const alts = altsDef ? altsDef.map((a) => compileSeq(a, macros, depth + 1)) : [compileSeq(inner, macros, depth + 1)];
      return { kind: "group", alts, min, max, mark };
    }
    if (s === "_") return { kind: "tok", conds: [], min, max, mark };
    const conds = s.split("&").map(parseCond);
    const text = conds.find((c) => c.key === "T");
    if (text) return { kind: "text", values: [...text.values].sort((a, b) => b.length - a.length), conds: conds.filter((c) => c !== text), min: Math.min(min, 1), max: 1, mark };
    return { kind: "tok", conds, min, max, mark };
  }
  function quant(q) {
    if (q === "?") return [0, 1];
    if (q === "*") return [0, 50];
    if (q === "+") return [1, 50];
    const m = /^\{(\d+),(\d+)\}$/.exec(q);
    if (m) return [parseInt(m[1], 10), parseInt(m[2], 10)];
    return [1, 1];
  }
  function parseCond(c) {
    let neg = false;
    if (c.startsWith("!")) {
      neg = true;
      c = c.slice(1);
    }
    let key = "s";
    const m = /^([sbpftrTxX]):/.exec(c);
    if (m) {
      key = m[1];
      c = c.slice(2);
    }
    if (key === "x" || key === "X") return { key, neg, re: new RegExp(c) };
    return { key, neg, values: c.split("|") };
  }
  function testCond(tok, c) {
    let ok;
    switch (c.key) {
      case "s":
        ok = c.values.includes(tok.s);
        break;
      case "b":
        ok = c.values.includes(tok.b);
        break;
      case "r":
        ok = c.values.includes(tok.r);
        break;
      case "p":
        ok = c.values.some((v) => tok.p.startsWith(v));
        break;
      case "f":
        ok = c.values.some((v) => tok.f.startsWith(v));
        break;
      case "t":
        ok = c.values.some((v) => tok.t.startsWith(v));
        break;
      case "x":
        ok = c.re.test(tok.s);
        break;
      case "X":
        ok = c.re.test(tok.b);
        break;
      default:
        ok = false;
    }
    return c.neg ? !ok : ok;
  }
  function testTok(tok, conds) {
    if (!tok) return false;
    for (const c of conds) if (!testCond(tok, c)) return false;
    return true;
  }
  function requiredAtoms(seq) {
    const atoms = [];
    for (const el2 of seq) {
      if (el2.kind === "tok" && el2.min > 0) {
        const c = el2.conds.find((x) => !x.neg && (x.key === "s" || x.key === "b"));
        if (c) atoms.push(c.values);
      } else if (el2.kind === "text" && el2.min > 0) {
        atoms.push(el2.values.map((v) => v[0]));
      }
    }
    return atoms;
  }
  function passesPrefilter(atomSets, sentence) {
    outer: for (const atoms of atomSets) {
      for (const vals of atoms) {
        let any = false;
        for (const v of vals) {
          if (sentence.words.has(v) || sentence.text.includes(v)) {
            any = true;
            break;
          }
        }
        if (!any) continue outer;
      }
      return true;
    }
    return false;
  }
  function normalizeTokens(kTokens) {
    let pos = 0;
    return kTokens.map((k) => {
      const start = typeof k.word_position === "number" ? k.word_position - 1 : pos;
      const s = k.surface_form;
      pos = start + s.length;
      const b = k.basic_form && k.basic_form !== "*" ? k.basic_form : s;
      const p = [k.pos, k.pos_detail_1, k.pos_detail_2, k.pos_detail_3].join(",");
      return { s, b, p, f: k.conjugated_form || "*", t: k.conjugated_type || "*", r: k.reading || "", start, end: start + s.length };
    });
  }
  function matchSentence(compiled2, toks, text, patterns2) {
    const sentence = { text, words: /* @__PURE__ */ new Set() };
    for (const t of toks) {
      sentence.words.add(t.s);
      sentence.words.add(t.b);
    }
    const raw = [];
    for (const rule of compiled2) {
      if (!passesPrefilter(rule.req, sentence)) continue;
      if (rule.ifSentence && !rule.ifSentence.test(text)) continue;
      if (rule.unlessSentence && rule.unlessSentence.test(text)) continue;
      for (const seq of rule.alts) {
        for (let i = 0; i < toks.length; i++) {
          const res = matchAt(seq, toks, i);
          if (res) {
            const m = toMatch(rule.id, res, toks);
            if (m) raw.push(m);
          }
        }
      }
    }
    const pms = patterns2 ? matchPatterns(patterns2, toks, text) : [];
    if (!pms.length) return dedupeSelf(raw);
    const sub = new Map(compiled2.map((r) => [r.id, r.subsumes]));
    const kept = raw.filter((m) => !pms.some((pm) => m.start >= pm.start && m.end <= pm.end && !sub.get(m.id)?.has(pm.id)));
    return [...dedupeSelf(kept), ...pms];
  }
  function matchAt(seq, toks, i) {
    let result = null;
    run(seq, 0, i, [], true, toks, (ti, marks) => {
      result = { from: i, to: ti, marks };
      return true;
    });
    return result;
  }
  function run(seq, ei, ti, marks, markOn, toks, k) {
    if (ei === seq.length) return k(ti, marks);
    const el2 = seq[ei];
    const next = (ti2, marks2) => run(seq, ei + 1, ti2, marks2, markOn, toks, k);
    switch (el2.kind) {
      case "tok": {
        let n = 0;
        while (n < el2.max && ti + n < toks.length && testTok(toks[ti + n], el2.conds)) n++;
        for (let c = n; c >= el2.min; c--) {
          const add = [];
          for (let j = 0; j < c; j++) add.push([ti + j, markOn && el2.mark]);
          if (next(ti + c, marks.concat(add))) return true;
        }
        return false;
      }
      case "text": {
        for (const v of el2.values) {
          let acc = "";
          let j = ti;
          while (j < toks.length && acc.length < v.length) {
            acc += toks[j].s;
            j++;
          }
          if (acc === v && (el2.conds.length === 0 || testTok(toks[ti], el2.conds))) {
            const add = [];
            for (let x = ti; x < j; x++) add.push([x, markOn && el2.mark]);
            if (next(j, marks.concat(add))) return true;
          }
        }
        if (el2.min === 0) return next(ti, marks);
        return false;
      }
      case "gap": {
        for (let c = 0; c <= el2.max; c++) {
          if (c > 0) {
            const t = toks[ti + c - 1];
            if (!t || SENT_END2.test(t.s)) return false;
          }
          const add = [];
          for (let j = 0; j < c; j++) add.push([ti + j, false]);
          if (next(ti + c, marks.concat(add))) return true;
        }
        return false;
      }
      case "look": {
        const idx = el2.behind ? ti - 1 : ti;
        let ok;
        if (el2.inner.kind === "tok") ok = testTok(toks[idx], el2.inner.conds);
        else if (el2.inner.kind === "text") {
          ok = false;
          for (const v of el2.inner.values) {
            if (el2.behind) {
              let acc = "";
              let j = idx;
              while (j >= 0 && acc.length < v.length) {
                acc = toks[j].s + acc;
                j--;
              }
              if (acc === v) ok = true;
            } else {
              let acc = "";
              let j = idx;
              while (j < toks.length && acc.length < v.length) {
                acc += toks[j].s;
                j++;
              }
              if (acc === v) ok = true;
            }
          }
        } else {
          ok = false;
          if (!el2.behind) run([el2.inner], 0, ti, [], false, toks, () => {
            ok = true;
            return true;
          });
        }
        if (ok === el2.neg) return false;
        return next(ti, marks);
      }
      case "group": {
        const rep = (count, ti2, marks2) => {
          if (count < el2.max) {
            for (const alt of el2.alts) {
              const stop = run(alt, 0, ti2, marks2, markOn && el2.mark, toks, (ti3, marks3) => {
                if (ti3 === ti2 && count >= el2.min) return false;
                return rep(count + 1, ti3, marks3);
              });
              if (stop) return true;
            }
          }
          if (count >= el2.min) return next(ti2, marks2);
          return false;
        };
        return rep(0, ti, marks);
      }
      default:
        throw new Error("bad element " + el2.kind);
    }
  }
  function toMatch(id, res, toks) {
    const marked = res.marks.filter((m) => m[1]).map((m) => m[0]).sort((a, b) => a - b);
    if (!marked.length) return null;
    const segs = [];
    for (const ti of marked) {
      const t = toks[ti];
      const last = segs[segs.length - 1];
      if (last && last[1] === t.start) last[1] = t.end;
      else if (!last || last[1] < t.start) segs.push([t.start, t.end]);
    }
    return { id, segs, start: segs[0][0], end: segs[segs.length - 1][1] };
  }
  function markedLen(m) {
    return m.segs.reduce((a, s) => a + s[1] - s[0], 0);
  }
  function covers(a, b) {
    return b.segs.every((s) => s[0] >= a.start && s[1] <= a.end);
  }
  function overlaps(a, b) {
    return a.segs.some((x) => b.segs.some((y) => x[0] < y[1] && y[0] < x[1]));
  }
  function dedupeSelf(raw) {
    raw.sort((a, b) => a.start - b.start || markedLen(b) - markedLen(a));
    const kept = [];
    for (const m of raw) {
      const i = kept.findIndex((k) => k.id === m.id && overlaps(k, m));
      if (i < 0) kept.push(m);
      else if (markedLen(m) > markedLen(kept[i])) kept[i] = m;
    }
    return kept;
  }
  function resolveMatches(matches, rulesById, isShown2 = () => true) {
    const shown = matches.filter((m) => isShown2(m.id));
    return shown.filter((m) => {
      const r = rulesById.get(m.id);
      return !shown.some((o) => {
        if (o === m || !covers(o, m)) return false;
        const ro = rulesById.get(o.id);
        if (ro.subsumes.has(m.id)) return true;
        return r.weak && markedLen(o) > markedLen(m);
      });
    });
  }
  function splitSentences(text, maxLen = 160) {
    const out = [];
    let start = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const isEnd = /[。！？!?\n]/.test(ch);
      if (isEnd || i - start + 1 >= maxLen) {
        let end = i + 1;
        while (end < text.length && /[」』）)】〕"’”]/.test(text[end])) end++;
        out.push([start, end]);
        start = end;
        i = end - 1;
      }
    }
    if (start < text.length) out.push([start, text.length]);
    return out;
  }

  // src/runtime/dict.js
  var import_DictionaryLoader = __toESM(require_DictionaryLoader(), 1);
  var import_Tokenizer = __toESM(require_Tokenizer(), 1);
  var DICT_VERSION = "kuromoji-0.1.2";
  var DICT_BASE = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/";
  var DICT_FILES = [
    "base.dat.gz",
    "check.dat.gz",
    "tid.dat.gz",
    "tid_pos.dat.gz",
    "tid_map.dat.gz",
    "cc.dat.gz",
    "unk.dat.gz",
    "unk_pos.dat.gz",
    "unk_map.dat.gz",
    "unk_char.dat.gz",
    "unk_compat.dat.gz",
    "unk_invoke.dat.gz"
  ];
  var APPROX_TOTAL = 178e5;
  var DB_NAME = "jgh-dictionary";
  var STORE = "files";
  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function idb(db, mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      const out = fn(store);
      tx.oncomplete = () => resolve(out && "result" in out ? out.result : void 0);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }
  async function readCache(db) {
    const version = await idb(db, "readonly", (s) => s.get("version"));
    if (version !== DICT_VERSION) return null;
    const files = {};
    for (const f of DICT_FILES) {
      const buf = await idb(db, "readonly", (s) => s.get(f));
      if (!buf) return null;
      files[f] = buf;
    }
    return files;
  }
  async function writeCache(db, files) {
    await idb(db, "readwrite", (s) => {
      for (const [k, v] of Object.entries(files)) s.put(v, k);
      s.put(DICT_VERSION, "version");
    });
  }
  function download(url, onProgress) {
    return new Promise((resolve, reject) => {
      const gmXhr = typeof GM_xmlhttpRequest === "function" ? GM_xmlhttpRequest : typeof GM !== "undefined" && GM.xmlHttpRequest ? GM.xmlHttpRequest : null;
      if (gmXhr) {
        gmXhr({
          method: "GET",
          url,
          responseType: "arraybuffer",
          onprogress: (e) => onProgress(e.loaded || 0),
          onload: (r) => r.status >= 200 && r.status < 300 && r.response ? resolve(r.response) : reject(new Error(`HTTP ${r.status} for ${url}`)),
          onerror: () => reject(new Error("network error for " + url)),
          ontimeout: () => reject(new Error("timeout for " + url))
        });
      } else {
        fetch(url).then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
          return r.arrayBuffer();
        }).then(resolve, reject);
      }
    });
  }
  async function gunzip(buf) {
    const bytes = new Uint8Array(buf);
    if (bytes[0] !== 31 || bytes[1] !== 139) return buf;
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  }
  async function loadTokenizer(ui2) {
    let db = null;
    let files = null;
    try {
      db = await openDb();
      files = await readCache(db);
    } catch (e) {
      console.warn("[grammar-highlighter] IndexedDB unavailable, dictionary will not be cached", e);
    }
    if (!files) {
      ui2.progress(0);
      const loaded = {};
      files = {};
      let total = 0;
      for (const f of DICT_FILES) {
        files[f] = await download(DICT_BASE + f, (n) => {
          loaded[f] = n;
          total = Object.values(loaded).reduce((a, b) => a + b, 0);
          ui2.progress(Math.min(0.99, total / APPROX_TOTAL));
        });
        loaded[f] = files[f].byteLength;
      }
      if (db) {
        try {
          await writeCache(db, files);
        } catch (e) {
          console.warn("[grammar-highlighter] could not cache dictionary", e);
        }
      }
      ui2.done();
    }
    const inflated = {};
    await Promise.all(DICT_FILES.map(async (f) => {
      inflated[f] = await gunzip(files[f]);
    }));
    const loader = new import_DictionaryLoader.default("");
    loader.loadArrayBuffer = (file, cb) => {
      const name = file.split("/").pop();
      if (inflated[name]) cb(null, inflated[name]);
      else cb(new Error("missing dictionary file " + name));
    };
    const dic = await new Promise((resolve, reject) => loader.load((err, d) => err ? reject(err) : resolve(d)));
    return new import_Tokenizer.default(dic);
  }

  // src/runtime/textmap.js
  var UI_ATTR = "data-jgh-ui";
  var BLOCK_TAGS = /* @__PURE__ */ new Set([
    "P",
    "DIV",
    "LI",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "TD",
    "TH",
    "DD",
    "DT",
    "BLOCKQUOTE",
    "SECTION",
    "ARTICLE",
    "MAIN",
    "ASIDE",
    "HEADER",
    "FOOTER",
    "BODY",
    "PRE",
    "FIGCAPTION",
    "CAPTION",
    "SUMMARY",
    "DETAILS",
    "NAV",
    "FORM",
    "TABLE",
    "UL",
    "OL",
    "DL",
    "ADDRESS",
    "FIGURE"
  ]);
  var SKIP_TAGS = /* @__PURE__ */ new Set([
    "RT",
    "RP",
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "TEXTAREA",
    "INPUT",
    "SELECT",
    "OPTION",
    "TITLE",
    "TEMPLATE",
    "IFRAME",
    "SVG",
    "MATH",
    "CANVAS",
    "VIDEO",
    "AUDIO",
    "BUTTON"
  ]);
  var KANA_RE = /[぀-ヿ]/;
  function isBlockEl(el2) {
    return BLOCK_TAGS.has(el2.nodeName.toUpperCase());
  }
  function skipEl(el2) {
    return SKIP_TAGS.has(el2.nodeName.toUpperCase()) || el2.hasAttribute(UI_ATTR) || el2.isContentEditable;
  }
  function findBlock(node, root) {
    let el2 = node.nodeType === 1 ? node : node.parentElement;
    while (el2) {
      if (skipEl(el2)) return null;
      if (isBlockEl(el2) || el2 === root) return el2;
      el2 = el2.parentElement;
    }
    return null;
  }
  function looksJapanese(s) {
    return KANA_RE.test(s);
  }
  function collectBlock(block) {
    const nodes = [];
    let text = "";
    const nodeIdx = [];
    const offs = [];
    const walker = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (n.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
        if (n === block) return NodeFilter.FILTER_SKIP;
        if (skipEl(n) || isBlockEl(n)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_SKIP;
      }
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const v = n.nodeValue;
      if (!v) continue;
      const ni = nodes.length;
      nodes.push(n);
      for (let i = 0; i < v.length; i++) {
        const c = v.charCodeAt(i);
        if (c === 32 || c === 10 || c === 13 || c === 9) continue;
        text += v[i];
        nodeIdx.push(ni);
        offs.push(i);
      }
    }
    return { text, nodes, nodeIdx: Int32Array.from(nodeIdx), offs: Int32Array.from(offs) };
  }
  function segmentToRanges(map, a, b, doc) {
    const out = [];
    let i = a;
    while (i < b) {
      const ni = map.nodeIdx[i];
      let j = i;
      while (j + 1 < b && map.nodeIdx[j + 1] === ni) j++;
      const node = map.nodes[ni];
      if (node.isConnected) {
        const r = doc.createRange();
        r.setStart(node, map.offs[i]);
        r.setEnd(node, map.offs[j] + 1);
        out.push(r);
      }
      i = j + 1;
    }
    return out;
  }

  // src/runtime/render.js
  var PALETTE = [
    [74, 144, 226],
    // blue
    [232, 152, 48],
    // amber
    [76, 175, 80],
    // green
    [156, 110, 214],
    // purple
    [38, 166, 154],
    // teal
    [229, 115, 145],
    // rose
    [160, 170, 50],
    // olive
    [196, 128, 82],
    // clay
    [79, 179, 217],
    // sky
    [121, 134, 203],
    // indigo
    [239, 125, 95],
    // coral
    [120, 144, 156]
    // slate
  ];
  var rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
  function paletteCss(prefix) {
    let css = "";
    PALETTE.forEach((c, i) => {
      css += `::highlight(${prefix}s${i}){background-color:${rgba(c, 0.3)};text-decoration:underline 2px ${rgba(c, 0.95)};}
`;
      css += `.${prefix}w.${prefix}s${i}{background-color:${rgba(c, 0.3)};text-decoration:underline 2px ${rgba(c, 0.95)};}
`;
    });
    css += `::highlight(${prefix}faint){background-color:rgba(128,128,128,0.10);text-decoration:underline dotted 1px rgba(128,128,128,0.85);}
`;
    css += `.${prefix}w.${prefix}faint{text-decoration:underline dotted 1px rgba(128,128,128,0.85);}
`;
    css += `.${prefix}w{cursor:pointer;border-radius:2px;}
`;
    return css;
  }
  function swatch(i) {
    return rgba(PALETTE[i % PALETTE.length], 0.55);
  }
  var HighlightRenderer = class {
    static supported() {
      return typeof CSS !== "undefined" && CSS.highlights && typeof Highlight === "function";
    }
    constructor(prefix) {
      this.prefix = prefix;
      this.hl = /* @__PURE__ */ new Map();
      for (let i = 0; i < PALETTE.length; i++) this.hl.set(`s${i}`, this._make(`s${i}`, 1));
      this.hl.set("faint", this._make("faint", 0));
    }
    _make(key, priority) {
      const h = new Highlight();
      h.priority = priority;
      CSS.highlights.set(this.prefix + key, h);
      return h;
    }
    // state.map: text map; items: [{ match, style }]; style: 's3' | 'faint'
    render(state, items, doc) {
      this.clear(state);
      state.painted = [];
      for (const it of items) {
        const ranges = [];
        for (const [a, b] of it.match.segs) ranges.push(...segmentToRanges(state.map, a, b, doc));
        const h = this.hl.get(it.style);
        for (const r of ranges) h.add(r);
        state.painted.push({ ...it, ranges });
      }
    }
    clear(state) {
      if (!state.painted) return;
      for (const p of state.painted) {
        const h = this.hl.get(p.style);
        for (const r of p.ranges) h.delete(r);
      }
      state.painted = null;
    }
    // Which painted items lie under the viewport point (x, y)?
    hitTest(state, x, y) {
      if (!state.painted) return [];
      const hits = [];
      for (const p of state.painted) {
        for (const r of p.ranges) {
          if (rectsContain(r.getClientRects(), x, y)) {
            hits.push(p);
            break;
          }
        }
      }
      return hits;
    }
    destroy() {
      for (const k of this.hl.keys()) CSS.highlights.delete(this.prefix + k);
    }
  };
  var WrapRenderer = class {
    constructor(prefix, beforeMutate, afterMutate) {
      this.prefix = prefix;
      this.before = beforeMutate;
      this.after = afterMutate;
    }
    render(state, items, doc) {
      this.clear(state);
      state.painted = [];
      const jobs = [];
      items.forEach((it, k) => {
        const p = { ...it, spans: [] };
        state.painted.push(p);
        for (const [a, b] of it.match.segs) for (const r of segmentToRanges(state.map, a, b, doc)) jobs.push({ r, p, k });
      });
      jobs.sort((x, y) => -x.r.compareBoundaryPoints(Range.START_TO_START, y.r));
      this.before();
      for (const { r, p, k } of jobs) {
        const span = doc.createElement("span");
        span.className = `${this.prefix}w ${this.prefix}${p.style}`;
        span.dataset.jghItem = String(k);
        try {
          r.surroundContents(span);
          p.spans.push(span);
        } catch (e) {
        }
      }
      this.after();
      state.mapStale = true;
    }
    clear(state) {
      if (!state.painted) return;
      this.before();
      for (const p of state.painted) {
        for (const s of p.spans) {
          const parent = s.parentNode;
          if (!parent) continue;
          while (s.firstChild) parent.insertBefore(s.firstChild, s);
          parent.removeChild(s);
          parent.normalize();
        }
      }
      this.after();
      state.painted = null;
      state.mapStale = true;
    }
    hitTest(state, x, y, target) {
      if (!state.painted || !target) return [];
      const hits = [];
      for (let el2 = target.closest(`.${this.prefix}w`); el2; el2 = el2.parentElement && el2.parentElement.closest(`.${this.prefix}w`)) {
        const p = state.painted[+el2.dataset.jghItem];
        if (p && !hits.includes(p)) hits.push(p);
      }
      return hits;
    }
    destroy() {
    }
  };
  function rectsContain(rects, x, y) {
    for (const r of rects) {
      if (x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 1 && y <= r.bottom + 1) return true;
    }
    return false;
  }

  // src/runtime/ui.js
  var CSS2 = `
:host { all: initial; }
* { box-sizing: border-box; }
.root { writing-mode: horizontal-tb; direction: ltr; font: 14px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans JP", sans-serif; }
.light { --bg: #fdfcf9; --fg: #22201c; --muted: #6b6760; --line: #d9d4ca; --accent: #3d7bd9; --btn: #efebe3; }
.dark  { --bg: #26282b; --fg: #e9e6df; --muted: #a29d94; --line: #44474c; --accent: #7aa7ee; --btn: #34373b; }
.popup { position: fixed; z-index: 2147483646; max-width: min(340px, calc(100vw - 16px)); background: var(--bg); color: var(--fg);
  border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 6px 24px rgba(0,0,0,.25); padding: 10px 12px; }
.item + .item { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 8px; }
.head { display: flex; gap: 8px; align-items: baseline; }
.dot { width: 10px; height: 10px; border-radius: 50%; flex: none; align-self: center; }
.id { color: var(--muted); font-variant-numeric: tabular-nums; }
.pat { font-weight: 600; font-size: 15px; }
.mean { margin-top: 2px; }
.span { margin-top: 4px; color: var(--muted); font-size: 13px; }
.span b { color: var(--fg); font-weight: 600; }
.stage { margin-left: auto; font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
.fab { position: fixed; left: 10px; bottom: 44px; z-index: 2147483645; width: 34px; height: 34px; border-radius: 50%;
  border: 1px solid var(--line); background: var(--bg); color: var(--fg); opacity: .55; font: 600 15px/32px "Noto Sans JP", sans-serif;
  text-align: center; padding: 0; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,.2); }
.fab:active { opacity: 1; }
.fab.off { text-decoration: line-through; }
.overlay { position: fixed; inset: 0; z-index: 2147483647; background: rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; padding: 16px; }
.panel { background: var(--bg); color: var(--fg); border-radius: 12px; width: min(460px, 100%); max-height: calc(100vh - 32px); overflow: auto; padding: 16px; box-shadow: 0 10px 40px rgba(0,0,0,.35); }
.panel h2 { margin: 0 0 12px; font-size: 17px; }
.panel.wide { width: min(940px, 100%); }
.seen { margin-top: 4px; color: var(--muted); font-size: 12.5px; }
.xscroll { overflow: auto; max-height: 62vh; border: 1px solid var(--line); border-radius: 8px; }
.stats { border-collapse: collapse; font-size: 12.5px; width: 100%; font-variant-numeric: tabular-nums; }
.stats th, .stats td { padding: 4px 6px; border-bottom: 1px solid var(--line); text-align: right; white-space: nowrap; }
.stats th { position: sticky; top: 0; background: var(--bg); color: var(--muted); font-weight: 500; cursor: pointer; user-select: none; }
.stats th.on { color: var(--fg); }
.stats .l { text-align: left; }
.stats td.pat { white-space: normal; min-width: 9em; }
.stats tr.zero td { color: var(--muted); }
.fchips .lbl { align-self: center; color: var(--muted); font-size: 12.5px; margin-right: 2px; }
.panel h3 { margin: 16px 0 6px; font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; }
.row label { flex: 1; }
.btn { background: var(--btn); color: var(--fg); border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; font: inherit; cursor: pointer; }
.btn.primary { background: var(--accent); color: #fff; border-color: transparent; }
textarea { width: 100%; min-height: 56px; font: inherit; color: var(--fg); background: var(--btn); border: 1px solid var(--line); border-radius: 8px; padding: 8px; }
.note { color: var(--muted); font-size: 12.5px; }
.warn { color: #c0392b; font-size: 12.5px; }
.dark .warn { color: #f08070; }
.legend { display: flex; flex-wrap: wrap; gap: 6px; }
.prog { width: 100%; border-collapse: collapse; font-size: 12.5px; margin: 6px 0 2px; font-variant-numeric: tabular-nums; }
.prog th, .prog td { padding: 2px 4px; text-align: right; border-bottom: 1px solid var(--line); white-space: nowrap; }
.prog th { color: var(--muted); font-weight: 500; }
.prog th:first-child, .prog td:first-child { text-align: left; }
.prog .pct { color: var(--muted); }
.prog tr.tot td { font-weight: 600; border-bottom: none; }
.chip { display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; font-size: 12.5px; }
.switch { width: 42px; height: 24px; flex: none; appearance: none; -webkit-appearance: none; background: var(--line); border-radius: 12px; position: relative; cursor: pointer; margin: 0; }
.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .15s; }
.switch:checked { background: var(--accent); }
.switch:checked::after { left: 21px; }
.actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
.means { margin: 4px 0 0; padding-left: 18px; }
.means li { margin: 1px 0; }
.other, .comp { margin-top: 4px; color: var(--muted); font-size: 12.5px; }
.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; flex: none; }
.seg button { font: inherit; font-size: 12.5px; padding: 5px 9px; border: 0; background: var(--btn); color: var(--fg); cursor: pointer; }
.seg button + button { border-left: 1px solid var(--line); }
.seg button.on { background: var(--accent); color: #fff; }
.seg button:disabled { opacity: .45; cursor: default; }
.popup .seg { margin-top: 8px; }
.filters { display: flex; gap: 8px; margin-bottom: 8px; }
.filters input { flex: 1; }
.fchips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.fchips button { font: inherit; font-size: 13px; padding: 5px 11px; border: 1px solid var(--line); border-radius: 999px; background: var(--btn); color: var(--fg); cursor: pointer; }
.fchips button.on { background: var(--accent); border-color: var(--accent); color: #fff; }
.filters input { font: inherit; color: var(--fg); background: var(--btn); border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; min-width: 0; }
.filters input { flex: 1; }
.list { border: 1px solid var(--line); border-radius: 8px; max-height: 46vh; overflow: auto; }
.gp { display: flex; align-items: center; gap: 10px; padding: 7px 10px; }
.gp + .gp { border-top: 1px solid var(--line); }
.gp .txt { flex: 1; min-width: 0; }
.gp .meta { color: var(--muted); font-size: 12px; }
.gp .p { font-weight: 600; }
.gp .m { font-size: 12.5px; color: var(--muted); }
details summary { cursor: pointer; color: var(--muted); font-size: 13px; margin-top: 16px; }
.notice { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 2147483646; background: var(--bg); color: var(--fg);
  border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; font-size: 13px; box-shadow: 0 4px 16px rgba(0,0,0,.2); }
`;
  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "style") e.style.cssText = v;
      else e.setAttribute(k, v);
    }
    for (const kid of kids) if (kid != null) e.append(kid);
    return e;
  }
  function pageIsDark(node) {
    let e = node && (node.nodeType === 1 ? node : node.parentElement);
    for (; e; e = e.parentElement) {
      const bg = getComputedStyle(e).backgroundColor;
      const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(bg);
      if (m && (m[4] === void 0 || +m[4] > 0.5)) {
        const lum = 0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3];
        return lum < 128;
      }
    }
    return matchMedia("(prefers-color-scheme: dark)").matches;
  }
  var STAGE_LABEL = { learn: "learning", faint: "faint", known: "known" };
  var STAGE_BUTTONS = [["learn", "Learn"], ["faint", "Faint"], ["known", "Known ✓"]];
  var UI = class {
    constructor(handlers) {
      this.h = handlers;
      this.host = document.createElement("div");
      this.host.setAttribute(UI_ATTR, "");
      this.shadow = this.host.attachShadow({ mode: "open" });
      for (const type of ["keydown", "keyup", "keypress", "beforeinput", "input", "change", "wheel", "touchstart", "touchmove", "touchend", "pointerdown", "pointerup", "mousedown", "mouseup", "click", "dblclick", "contextmenu", "focusin", "focusout"]) {
        this.host.addEventListener(type, (e) => {
          if (!(type === "keydown" && e.key === "Escape")) e.stopPropagation();
        });
      }
      this.shadow.append(el("style", { text: CSS2 }));
      this.root = el("div", { class: "root light" });
      this.shadow.append(this.root);
      this.popupEl = null;
      this.fabEl = null;
      this.noticeEl = null;
      this.panelEl = null;
    }
    mount() {
      if (!this.host.isConnected) (document.body || document.documentElement).append(this.host);
    }
    contains(target) {
      return target === this.host || target && this.host.contains(target);
    }
    setTheme(dark) {
      this.root.className = "root " + (dark ? "dark" : "light");
    }
    // ---------- popup ----------
    showPopup(items, x, y, dark) {
      this.mount();
      this.closePopup();
      this.setTheme(dark);
      const box = el("div", { class: "popup", role: "dialog" });
      for (const it of items) {
        const color = it.style === "faint" ? "rgba(128,128,128,.6)" : swatch(+it.style.slice(1));
        box.append(el(
          "div",
          { class: "item" },
          el(
            "div",
            { class: "head" },
            el("span", { class: "dot", style: `background:${color}` }),
            el("span", { class: "id", text: (/^\d+$/.test(it.id) ? "#" : "") + it.id }),
            el("span", { class: "pat", text: it.pattern }),
            el("span", { class: "stage", text: STAGE_LABEL[it.stage] || "" })
          ),
          it.meaning ? el("div", { class: "mean", text: it.meaning }) : null,
          it.meanings ? el("ul", { class: "means" }, ...it.meanings.map((t) => el("li", { text: t }))) : null,
          it.otherMeanings && it.otherMeanings.length ? el("div", { class: "other" }, "Other uses: ", ...it.otherMeanings.map((t, k) => (k ? " · " : "") + t)) : null,
          it.components ? el("div", { class: "comp", text: "Parts: " + it.components.join(" + ") }) : null,
          el("div", { class: "span" }, "「", el("b", { text: it.text }), "」"),
          it.seen ? el("div", { class: "seen", text: `Seen ${it.seen.total}× in total · ${it.seen.last30} in the last 30 days` }) : null,
          this.stageButtons(it.id, it.stage, () => this.closePopup())
        ));
      }
      this.root.append(box);
      this.popupEl = box;
      const r = box.getBoundingClientRect();
      const vw = innerWidth, vh = innerHeight;
      let left = Math.min(Math.max(8, x - r.width / 2), vw - r.width - 8);
      let top = y + 18;
      if (top + r.height > vh - 8) top = Math.max(8, y - r.height - 18);
      box.style.left = left + "px";
      box.style.top = top + "px";
    }
    closePopup() {
      if (this.popupEl) {
        this.popupEl.remove();
        this.popupEl = null;
        return true;
      }
      return false;
    }
    get popupOpen() {
      return !!this.popupEl;
    }
    // ---------- floating button ----------
    updateFab() {
      const s = this.h.getSettings();
      if (!s.showButton) {
        if (this.fabEl) {
          this.fabEl.remove();
          this.fabEl = null;
        }
        return;
      }
      this.mount();
      if (!this.fabEl) {
        this.fabEl = el("button", {
          class: "fab",
          title: "Grammar highlighter",
          "aria-label": "Grammar highlighter settings",
          text: "文",
          onclick: (e) => {
            e.stopPropagation();
            this.openPanel();
          }
        });
        this.root.append(this.fabEl);
      }
      this.fabEl.classList.toggle("off", !s.enabled);
    }
    // ---------- notice ----------
    notice(text) {
      this.mount();
      if (!text) {
        if (this.noticeEl) {
          this.noticeEl.remove();
          this.noticeEl = null;
        }
        return;
      }
      if (!this.noticeEl) {
        this.noticeEl = el("div", { class: "notice", role: "status" });
        this.root.append(this.noticeEl);
      }
      this.noticeEl.textContent = text;
    }
    // Learn / Faint / Known segmented control. Nothing pressed = not set (the default).
    // Tapping the pressed button again clears it. Saves immediately.
    // Per-level table under the status line: Known / total (%), Faint, Learn, Not set.
    progressTable(p) {
      if (!p) return null;
      const label = { particles: "Particles" };
      const row = (name, r, cls) => el(
        "tr",
        { class: cls || "" },
        el("td", { text: name }),
        el("td", {}, `${r.known}/${r.total} `, el("span", { class: "pct", text: `${r.total ? Math.round(100 * r.known / r.total) : 0}%` })),
        el("td", { text: String(r.faint) }),
        el("td", { text: String(r.learn) }),
        el("td", { text: String(r.unset) })
      );
      return el(
        "div",
        {},
        el(
          "table",
          { class: "prog" },
          el("thead", {}, el("tr", {}, ...["", "Known", "Faint", "Learn", "Not set"].map((t) => el("th", { text: t })))),
          el("tbody", {}, ...p.rows.map((r) => row(label[r.key] || r.key, r)), row("Total", p.total, "tot"))
        ),
        el("div", { class: "note", text: `Known counts as done. Not set = untouched (follows the default). Not detectable: ${p.notDetectable}` })
      );
    }
    stageButtons(id, current, after, disabled) {
      const seg = el("div", { class: "seg", role: "group", "aria-label": "Stage for #" + id });
      let cur = current;
      for (const [st, label] of STAGE_BUTTONS) {
        const b = el("button", { text: label, "aria-pressed": String(st === current) });
        b.dataset.st = st;
        if (st === current) b.className = "on";
        if (disabled) b.disabled = true;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (cur === st) return;
          cur = st;
          this.h.setStage(id, cur);
          for (const x of seg.children) {
            const on = x.dataset.st === cur;
            x.className = on ? "on" : "";
            x.setAttribute("aria-pressed", String(on));
          }
          if (after) after(cur);
        });
        seg.append(b);
      }
      return seg;
    }
    // ---------- settings panel ----------
    openPanel() {
      this.mount();
      this.closePopup();
      if (this.panelEl) this.panelEl.remove();
      this.setTheme(pageIsDark(document.body));
      const s = this.h.getSettings();
      const top = el("div");
      const renderTop = () => {
        const st = this.h.status();
        top.replaceChildren(...[
          el("div", { class: "note", text: st.line }),
          this.progressTable(st.progress),
          st.unsupported.length ? el("div", { class: "warn", text: `Marked but not detectable yet: #${st.unsupported.join(", #")}` }) : null,
          st.strong.length > 30 ? el("div", { class: "note", text: `${st.strong.length} points on Learn. Clear the ones you know with Known ✓, one by one while reading, or a whole level at once with "Set all shown" below.` }) : null,
          el("h3", { text: "Learning now" }),
          (() => {
            const legend = el("div", { class: "legend" });
            for (const p of st.strong.length > 30 ? [] : st.strong) {
              legend.append(el(
                "span",
                { class: "chip", title: p.meaning || "" },
                el("span", { class: "dot", style: `background:${swatch(p.color)}` }),
                `${/^\d+$/.test(p.id) ? "#" + p.id : ""} ${p.pattern}`.trim()
              ));
            }
            if (st.strong.length > 30) legend.append(el("span", { class: "note", text: "Use the list filter below to see them." }));
            if (!st.strong.length) legend.append(el("span", { class: "note", text: "Nothing yet. Set a few points to Learn in the list below. While reading, tap a highlight and press Known ✓ once you have it." }));
            return legend;
          })()
        ].filter(Boolean));
      };
      renderTop();
      const rules = this.h.listRules();
      const search = el("input", { type: "search", placeholder: 'Search 〜ている, 57, "even if"…', "aria-label": "Search grammar" });
      const level = { value: this.lastFilter || "N5" };
      let lastQ = null;
      const chips = el("div", { class: "fchips", role: "group", "aria-label": "Filter" });
      for (const [v, t] of [["mine", "Learn + Faint"], ["known", "Known"], ["N5", "N5"], ["N4", "N4"], ["N3", "N3"], ["N2", "N2"], ["N1", "N1"], ["all", "All"]]) {
        chips.append(el("button", { type: "button", "data-filter": v, text: t, onclick: () => {
          level.value = v;
          search.value = "";
          lastQ = "";
          renderList();
        } }));
      }
      const markChips = () => {
        for (const b of chips.children) {
          const on = b.dataset.filter === level.value;
          b.classList.toggle("on", on);
          b.setAttribute("aria-pressed", String(on));
        }
      };
      const list = el("div", { class: "list" });
      let shownIds = [];
      const bulk = el(
        "div",
        { class: "row" },
        el("span", { class: "note", text: "Set all shown:" }),
        ...[["learn", "Learn"], ["faint", "Faint"], ["known", "Known ✓"]].map(([st, label]) => el("button", { class: "btn", text: label, onclick: () => {
          if (!shownIds.length) return;
          this.h.setStages(shownIds, st);
          renderTop();
          renderList();
        } }))
      );
      const renderList = () => {
        this.lastFilter = level.value;
        markChips();
        const q = search.value.trim().toLowerCase().replace(/^#/, "");
        const rows = [];
        for (const r of rules) {
          const stage = this.h.stageOf(r.id);
          if (q) {
            const hay = `${r.id} ${r.pattern} ${r.meaning}`.toLowerCase();
            if (!(r.id === q || hay.includes(q))) continue;
          } else if (level.value === "mine") {
            if (stage !== "learn" && stage !== "faint") continue;
          } else if (level.value === "known") {
            if (stage !== "known") continue;
          } else if (level.value !== "all" && r.level !== level.value) continue;
          rows.push(el(
            "div",
            { class: "gp", "data-id": r.supported ? r.id : "" },
            el(
              "div",
              { class: "txt" },
              el("div", {}, el("span", { class: "meta", text: `${r.particle ? "particle" : "#" + r.id} · ${r.level} ` }), el("span", { class: "p", text: r.pattern })),
              el("div", { class: "m", text: r.supported ? r.meaning : r.meaning + " (not detectable yet)" })
            ),
            this.stageButtons(r.id, stage, () => {
              renderTop();
              if ((level.value === "mine" || level.value === "known") && !q) renderList();
            }, !r.supported)
          ));
          if (rows.length >= 450) break;
        }
        shownIds = rows.map((r) => r.dataset.id).filter(Boolean);
        if (!rows.length) rows.push(el("div", { class: "gp" }, el("div", { class: "note", text: level.value === "mine" && !q ? "Nothing on Learn or Faint yet. Pick a level above." : "No matches." })));
        list.replaceChildren(...rows);
      };
      const onSearch = () => {
        if (search.value === lastQ) return;
        lastQ = search.value;
        renderList();
      };
      for (const t of ["input", "keyup", "compositionend", "change", "search"]) search.addEventListener(t, onSearch);
      search.addEventListener("click", () => {
        if (this.shadow.activeElement !== search) search.focus();
      });
      renderList();
      const toggle = (key, label, note) => {
        const input = el("input", { type: "checkbox", class: "switch", role: "switch" });
        input.checked = !!s[key];
        input.addEventListener("change", () => {
          this.h.saveSettings({ [key]: input.checked });
          this.updateFab();
          renderTop();
        });
        return el("div", { class: "row" }, el("label", {}, label, note ? el("div", { class: "note", text: note }) : null), input);
      };
      const fileInput = el("input", { type: "file", accept: ".csv,text/csv", style: "display:none" });
      const importMsg = el("div", { class: "note" });
      fileInput.addEventListener("change", async () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        try {
          const res = await this.h.importCsv(await f.text(), f.name);
          importMsg.className = "note";
          importMsg.textContent = `Imported ${res.count} rows: ${res.strong} Learn, ${res.caught} Faint.` + (res.warnings.length ? ` ${res.warnings.length} warning(s): ${res.warnings.slice(0, 3).join(" ")}` : "");
          renderTop();
          renderList();
        } catch (e) {
          importMsg.className = "warn";
          importMsg.textContent = "Import failed: " + e.message;
        }
      });
      this.panelEl = el(
        "div",
        { class: "overlay", onclick: (e) => {
          if (e.target === this.panelEl) this.closePanel();
        } },
        el(
          "div",
          { class: "panel", role: "dialog", "aria-label": "Grammar highlighter settings" },
          el("h2", { text: "Grammar highlighter" }),
          el(
            "div",
            { class: "row" },
            el("span", { class: "note", text: "How often each point turns up in what you read." }),
            el("button", { class: "btn", text: "Exposure stats", onclick: () => this.openStats() })
          ),
          top,
          el("h3", { text: "Grammar list" }),
          el("div", { class: "filters" }, search),
          chips,
          list,
          bulk,
          el("div", { class: "note", text: "Learn = colour highlight · Faint = light underline · Known ✓ = you know it (no highlight). Saved automatically." }),
          el("h3", { text: "Display" }),
          toggle("enabled", "Highlighting on"),
          toggle("caughtUnderline", "Show Faint points", "Turn off to hide the light underlines."),
          (() => {
            const input = el("input", { type: "checkbox", class: "switch", role: "switch" });
            input.checked = (s.defaultStage || "learn") === "learn";
            input.addEventListener("change", () => {
              this.h.saveSettings({ defaultStage: input.checked ? "learn" : "none" });
              renderTop();
              renderList();
            });
            return el("div", { class: "row" }, el("label", {}, "Highlight points you haven't marked", el("div", { class: "note", text: "On: everything starts on Learn and you mark what you know. Off: only points you set to Learn or Faint show." })), input);
          })(),
          toggle("showButton", "Show floating 文 button", "Settings stay reachable from the Violentmonkey menu."),
          this.syncSection(() => {
            renderTop();
            renderList();
          }),
          el(
            "details",
            {},
            el("summary", { text: "Optional: import stages from a tracker CSV" }),
            el("div", { class: "note", text: 'Not needed for normal use. A CSV with "#" and "Stage" columns sets many points at once (Confirmed/Heard → Learn, Caught → Faint) and replaces your current marks.' }),
            el(
              "div",
              { class: "row" },
              el("div", { class: "note", text: s.csvInfo ? `Last import: ${s.csvInfo.name} (${s.csvInfo.count} rows)` : "" }),
              el("button", { class: "btn", text: "Import CSV…", onclick: () => fileInput.click() })
            ),
            fileInput,
            importMsg
          ),
          el(
            "div",
            { class: "actions" },
            el("button", { class: "btn primary", text: "Done", onclick: () => this.closePanel() })
          )
        )
      );
      this.root.append(this.panelEl);
    }
    // Cloud sync (optional) + manual JSON backup.
    syncSection(refresh) {
      const box = el("details", {});
      const render = (msg) => {
        const info = this.h.syncInfo();
        const configured = !!(info.url && info.token);
        box.open = configured || box.open;
        const status = el("div", { class: info.lastError && !msg ? "warn" : "note", text: msg || (info.lastError ? `Last sync failed: ${info.lastError}` : info.lastSyncAt ? `Last synced ${new Date(info.lastSyncAt).toLocaleString()}` : configured ? "Not synced yet." : "Not set up. Fill in the Worker URL and token to enable the Sync button.") });
        const url = el("input", { type: "url", placeholder: "https://grammar-sync.<you>.workers.dev", "aria-label": "Sync URL", value: info.url || "" });
        const token = el("input", { type: "password", placeholder: "Sync token", "aria-label": "Sync token", value: info.token || "", autocomplete: "off" });
        const syncBtn = configured ? el("button", { class: "btn primary", text: "Sync now", onclick: async () => {
          syncBtn.disabled = true;
          syncBtn.textContent = "Syncing…";
          try {
            const r = await this.h.syncNow();
            refresh();
            const ex = r.exposure || {};
            render(`Synced just now: sent ${r.sent}, ${r.changed} change(s) received.` + (ex.error ? ` (${ex.error})` : ` Exposure: ${ex.devices} device(s).`));
          } catch (e) {
            render();
          }
        } }) : null;
        const claimN = info.unclaimed;
        const claim = claimN ? el(
          "div",
          {},
          el("div", { class: "note", text: `${claimN} selection(s) on this device date from before sync and have no timestamp, so they are never uploaded. Claim them once to push them on the next sync. Only do this on the device whose selections you want to keep.` }),
          el("button", { class: "btn", text: `Claim existing selections (${claimN})`, onclick: () => {
            this.h.claimExisting();
            render();
          } })
        ) : null;
        const fileInput = el("input", { type: "file", accept: ".json,application/json", style: "display:none" });
        const backupMsg = el("div", { class: "note" });
        fileInput.addEventListener("change", async () => {
          const f = fileInput.files && fileInput.files[0];
          if (!f) return;
          try {
            const n = this.h.importBackup(await f.text());
            backupMsg.className = "note";
            backupMsg.textContent = `Imported: ${n} item(s) updated (newer local changes kept).`;
            refresh();
          } catch (e) {
            backupMsg.className = "warn";
            backupMsg.textContent = "Import failed: " + e.message;
          }
        });
        const exportBtn = el("button", { class: "btn", text: "Export JSON", onclick: () => {
          const blob = new Blob([this.h.exportBackup()], { type: "application/json" });
          const a = el("a", { href: URL.createObjectURL(blob), download: `grammar-progress-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json` });
          this.root.append(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(a.href);
            a.remove();
          }, 1e3);
        } });
        box.replaceChildren(...[
          el("summary", { text: configured ? "Sync & backup" : "Optional: sync & backup" }),
          el("div", { class: "row" }, status, syncBtn),
          claim,
          el("div", { class: "filters" }, url),
          el(
            "div",
            { class: "filters" },
            token,
            el("button", { class: "btn", text: "Save", onclick: () => {
              this.h.saveSync(url.value, token.value);
              render();
            } })
          ),
          el("div", { class: "note", text: "Your marks stay on this device. Sync merges them with your own Cloudflare Worker: the newest change to each point wins. A device with nothing marked only receives." }),
          el(
            "div",
            { class: "row" },
            el("span", { class: "note", text: "Backup file:" }),
            exportBtn,
            el("button", { class: "btn", text: "Import JSON…", onclick: () => fileInput.click() })
          ),
          fileInput,
          backupMsg
        ].filter(Boolean));
      };
      render();
      return box;
    }
    // ---------- exposure stats ----------
    openStats() {
      this.mount();
      this.closePopup();
      if (this.panelEl) this.panelEl.remove();
      this.setTheme(pageIsDark(document.body));
      const all = this.h.exposureRows();
      const COLS = [
        ["level", "Level", "l"],
        ["id", "#", "l"],
        ["pattern", "Pattern", "l pat"],
        ["status", "Status", "l"],
        ["total", "Total", ""],
        ["last30", "30 days", ""],
        ["first", "First seen", ""],
        ["last", "Last seen", ""],
        ["pages", "Pages", ""]
      ];
      const LEVELS = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 };
      const day = (d) => d == null ? "–" : new Date(d * 864e5).toISOString().slice(0, 10);
      const view = this.statsView || (this.statsView = { sort: "total", dir: -1, status: "all", level: "all" });
      const cmp = {
        level: (a, b) => (LEVELS[a.level] ?? 9) - (LEVELS[b.level] ?? 9),
        id: (a, b) => (/^\d+$/.test(a.id) ? +a.id : 1e6) - (/^\d+$/.test(b.id) ? +b.id : 1e6) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
        pattern: (a, b) => a.pattern.localeCompare(b.pattern, "ja"),
        status: (a, b) => a.status.localeCompare(b.status),
        first: (a, b) => (a.first ?? 1e9) - (b.first ?? 1e9),
        last: (a, b) => (a.last ?? -1) - (b.last ?? -1)
      };
      const summary = el("div", { class: "note" });
      const tbody = el("tbody");
      const head = el("tr");
      const chipRow = (label, key, opts) => {
        const row = el("div", { class: "fchips", role: "group", "aria-label": label }, el("span", { class: "lbl", text: label }));
        for (const [v, t] of opts) row.append(el("button", { type: "button", "data-v": v, text: t, onclick: () => {
          view[key] = v;
          render();
        } }));
        return row;
      };
      const statusChips = chipRow("Status", "status", [["all", "All"], ["learn", "Learn"], ["faint", "Faint"], ["known", "Known"], ["not set", "Not set"]]);
      const levelChips = chipRow("Level", "level", [["all", "All"], ["N5", "N5"], ["N4", "N4"], ["N3", "N3"], ["N2", "N2"], ["N1", "N1"], ["particle", "Particles"]]);
      const render = () => {
        for (const [row, key] of [[statusChips, "status"], [levelChips, "level"]]) {
          for (const b of row.querySelectorAll("button")) {
            const on = b.dataset.v === view[key];
            b.classList.toggle("on", on);
            b.setAttribute("aria-pressed", String(on));
          }
        }
        const rows = all.filter((r) => (view.status === "all" || r.status === view.status) && (view.level === "all" || (view.level === "particle" ? !/^\d+$/.test(r.id) : r.level === view.level)));
        const c = cmp[view.sort] || ((a, b) => (a[view.sort] || 0) - (b[view.sort] || 0));
        rows.sort((a, b) => view.dir * c(a, b) || cmp.level(a, b) || cmp.id(a, b));
        head.replaceChildren(...COLS.map(([k, t, cls]) => el("th", {
          class: (cls.split(" ")[0] || "") + (view.sort === k ? " on" : ""),
          scope: "col",
          "aria-sort": view.sort === k ? view.dir > 0 ? "ascending" : "descending" : "none",
          text: t + (view.sort === k ? view.dir > 0 ? " ▲" : " ▼" : ""),
          onclick: () => {
            if (view.sort === k) view.dir = -view.dir;
            else {
              view.sort = k;
              view.dir = ["total", "last30", "pages", "last"].includes(k) ? -1 : 1;
            }
            render();
          }
        })));
        tbody.replaceChildren(...rows.map((r) => el(
          "tr",
          { class: r.total ? "" : "zero", title: r.examples.length ? r.examples.join("\n") : r.detectable === false ? "not detectable yet" : "" },
          el("td", { class: "l", text: r.level }),
          el("td", { class: "l", text: /^\d+$/.test(r.id) ? "#" + r.id : "particle" }),
          el("td", { class: "l pat", text: r.pattern }),
          el("td", { class: "l", text: r.status }),
          el("td", { text: String(r.total) }),
          el("td", { text: String(r.last30) }),
          el("td", { text: day(r.first) }),
          el("td", { text: day(r.last) }),
          el("td", { text: String(r.pages) })
        )));
        const seen = rows.filter((r) => r.total > 0).length;
        summary.textContent = `${rows.length} point(s) shown · ${seen} seen at least once · ${rows.length - seen} never seen. Tap a column to sort.`;
      };
      const download2 = (text, type, ext) => {
        const blob = new Blob([text], { type });
        const a = el("a", { href: URL.createObjectURL(blob), download: `grammar-exposure-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.${ext}` });
        this.root.append(a);
        a.click();
        setTimeout(() => {
          URL.revokeObjectURL(a.href);
          a.remove();
        }, 1e3);
      };
      const info = this.h.exposureInfo();
      render();
      this.panelEl = el(
        "div",
        { class: "overlay", onclick: (e) => {
          if (e.target === this.panelEl) this.closePanel();
        } },
        el(
          "div",
          { class: "panel wide", role: "dialog", "aria-label": "Grammar exposure stats" },
          el(
            "div",
            { class: "row" },
            el("h2", { text: "Exposure stats", style: "margin:0" }),
            el(
              "div",
              { class: "actions" },
              el("button", { class: "btn", text: "CSV", title: "Export CSV", onclick: () => download2(this.h.exposureCsv(), "text/csv", "csv") }),
              el("button", { class: "btn", text: "JSON", title: "Export JSON", onclick: () => download2(this.h.exposureJson(), "application/json", "json") }),
              el("button", { class: "btn", text: "Settings", onclick: () => this.openPanel() }),
              el("button", { class: "btn", text: "Close", onclick: () => this.closePanel() })
            )
          ),
          el("div", { class: "note", text: `Counted on this device since v1.7.0${info.devices > 1 ? ` plus ${info.devices - 1} synced device(s)` : ""}. One encounter = one match in text near the screen, once per page and sentence per day, whatever the point's status. Hover a row (desktop) for recent example sentences; the CSV / JSON exports include them.` }),
          statusChips,
          levelChips,
          summary,
          el("div", { class: "xscroll" }, el("table", { class: "stats" }, el("thead", {}, head), tbody))
        )
      );
      this.root.append(this.panelEl);
    }
    closePanel() {
      if (this.panelEl) {
        this.panelEl.remove();
        this.panelEl = null;
      }
    }
  };

  // src/core/sync.js
  var RANK = { known: 3, faint: 2, learn: 1, none: 0 };
  function entryOf(v) {
    if (v == null) return null;
    if (typeof v === "string") return { stage: v === "off" ? "known" : v, updated_at: null };
    return { stage: v.stage, updated_at: typeof v.updated_at === "number" ? v.updated_at : null };
  }
  function stageOfEntry(v) {
    const e = entryOf(v);
    return e ? e.stage : null;
  }
  function ts(e) {
    if (!e) return -2;
    return e.updated_at == null ? -1 : e.updated_at;
  }
  function mergeEntry(local, incoming) {
    const a = entryOf(local);
    const b = entryOf(incoming);
    const ta = ts(a);
    const tb = ts(b);
    if (tb > ta) return b;
    if (tb < ta) return a;
    if (!a) return b;
    if (b && a.updated_at != null && (RANK[b.stage] || 0) > (RANK[a.stage] || 0)) return b;
    return a;
  }
  function mergeInto(progress, items) {
    const out = { ...progress };
    let changed = 0;
    for (const it of items) {
      if (!it || typeof it.id !== "string" || !it.id) continue;
      const inc = fromWire(it);
      const before = entryOf(out[it.id]);
      const win = mergeEntry(out[it.id], inc);
      if (win && (!before || win.stage !== before.stage || win.updated_at !== before.updated_at)) {
        out[it.id] = win;
        changed++;
      }
    }
    return { progress: out, changed };
  }
  function toWire(progress) {
    const items = [];
    for (const [id, v] of Object.entries(progress || {})) {
      const e = entryOf(v);
      if (!e || e.updated_at == null) continue;
      items.push({ id, known: e.stage === "known" ? 1 : 0, stage: e.stage, updated_at: e.updated_at });
    }
    return items;
  }
  function fromWire(it) {
    const stage = it.stage && RANK[it.stage] !== void 0 ? it.stage : it.known ? "known" : "learn";
    const t = Number(it.updated_at);
    return { stage, updated_at: Number.isFinite(t) && t > 0 ? t : null };
  }
  function stamp(stage, now = Date.now()) {
    return { stage, updated_at: now };
  }
  function unclaimed(progress) {
    return Object.entries(progress || {}).filter(([, v]) => entryOf(v).updated_at == null).map(([id]) => id);
  }
  function exportBackup(progress, now = Date.now()) {
    const items = Object.entries(progress || {}).map(([id, v]) => ({ id, ...entryOf(v) }));
    return { format: "jgh-progress", version: 1, exportedAt: now, items };
  }
  function importBackup(progress, json) {
    const data = typeof json === "string" ? JSON.parse(json) : json;
    if (!data || data.format !== "jgh-progress" || !Array.isArray(data.items)) throw new Error("Not a grammar highlighter backup file.");
    const items = data.items.map((it) => ({ id: it.id, stage: it.stage, known: it.stage === "known" ? 1 : 0, updated_at: it.updated_at ?? null }));
    return mergeInto(progress, items);
  }

  // src/runtime/stages.js
  function parseCsv(text) {
    if (text.charCodeAt(0) === 65279) text = text.slice(1);
    const rows = [];
    let row = [];
    let field = "";
    let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else q = false;
        } else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else field += c;
    }
    if (field !== "" || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows.filter((r) => r.some((x) => x.trim() !== ""));
  }
  var HEADER_ALIASES = {
    id: ["#", "id", "no", "no.", "number"],
    level: ["level", "jlpt"],
    pattern: ["pattern", "grammar"],
    meaning: ["meaning", "english"],
    stage: ["stage", "status"]
  };
  var STAGES = ["confirmed", "heard", "caught", "automatic", "cold", "unknown", ""];
  function importGrammarCsv(text) {
    const table = parseCsv(text);
    if (!table.length) throw new Error("The CSV file is empty.");
    const header = table[0].map((h) => h.trim().toLowerCase());
    const col = {};
    for (const [key, names] of Object.entries(HEADER_ALIASES)) {
      col[key] = header.findIndex((h) => names.includes(h));
    }
    if (col.id < 0) throw new Error('No "#" column found in the CSV header.');
    if (col.stage < 0) throw new Error('No "Stage" column found in the CSV header.');
    const rows = {};
    const warnings = [];
    for (let r = 1; r < table.length; r++) {
      const cells = table[r];
      const rawId = (cells[col.id] || "").trim();
      if (!rawId) continue;
      if (!/^\d+$/.test(rawId)) {
        warnings.push(`Row ${r + 1}: "#" is not a number ("${rawId}"), skipped.`);
        continue;
      }
      const id = String(parseInt(rawId, 10));
      let stage = (cells[col.stage] || "").trim().toLowerCase();
      if (!STAGES.includes(stage)) {
        warnings.push(`#${id}: unknown stage "${cells[col.stage]}", treated as no highlight.`);
        stage = "unknown";
      }
      if (rows[id]) warnings.push(`#${id} appears more than once; the last row wins.`);
      rows[id] = {
        stage,
        pattern: col.pattern >= 0 ? (cells[col.pattern] || "").trim() : "",
        meaning: col.meaning >= 0 ? (cells[col.meaning] || "").trim() : "",
        level: col.level >= 0 ? (cells[col.level] || "").trim() : ""
      };
    }
    return { rows, warnings };
  }
  var LEARN = "learn";
  var FAINT = "faint";
  var KNOWN = "known";
  var NONE = "none";
  function effectiveStage(settings2, id) {
    return chosenStage(settings2, id) || settings2.defaultStage || LEARN;
  }
  function chosenStage(settings2, id) {
    const p = stageOfEntry((settings2.progress || {})[id]);
    if (p) return p;
    const row = (settings2.csvRows || {})[id];
    if (!row) return null;
    if (row.stage === "confirmed" || row.stage === "heard") return LEARN;
    if (row.stage === "caught") return FAINT;
    if (row.stage === "automatic") return KNOWN;
    return NONE;
  }
  var PROGRESS_ROWS = ["N5", "N4", "N3", "N2", "N1", "particles"];
  function levelProgress(settings2, rules) {
    const blank = () => ({ total: 0, known: 0, faint: 0, learn: 0, unset: 0 });
    const rows = new Map(PROGRESS_ROWS.map((k) => [k, blank()]));
    const total = blank();
    let notDetectable = 0;
    for (const r of rules) {
      if (!r.supported) {
        notDetectable++;
        continue;
      }
      const row = rows.get(r.particle ? "particles" : r.level);
      if (!row) continue;
      const st = chosenStage(settings2, r.id);
      const col = st === KNOWN ? "known" : st === FAINT ? "faint" : st === LEARN ? "learn" : "unset";
      for (const x of [row, total]) {
        x.total++;
        x[col]++;
      }
    }
    return { rows: PROGRESS_ROWS.map((key) => ({ key, ...rows.get(key) })), total, notDetectable };
  }
  function colorIndex(id, n) {
    if (/^\d+$/.test(id)) return Number(id) % n;
    let h = 0;
    for (const c of id) h = h * 31 + c.charCodeAt(0) >>> 0;
    return h % n;
  }
  function computeActive(settings2, paletteSize, allIds = []) {
    const strong = /* @__PURE__ */ new Set();
    const faint = /* @__PURE__ */ new Set();
    const ids = /* @__PURE__ */ new Set([...allIds, ...Object.keys(settings2.csvRows || {}), ...Object.keys(settings2.progress || {})]);
    for (const id of ids) {
      const st = effectiveStage(settings2, id);
      if (st === LEARN) strong.add(id);
      else if (st === FAINT && settings2.caughtUnderline) faint.add(id);
    }
    const sorted = [...strong].sort((a, b) => (+a || 1e9) - (+b || 1e9) || (a < b ? -1 : 1));
    const colorOf = new Map(sorted.map((id) => [id, colorIndex(id, paletteSize)]));
    return { strong: sorted, faint, colorOf };
  }
  var DEFAULT_SETTINGS = {
    enabled: true,
    caughtUnderline: true,
    showButton: true,
    defaultStage: "learn",
    // stage of points you haven't marked: 'learn' or 'none'
    progress: {},
    // { "29": { stage: "known", updated_at: 1733… | null } } — only user actions stamp
    sync: null,
    // { url, token, lastSyncAt, lastError } — optional cloud sync
    csvRows: {},
    // optional CSV import
    csvInfo: null
    // { name, importedAt, count }
  };

  // src/core/exposure.js
  var KEEP_DAYS = 90;
  var MAX_EXAMPLES = 3;
  var EXAMPLE_LEN = 80;
  var MAX_PAGES = 5e3;
  function dayNum(date = /* @__PURE__ */ new Date()) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  }
  function dayString(day) {
    return new Date(day * 864e5).toISOString().slice(0, 10);
  }
  function hash32(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }
  function pageKeyOf(loc) {
    return hash32(`${loc.origin}${loc.pathname}${loc.search}`);
  }
  function newDeviceId() {
    const a = new Uint8Array(8);
    (globalThis.crypto || { getRandomValues: (x) => {
      for (let i = 0; i < x.length; i++) x[i] = Math.random() * 256;
      return x;
    } }).getRandomValues(a);
    return "d" + [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function newLog(device) {
    return { v: 1, device, rev: 0, updated: 0, points: {} };
  }
  function sentenceEvents(resolved, sentence, page, day) {
    const sorted = [...resolved].sort((a, b) => a.start - b.start || a.end - b.end);
    const nth = /* @__PURE__ */ new Map();
    const out = [];
    for (const m of sorted) {
      const n = nth.get(m.id) || 0;
      nth.set(m.id, n + 1);
      out.push({ id: m.id, key: hash32(`${day}|${page}|${sentence}|${m.id}|${n}`) + "." + hash32(`${m.id}|${n}|${sentence}`) });
    }
    return out;
  }
  function freshSeen(seen, day) {
    return seen && seen.day === day ? seen : { day, keys: [] };
  }
  function record(log, seen, events, { day, page, sentence }) {
    const keys = seen.keySet || (seen.keySet = new Set(seen.keys));
    let n = 0;
    for (const ev of events) {
      if (keys.has(ev.key)) continue;
      keys.add(ev.key);
      seen.keys.push(ev.key);
      const p = log.points[ev.id] || (log.points[ev.id] = { t: 0, d: {}, f: day, l: day, p: [], x: [] });
      p.t++;
      p.d[day] = (p.d[day] || 0) + 1;
      if (day < p.f) p.f = day;
      if (day > p.l) p.l = day;
      if (page && !p.p.includes(page) && p.p.length < MAX_PAGES) p.p.push(page);
      if (sentence) {
        const s = sentence.length > EXAMPLE_LEN ? sentence.slice(0, EXAMPLE_LEN - 1) + "…" : sentence;
        if (!p.x.some((e) => e[1] === s)) {
          p.x.push([day, s]);
          if (p.x.length > MAX_EXAMPLES) p.x.shift();
        }
      }
      n++;
    }
    return n;
  }
  function prune(log, today) {
    const cut = today - KEEP_DAYS;
    for (const p of Object.values(log.points)) {
      for (const d of Object.keys(p.d)) if (+d < cut) delete p.d[d];
    }
    return log;
  }
  function mergeRemote(remotes, incoming, ownDevice) {
    const out = { ...remotes || {} };
    let changed = 0;
    for (const log of incoming || []) {
      if (!log || typeof log.device !== "string" || log.device === ownDevice || !log.points) continue;
      const cur = out[log.device];
      if (!cur || (log.rev || 0) > (cur.rev || 0)) {
        out[log.device] = log;
        changed++;
      }
    }
    return { remotes: out, changed };
  }
  function combine(logs, today) {
    const from30 = today - 29;
    const out = /* @__PURE__ */ new Map();
    for (const log of logs) {
      if (!log || !log.points) continue;
      for (const [id, p] of Object.entries(log.points)) {
        let c = out.get(id);
        if (!c) {
          c = { total: 0, last30: 0, first: null, last: null, pages: /* @__PURE__ */ new Set(), examples: [] };
          out.set(id, c);
        }
        c.total += p.t || 0;
        for (const [d, n] of Object.entries(p.d || {})) if (+d >= from30 && +d <= today) c.last30 += n;
        if (p.f != null && (c.first == null || p.f < c.first)) c.first = p.f;
        if (p.l != null && (c.last == null || p.l > c.last)) c.last = p.l;
        for (const h of p.p || []) c.pages.add(h);
        for (const e of p.x || []) c.examples.push(e);
      }
    }
    for (const c of out.values()) {
      const seen = /* @__PURE__ */ new Set();
      c.examples = c.examples.sort((a, b) => b[0] - a[0]).filter((e) => !seen.has(e[1]) && seen.add(e[1])).slice(0, MAX_EXAMPLES).map((e) => e[1]);
      c.pages = c.pages.size;
    }
    return out;
  }
  var EMPTY_STATS = Object.freeze({ total: 0, last30: 0, first: null, last: null, pages: 0, examples: [] });
  function statsRows(points, combined) {
    return points.map((pt) => {
      const c = combined.get(pt.id) || EMPTY_STATS;
      return { ...pt, total: c.total, last30: c.last30, first: c.first, last: c.last, pages: c.pages, examples: c.examples };
    });
  }
  function csvCell(v) {
    const s = v == null ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }
  function toCsv(rows) {
    const head = ["id", "level", "pattern", "status", "total", "last_30_days", "first_seen", "last_seen", "distinct_pages", "examples"];
    const lines = [head.join(",")];
    for (const r of rows) {
      lines.push([r.id, r.level, r.pattern, r.status, r.total, r.last30, r.first == null ? "" : dayString(r.first), r.last == null ? "" : dayString(r.last), r.pages, (r.examples || []).join(" | ")].map(csvCell).join(","));
    }
    return lines.join("\n") + "\n";
  }
  function validLog(log) {
    return !!log && typeof log === "object" && typeof log.device === "string" && log.device.length <= 64 && Number.isSafeInteger(log.rev || 0) && log.points && typeof log.points === "object";
  }

  // src/runtime/exposure-store.js
  var hasGM = typeof GM_getValue === "function";
  function get(key, dflt) {
    if (hasGM) return GM_getValue(key, dflt);
    try {
      const v = localStorage.getItem("jgh-" + key);
      return v == null ? dflt : JSON.parse(v);
    } catch (e) {
      return dflt;
    }
  }
  function put(key, v) {
    if (hasGM) GM_setValue(key, v);
    else {
      try {
        localStorage.setItem("jgh-" + key, JSON.stringify(v));
      } catch (e) {
      }
    }
  }
  var QUIET_MS = 4e3;
  var MAX_WAIT_MS = 15e3;
  var ExposureStore = class {
    constructor() {
      let device = get("deviceId", null);
      if (!device) {
        device = newDeviceId();
        put("deviceId", device);
      }
      this.device = device;
      this.pending = [];
      this.sessionKeys = /* @__PURE__ */ new Set();
      this.sessionDay = dayNum();
      this.timer = 0;
      this.firstPendingAt = 0;
      this.cacheTotals = null;
      this.onChange = null;
      const flushNow = () => this.flush();
      addEventListener("pagehide", flushNow);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") flushNow();
      });
    }
    log() {
      const l = get("exposure", null);
      return validLog(l) && l.device === this.device ? l : newLog(this.device);
    }
    remotes() {
      const r = get("exposureRemote", null);
      return r && typeof r === "object" ? r : {};
    }
    // Queue the encounters of one analysed sentence.
    add(events, day, page, sentence) {
      if (day !== this.sessionDay) {
        this.sessionDay = day;
        this.sessionKeys.clear();
      }
      let added = 0;
      for (const ev of events) {
        if (this.sessionKeys.has(ev.key)) continue;
        this.sessionKeys.add(ev.key);
        this.pending.push({ id: ev.id, key: ev.key, day, page, sentence });
        added++;
      }
      if (!added) return;
      const now = Date.now();
      if (!this.firstPendingAt) this.firstPendingAt = now;
      clearTimeout(this.timer);
      const wait = Math.min(QUIET_MS, Math.max(0, this.firstPendingAt + MAX_WAIT_MS - now));
      this.timer = setTimeout(() => this.flush(), wait);
    }
    flush() {
      clearTimeout(this.timer);
      this.timer = 0;
      this.firstPendingAt = 0;
      if (!this.pending.length) return 0;
      const batch = this.pending;
      this.pending = [];
      const log = this.log();
      const today = dayNum();
      let seen = freshSeen(get("exposureSeen", null), today);
      let counted = 0;
      for (const ev of batch) {
        if (ev.day !== seen.day) continue;
        counted += record(log, seen, [ev], ev);
      }
      const stale = batch.filter((ev) => ev.day !== seen.day);
      if (stale.length) {
        const old = { day: stale[0].day, keys: [] };
        for (const ev of stale) counted += record(log, old, [ev], ev);
      }
      if (counted) {
        prune(log, today);
        log.rev = (log.rev || 0) + 1;
        log.updated = Date.now();
        put("exposure", log);
      }
      put("exposureSeen", { day: seen.day, keys: seen.keys });
      this.cacheTotals = null;
      if (counted && this.onChange) this.onChange();
      return counted;
    }
    // Combined stats across this device (including not-yet-written encounters) and synced devices.
    combined() {
      if (this.pending.length) this.flush();
      if (!this.cacheTotals) this.cacheTotals = combine([this.log(), ...Object.values(this.remotes())], dayNum());
      return this.cacheTotals;
    }
    // Sync: what to upload, and how to take the reply.
    ownLog() {
      this.flush();
      return this.log();
    }
    acceptRemote(logs) {
      const { remotes, changed } = mergeRemote(this.remotes(), (logs || []).filter(validLog), this.device);
      if (changed) {
        put("exposureRemote", remotes);
        this.cacheTotals = null;
      }
      return changed;
    }
    // Another tab wrote: drop the cached totals.
    invalidate() {
      this.cacheTotals = null;
    }
    exportAll() {
      this.flush();
      return { device: this.device, log: this.log(), remotes: this.remotes() };
    }
  };

  // src/runtime/main.js
  var PREFIX = "jgh-";
  var LOOKAHEAD = 12;
  var hasGM2 = typeof GM_getValue === "function";
  function loadSettings() {
    let raw = hasGM2 ? GM_getValue("settings", null) : null;
    if (!hasGM2) {
      try {
        raw = JSON.parse(localStorage.getItem("jgh-settings"));
      } catch (e) {
        raw = null;
      }
    }
    return migrateProgress({ ...DEFAULT_SETTINGS, ...raw || {} });
  }
  function migrateProgress(s) {
    const progress = { ...s.progress || {} };
    let changed = false;
    for (const p of particle_patterns_default.patterns) {
      if (progress[p.id]) continue;
      for (const old of p.replacesRules || []) {
        if (progress[old]) {
          progress[p.id] = progress[old];
          changed = true;
          break;
        }
      }
    }
    return changed ? { ...s, progress } : s;
  }
  function storeSettings(s) {
    if (hasGM2) GM_setValue("settings", s);
    else {
      try {
        localStorage.setItem("jgh-settings", JSON.stringify(s));
      } catch (e) {
      }
    }
  }
  var LRU = class {
    constructor(max) {
      this.max = max;
      this.m = /* @__PURE__ */ new Map();
    }
    get(k) {
      const v = this.m.get(k);
      if (v !== void 0) {
        this.m.delete(k);
        this.m.set(k, v);
      }
      return v;
    }
    set(k, v) {
      this.m.set(k, v);
      if (this.m.size > this.max) this.m.delete(this.m.keys().next().value);
    }
    clear() {
      this.m.clear();
    }
  };
  var settings = loadSettings();
  var patterns = compilePatterns(particle_patterns_default);
  var ALL_IDS = [...Object.keys(grammar_rules_default.rules).filter((id) => grammar_rules_default.rules[id].supported), ...patterns.list.map((p) => p.id)];
  var isKnownId = (id) => grammar_rules_default.rules[id] && grammar_rules_default.rules[id].supported || patterns.byId.has(id);
  var active = computeActive(settings, PALETTE.length, ALL_IDS);
  var compiled = compileRules(grammar_rules_default);
  var byId = new Map(compiled.map((r) => [r.id, r]));
  for (const p of patterns.list) byId.set(p.id, p);
  var isShown = (id) => active.colorOf.has(id) || active.faint.has(id);
  var exposure = new ExposureStore();
  var PAGE = pageKeyOf(location);
  var rulesetVersion = 0;
  var tokenizer = null;
  var tokenizerState = "idle";
  var downloadPct = 0;
  var tokenizerError = "";
  var tokenCache = new LRU(6e3);
  var matchCache = new LRU(6e3);
  var states = /* @__PURE__ */ new Map();
  var observed = /* @__PURE__ */ new Set();
  var visible = /* @__PURE__ */ new Set();
  var queue = [];
  var queued = /* @__PURE__ */ new Set();
  var scanJobs = [];
  var walkers = /* @__PURE__ */ new WeakMap();
  var job = null;
  var idleHandle = 0;
  var ric = window.requestIdleCallback ? (cb) => window.requestIdleCallback(cb, { timeout: 400 }) : (cb) => setTimeout(() => cb({ timeRemaining: () => 8, didTimeout: true }), 40);
  var mo = null;
  var renderer = HighlightRenderer.supported() ? new HighlightRenderer(PREFIX) : new WrapRenderer(PREFIX, () => {
  }, () => {
    if (mo) mo.takeRecords();
  });
  var ui = new UI({
    getSettings: () => settings,
    saveSettings: (patch) => {
      settings = { ...settings, ...patch };
      storeSettings(settings);
      applySettings();
    },
    // Marking a point in the popup or the list: saved immediately in Violentmonkey storage.
    // Every user change gets a fresh timestamp, un-marking included (see src/core/sync.js).
    setStage: (id, stage) => {
      settings = { ...settings, progress: { ...settings.progress || {}, [id]: stamp(stage) } };
      storeSettings(settings);
      applySettings();
    },
    setStages: (ids, stage) => {
      const progress = { ...settings.progress || {} };
      const now = Date.now();
      for (const id of ids) progress[id] = stamp(stage, now);
      settings = { ...settings, progress };
      storeSettings(settings);
      applySettings();
    },
    stageOf: (id) => effectiveStage(settings, id),
    listRules: () => allPoints(),
    importCsv: async (text, name) => {
      const { rows, warnings } = importGrammarCsv(text);
      const now = Date.now();
      const progress = { ...settings.progress || {} };
      for (const [id, row] of Object.entries(rows)) progress[id] = stamp(csvStage(row.stage), now);
      settings = { ...settings, csvRows: rows, progress, csvInfo: { name, importedAt: now, count: Object.keys(rows).length } };
      storeSettings(settings);
      applySettings();
      return { count: Object.keys(rows).length, strong: active.strong.length, caught: Object.values(rows).filter((r) => r.stage === "caught").length, warnings };
    },
    status: () => statusInfo(),
    // ---- exposure ----
    exposureRows: () => exposureRows(),
    exposureCsv: () => toCsv(exposureRows()),
    exposureJson: () => JSON.stringify({ exportedAt: (/* @__PURE__ */ new Date()).toISOString(), points: exposureRows(), devices: exposure.exportAll() }, null, 1),
    exposureInfo: () => ({ device: exposure.device, devices: 1 + Object.keys(exposure.remotes()).length }),
    // ---- cloud sync + backup ----
    syncInfo: () => ({ ...settings.sync || {}, unclaimed: unclaimedIds().length }),
    saveSync: (url, token) => {
      url = String(url || "").trim().replace(/\/+$/, "");
      token = String(token || "").trim();
      settings = { ...settings, sync: url && token ? { ...settings.sync || {}, url, token, lastError: null } : null };
      storeSettings(settings);
    },
    syncNow: () => syncNow(),
    exportBackup: () => JSON.stringify(exportBackup(settings.progress), null, 1),
    importBackup: (text) => {
      const { progress, changed } = importBackup(settings.progress, text);
      settings = { ...settings, progress };
      storeSettings(settings);
      applySettings();
      return changed;
    },
    // One-time, only on request: stamp selections made before timestamps existed.
    claimExisting: () => {
      const ids = unclaimedIds();
      const now = Date.now();
      const progress = { ...settings.progress || {} };
      for (const id of ids) progress[id] = stamp(effectiveStage(settings, id), now);
      settings = { ...settings, progress };
      storeSettings(settings);
      return ids.length;
    }
  });
  function csvStage(stage) {
    if (stage === "confirmed" || stage === "heard") return "learn";
    if (stage === "caught") return "faint";
    if (stage === "automatic") return "known";
    return "none";
  }
  function unclaimedIds() {
    const ids = new Set(unclaimed(settings.progress));
    for (const id of Object.keys(settings.csvRows || {})) if (!(settings.progress || {})[id]) ids.add(id);
    return [...ids];
  }
  function syncEndpoint(url) {
    return /\/sync$/.test(url) ? url : url + "/sync";
  }
  function exposureEndpoint(url) {
    return url.replace(/\/sync$/, "") + "/exposure";
  }
  async function syncExposure(cfg) {
    const r = await httpJson("POST", exposureEndpoint(cfg.url), { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" }, JSON.stringify({ log: exposure.ownLog() }));
    if (r.status === 404) return { error: "exposure not synced: redeploy the sync Worker (v1.7.0) and run schema.sql" };
    if (r.status !== 200 || !r.data || !Array.isArray(r.data.logs)) return { error: `exposure not synced: server answered ${r.status}${r.data && r.data.error ? " (" + r.data.error + ")" : ""}` };
    return { devices: r.data.logs.length, changed: exposure.acceptRemote(r.data.logs) };
  }
  function httpJson(method, url, headers, body) {
    return new Promise((resolve, reject) => {
      const gm = typeof GM_xmlhttpRequest === "function" ? GM_xmlhttpRequest : null;
      if (gm) {
        gm({
          method,
          url,
          headers,
          data: body,
          responseType: "json",
          timeout: 2e4,
          onload: (r) => {
            let data = r.response;
            if (typeof data === "string") {
              try {
                data = JSON.parse(data);
              } catch (e) {
                data = null;
              }
            }
            if (data == null && r.responseText) {
              try {
                data = JSON.parse(r.responseText);
              } catch (e) {
                data = null;
              }
            }
            resolve({ status: r.status, data });
          },
          onerror: () => reject(new Error("network error")),
          ontimeout: () => reject(new Error("timed out"))
        });
      } else {
        fetch(url, { method, headers, body }).then(async (r) => resolve({ status: r.status, data: await r.json().catch(() => null) }), () => reject(new Error("network error")));
      }
    });
  }
  var syncing = null;
  function syncNow() {
    if (syncing) return syncing;
    const cfg = settings.sync;
    if (!cfg || !cfg.url || !cfg.token) return Promise.reject(new Error("Sync is not set up."));
    syncing = (async () => {
      try {
        const sent = toWire(settings.progress);
        const r = await httpJson("POST", syncEndpoint(cfg.url), { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" }, JSON.stringify({ items: sent }));
        if (r.status === 401) throw new Error("wrong sync token (401)");
        if (r.status !== 200 || !r.data || !Array.isArray(r.data.items)) throw new Error(`server answered ${r.status}${r.data && r.data.error ? ": " + r.data.error : ""}`);
        const { progress, changed } = mergeInto(settings.progress, r.data.items);
        let ex;
        try {
          ex = await syncExposure(cfg);
        } catch (e) {
          ex = { error: "exposure not synced: " + (e && e.message || e) };
        }
        settings = { ...settings, progress, sync: { ...settings.sync, lastSyncAt: Date.now(), lastError: ex.error || null } };
        storeSettings(settings);
        applySettings();
        return { sent: sent.length, received: r.data.items.length, changed, exposure: ex };
      } catch (e) {
        settings = { ...settings, sync: { ...settings.sync, lastError: e && e.message || String(e) } };
        storeSettings(settings);
        throw e;
      } finally {
        syncing = null;
      }
    })();
    return syncing;
  }
  var levelRank = (l) => ({ N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 })[l] ?? 5;
  var orderKey = (x) => /^\d+$/.test(x.id) ? +x.id : 1e4;
  function patternTitle(p) {
    return p.surfaces.slice(0, 3).map((x) => "〜" + x).join(" / ");
  }
  function ruleInfo(id) {
    const pat = patterns.byId.get(id);
    if (pat) {
      return {
        pattern: patternTitle(pat),
        meaning: "",
        stage: effectiveStage(settings, id),
        components: pat.components.map((c2) => {
          const rid = particle_patterns_default.particleRules[c2];
          const r2 = rid && grammar_rules_default.rules[rid];
          return r2 ? `${c2} (#${rid} ${r2.meaning})` : c2;
        })
      };
    }
    const r = grammar_rules_default.rules[id];
    const c = (settings.csvRows || {})[id];
    return {
      pattern: c && c.pattern || r && r.pattern || "",
      meaning: c && c.meaning || r && r.meaning || "",
      stage: effectiveStage(settings, id)
    };
  }
  function exposureRows() {
    const status = (id) => ({ learn: "learn", faint: "faint", known: "known" })[chosenStage(settings, id)] || "not set";
    const pts = allPoints().map((p) => ({ id: p.id, level: p.level || "", pattern: p.pattern, status: status(p.id), detectable: p.supported }));
    return statsRows(pts, exposure.combined());
  }
  function allPoints() {
    return [
      ...Object.entries(grammar_rules_default.rules).filter(([, r]) => !r.movedTo).map(([id, r]) => ({ id, level: r.level, pattern: r.pattern, meaning: r.meaning, supported: !!r.supported })),
      ...patterns.list.map((p) => ({ id: p.id, level: p.level, pattern: patternTitle(p), meaning: p.meanings.map((m) => m.text).join(" · "), supported: true, particle: true }))
    ].sort((a, b) => levelRank(a.level) - levelRank(b.level) || orderKey(a) - orderKey(b));
  }
  function statusInfo() {
    const unsupported = [...active.strong, ...active.faint].filter((id) => !isKnownId(id) && (settings.progress || {})[id]);
    const dict = { idle: "dictionary not loaded yet", loading: "loading dictionary…", downloading: `downloading dictionary… ${downloadPct}%`, ready: "dictionary ready (offline)", error: "dictionary error: " + tokenizerError }[tokenizerState];
    const mode = renderer instanceof HighlightRenderer ? "CSS highlights" : "span fallback";
    return {
      line: `${active.strong.length} learning · ${active.faint.size} faint · ${dict} · ${mode}`,
      unsupported: unsupported.sort((a, b) => a - b),
      progress: levelProgress(settings, allPoints()),
      strong: active.strong.map((id) => ({ id, color: active.colorOf.get(id), ...ruleInfo(id) }))
    };
  }
  function wanted() {
    return settings.enabled && (active.strong.length > 0 || active.faint.size > 0);
  }
  function applySettings() {
    active = computeActive(settings, PALETTE.length, ALL_IDS);
    rulesetVersion++;
    for (const st of states.values()) renderer.clear(st);
    ui.updateFab();
    for (const b of visible) enqueue(b, true);
    schedule();
  }
  function scanLater(node) {
    if (node && (node.nodeType === 1 || node.nodeType === 3)) {
      scanJobs.push(node);
      schedule();
    }
  }
  function scanStep(budget) {
    const rootNode = scanJobs[0];
    if (!rootNode.isConnected) {
      scanJobs.shift();
      return;
    }
    let w = walkers.get(rootNode);
    if (!w) {
      if (rootNode.nodeType === 3) {
        considerText(rootNode);
        scanJobs.shift();
        return;
      }
      w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
      walkers.set(rootNode, w);
    }
    for (let i = 0; i < budget; i++) {
      const n = w.nextNode();
      if (!n) {
        walkers.delete(rootNode);
        scanJobs.shift();
        return;
      }
      considerText(n);
    }
  }
  function considerText(n) {
    const v = n.nodeValue;
    if (!v || v.length < 1 || !looksJapanese(v)) return;
    const block = findBlock(n, document.body);
    if (!block || observed.has(block)) return;
    observed.add(block);
    io.observe(block);
    maybeHint();
  }
  var hinted = false;
  function maybeHint() {
    if (hinted || !settings.enabled || active.strong.length || active.faint.size) return;
    hinted = true;
    ui.notice("Grammar highlighter: nothing selected yet. Tap 文 (bottom-left) and set some grammar to Learn.");
    setTimeout(() => ui.notice(null), 9e3);
  }
  var io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        visible.add(e.target);
        enqueue(e.target, true);
        lookahead(e.target);
      } else visible.delete(e.target);
    }
    schedule();
  }, { rootMargin: "50%" });
  function lookahead(block) {
    let n = block.nextElementSibling;
    for (let i = 0; n && i < LOOKAHEAD; n = n.nextElementSibling) {
      if (observed.has(n)) {
        enqueue(n, false);
        i++;
      }
    }
  }
  function enqueue(block, front) {
    const st = states.get(block);
    if (st && st.version === rulesetVersion && st.painted) return;
    if (queued.has(block)) {
      if (!front) return;
      queue.splice(queue.indexOf(block), 1);
    }
    queued.add(block);
    if (front) queue.unshift(block);
    else queue.push(block);
  }
  function invalidate(block) {
    const st = states.get(block);
    if (st) {
      renderer.clear(st);
      states.delete(block);
    }
    if (job && job.block === block) job = null;
    if (visible.has(block)) enqueue(block, true);
  }
  function schedule() {
    if (idleHandle) return;
    if (!scanJobs.length && !queue.length && !job) return;
    idleHandle = ric(work) || 1;
  }
  function work(deadline) {
    idleHandle = 0;
    let steps = 0;
    try {
      while (deadline.timeRemaining() > 3 || steps === 0) {
        steps++;
        if (scanJobs.length) {
          scanStep(400);
          continue;
        }
        if (!tokenizer) {
          ensureTokenizer();
          break;
        }
        if (!job && !queue.length) break;
        analysisStep();
      }
    } catch (e) {
      console.error("[grammar-highlighter]", e);
    }
    gc();
    schedule();
  }
  function analysisStep() {
    if (!job) {
      const block2 = queue.shift();
      queued.delete(block2);
      if (!block2.isConnected) return;
      let st2 = states.get(block2);
      const fresh = collectBlock(block2);
      if (!st2 || st2.text !== fresh.text) {
        if (st2) renderer.clear(st2);
        st2 = { text: fresh.text, map: fresh, matches: null, version: -1, painted: null };
        states.set(block2, st2);
      } else if (st2.mapStale || !st2.painted) {
        st2.map = fresh;
        st2.mapStale = false;
      }
      if (st2.version === rulesetVersion && st2.matches) {
        paint(block2, st2);
        return;
      }
      job = { block: block2, st: st2, sentences: splitSentences(st2.text), i: 0, acc: [] };
      return;
    }
    const { st, sentences } = job;
    if (job.i < sentences.length) {
      const [s, e] = sentences[job.i++];
      const sent = st.text.slice(s, e);
      if (looksJapanese(sent)) {
        let cached = matchCache.get(sent);
        if (!cached) {
          let toks = tokenCache.get(sent);
          if (!toks) {
            toks = normalizeTokens(tokenizer.tokenize(sent));
            tokenCache.set(sent, toks);
          }
          const raw = matchSentence(compiled, toks, sent, patterns);
          cached = { raw, all: resolveMatches(raw, byId) };
          matchCache.set(sent, cached);
        }
        const ms = cached.raw;
        if (cached.all.length) {
          const day = dayNum();
          exposure.add(sentenceEvents(cached.all, sent, PAGE, day), day, PAGE, sent);
        }
        for (const m of ms) job.acc.push({ ...m, segs: m.segs.map(([a, b]) => [a + s, b + s]), start: m.start + s, end: m.end + s });
      }
      if (job.i < sentences.length) return;
    }
    st.matches = resolveMatches(job.acc, byId, isShown);
    st.version = rulesetVersion;
    const block = job.block;
    job = null;
    paint(block, st);
  }
  function paint(block, st) {
    if (!block.isConnected) return;
    const items = [];
    for (const m of wanted() ? st.matches : []) {
      if (active.colorOf.has(m.id)) items.push({ match: m, id: m.id, style: "s" + active.colorOf.get(m.id) });
      else if (active.faint.has(m.id)) items.push({ match: m, id: m.id, style: "faint" });
    }
    if (st.mapStale) {
      st.map = collectBlock(block);
      st.mapStale = false;
    }
    renderer.render(st, items, document);
    document.documentElement.dataset.jghPainted = String(countPainted());
  }
  function countPainted() {
    let n = 0;
    for (const st of states.values()) if (st.painted) n += st.painted.length;
    return n;
  }
  var gcTimer = 0;
  function gcSoon() {
    if (!gcTimer) gcTimer = setTimeout(() => {
      gcTimer = 0;
      lastGc = 0;
      gc();
    }, 300);
  }
  var lastGc = 0;
  function gc() {
    const now = performance.now();
    if (now - lastGc < 2e3) return;
    lastGc = now;
    for (const [block, st] of states) {
      if (!block.isConnected) {
        renderer.clear(st);
        states.delete(block);
      }
    }
    for (const b of observed) {
      if (!b.isConnected) {
        io.unobserve(b);
        observed.delete(b);
        visible.delete(b);
      }
    }
  }
  function ensureTokenizer() {
    if (tokenizerState !== "idle") return;
    tokenizerState = "loading";
    let hideTimer = 0;
    loadTokenizer({
      progress: (f) => {
        tokenizerState = "downloading";
        downloadPct = Math.round(f * 100);
        ui.notice(`Downloading Japanese dictionary (one time, ~18 MB)… ${downloadPct}%`);
      },
      done: () => {
        ui.notice("Dictionary saved: works offline from now on.");
        hideTimer = setTimeout(() => ui.notice(null), 3500);
      }
    }).then((t) => {
      tokenizer = t;
      tokenizerState = "ready";
      document.documentElement.dataset.jghState = "ready";
      schedule();
    }, (e) => {
      tokenizerState = "error";
      tokenizerError = e && e.message ? e.message : String(e);
      clearTimeout(hideTimer);
      ui.notice("Grammar highlighter: could not load the dictionary (" + tokenizerError + "). Reload to retry.");
      setTimeout(() => ui.notice(null), 8e3);
      console.error("[grammar-highlighter] dictionary", e);
    });
  }
  function onClick(e) {
    if (ui.contains(e.target)) return;
    if (ui.popupOpen) {
      ui.closePopup();
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (!wanted()) return;
    const x = e.clientX, y = e.clientY;
    const hits = [];
    const candidates = [];
    const tb = e.target && e.target.nodeType === 1 ? findBlock(e.target, document.body) : null;
    if (tb && states.has(tb)) candidates.push(tb);
    for (const b of visible) if (b !== tb && states.has(b)) candidates.push(b);
    for (const b of candidates) {
      const st = states.get(b);
      for (const p of renderer.hitTest(st, x, y, e.target)) hits.push({ p, st });
      if (hits.length) break;
    }
    if (!hits.length) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const len = (m) => m.segs.reduce((a, s) => a + s[1] - s[0], 0);
    hits.sort((a, b) => len(a.p.match) - len(b.p.match));
    const items = hits.map(({ p, st }) => {
      const seen = exposure.combined().get(p.id) || EMPTY_STATS;
      const item = { id: p.id, style: p.style, ...ruleInfo(p.id), text: p.match.segs.map(([a, b]) => st.text.slice(a, b)).join("…"), seen: { total: seen.total, last30: seen.last30 } };
      const pat = patterns.byId.get(p.id);
      if (pat) {
        item.meanings = p.match.meanings.map((k) => pat.meanings[k].text);
        item.otherMeanings = pat.meanings.map((m) => m.text).filter((t) => !item.meanings.includes(t));
      }
      return item;
    });
    ui.showPopup(items, x, y, pageIsDark(e.target));
  }
  function boot() {
    const style = document.createElement("style");
    style.setAttribute(UI_ATTR, "");
    style.textContent = paletteCss(PREFIX);
    (document.head || document.documentElement).append(style);
    window.addEventListener("click", onClick, true);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        ui.closePopup();
        ui.closePanel();
      }
    }, true);
    mo = new MutationObserver((muts) => {
      for (const m of muts) {
        const t = m.target;
        if (t.nodeType === 1 && (t.hasAttribute(UI_ATTR) || t.closest && t.closest("[" + UI_ATTR + "]"))) continue;
        if (m.type === "characterData") {
          const b = findBlock(t, document.body);
          if (b && states.has(b)) invalidate(b);
          continue;
        }
        let touched = false;
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && n.hasAttribute(UI_ATTR)) continue;
          if (n.nodeType === 1 || n.nodeType === 3) {
            scanLater(n);
            touched = true;
          }
        }
        if (m.removedNodes.length) {
          touched = true;
          gcSoon();
        }
        if (touched) {
          const b = t.nodeType === 1 ? isBlockEl(t) ? t : findBlock(t, document.body) : null;
          if (b && states.has(b)) invalidate(b);
        }
      }
      schedule();
    });
    mo.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });
    if (typeof GM_registerMenuCommand === "function") {
      GM_registerMenuCommand("Grammar highlighter settings", () => ui.openPanel());
      GM_registerMenuCommand("Grammar exposure stats", () => ui.openStats());
      GM_registerMenuCommand("Toggle highlighting on/off", () => ui.h.saveSettings({ enabled: !settings.enabled }));
      GM_registerMenuCommand("Sync progress now", () => {
        if (!settings.sync) {
          ui.openPanel();
          return;
        }
        ui.notice("Syncing…");
        syncNow().then((r) => ui.notice(`Synced: ${r.changed} change(s) received.`), (e) => ui.notice("Sync failed: " + e.message)).finally(() => setTimeout(() => ui.notice(null), 4e3));
      });
    }
    if (typeof GM_addValueChangeListener === "function") {
      GM_addValueChangeListener("settings", (k, oldV, newV, remote) => {
        if (remote) {
          settings = { ...DEFAULT_SETTINGS, ...newV || {} };
          applySettings();
        }
      });
      for (const k of ["exposure", "exposureRemote"]) GM_addValueChangeListener(k, () => exposure.invalidate());
    }
    applySettings();
    scanLater(document.body || document.documentElement);
  }
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
