import { allServers, range, memoize } from "toolbox.ts"

// for keeping track of which contract types we've already infodumped
var infoDumped = new Set<string>();

/** Just prints the contents of the coding contract,
 *  but only if it's the first of its type encountered.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function infoDump(ns: NS, contract: string, host: string) {
  const contractType = ns.codingcontract.getContractType(contract, host);
  if (infoDumped.has(contractType)) { return; }
  infoDumped.add(contractType);

  const description = ns.codingcontract.getDescription(contract, host);
  const data = ns.codingcontract.getData(contract, host);
  ns.print("/**");
  ns.print(description);
  ns.print("*/");
  ns.print("data = ", data);
}

/** Completes "Find Largest Prime Factor" contracts.
 * 
 *  Finds the largest prime factor of the given number,
 *  and submits it as the answer.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function largestPrimeFactor(ns: NS, contract: string, host: string) {
  const num = ns.codingcontract.getData(contract, host) as number;
  
  var workingNum = num;
  var factors = new Array<number>();
  var d = 2;

  while (workingNum > 1) {
    while (workingNum % d === 0) {
      factors.push(d);
      workingNum /= d;
    }
    d += 1;
  }
  const maxFactor = Math.max(...factors);

  ns.print(`${num} => [${factors}] => ${maxFactor}`);
  const reward = ns.codingcontract.attempt(maxFactor, contract, host);
  ns.print(reward);
}

/** Completes "Subarray with Maximum Sum" contracts.
 * 
 *  Finds the subarray with the maximum sum and submits that sum
 *  as the answer.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function subarrayWithMaximumSum(ns: NS, contract: string, host: string) {
  const array = ns.codingcontract.getData(contract, host) as Array<number>;
  var maximumSum;
  var bestSlice;
  for (const start of range(array.length + 1)) {
    for (const end of range(start + 1, array.length + 1)) {
      const slice = array.slice(start, end);
      const sum = slice.reduce((a, b) => a + b, 0);
      if (maximumSum === undefined || sum > maximumSum) {
        maximumSum = sum;
        bestSlice = slice;
      }
    }
  }
  ns.print(array);
  ns.print(`[${bestSlice}]: ${maximumSum}`);
  const reward = ns.codingcontract.attempt(maximumSum, contract, host);
  ns.print(reward);
}

/** Completes "Total Ways to Sum" contracts.
 * 
 *  Finds the number of ways a number can be summed to,
 *  and submits that as the answer.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function totalWaysToSum(ns: NS, contract: string, host: string) {
  const num = ns.codingcontract.getData(contract, host) as number;
  
  // 6
  // [5, 1]
  // [4, 2]
  // [4, 1, 1]
  // [3, 3]
  // [3, 2, 1]
  // [3, 1, 1, 1]
  // [2, 2, 2]
  // [2, 2, 1, 1]
  // [2, 1, 1, 1, 1]
  // [1, 1, 1, 1, 1, 1]
  function* waysToSum(num: number, I: number = 1) {//: Iterable<Array<number>> {
    yield 1;
    //yield [num];
    for (var i of range(I, Math.floor(num / 2) + 1)) {
      for (const p of waysToSum(num - i, i)) {
        yield 1;
        //yield [i].concat(p);
      }
    }
  };

  var result = waysToSum(num).reduce((sum, n) => sum + n);
  //ns.print(result);
  ns.print(`${num} => ${result}`);
  //const reward = ns.codingcontract.attempt(waysToSum.length, contract, host);
  //ns.print(reward);
}

/** Completes "Algorithmic Stock Trader I" contracts.
 * 
 *  Finds the best buy and sell price in the array and submits
 *  the profit as the answer.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function stockTraderI(ns: NS, contract: string, host: string) {
  const array = ns.codingcontract.getData(contract, host) as Array<number>;
  ns.print(array);
  var bestProfit = 0;
  var bestBuy, bestSell;
  for (const [index, buy] of array.entries()) {
    for (const sell of array.slice(index + 1)) {
      const profit = sell - buy;
      if (profit > bestProfit) {
        bestBuy = buy;
        bestSell = sell;
        bestProfit = profit;
      }
    }
  }
  const reward = ns.codingcontract.attempt(bestProfit, contract, host);
  ns.print(`buy: ${bestBuy}, sell: ${bestSell} => ${bestProfit}`);
  ns.print(reward);
}

/** Completes "Encryption I: Caesar Cipher" contracts.
 * 
 *  Performs a Caesar Cipher on the text and submits the result
 *  as the answer.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function caesarCipher(ns: NS, contract: string, host: string) {
  const [text, lshift] = ns.codingcontract.getData(contract, host) as [string, number];
  const A = "A".charCodeAt(0);
  const cipher = Array.from(text).map((char) => {
    if (char === " ") { return " "; }
    const c = ((char.charCodeAt(0) - A - lshift) % 26);
    return String.fromCharCode((c < 0 ? c + 26 : c) + A);
  }).join("");
  const reward = ns.codingcontract.attempt(cipher, contract, host);
  ns.print(`${text} << ${lshift} => ${cipher}`);
  ns.print(reward);
}

/** Completes "Compression I: RLE Compression" contracts.
 * 
 *  Performs run-length encoding on the given string,
 *  and submits it as the answer.
 * 
 *  @param {NS} ns
 *  @param {string} contract - the contract's filename
 *  @param {string} host - the host the contract is on
 */
function rleCompress(ns: NS, contract: string, host: string) {
  const text = ns.codingcontract.getData(contract, host) as string;
  var rle = "";
  var runLength = 1;
  for (const [index, char] of Array.from(text).entries()) {
    if (index === 0) continue;
    if (char === text.at(index - 1)) {
      runLength += 1;
      if (runLength === 10) {
        rle += String(runLength - 1) + char;
        runLength = 1;
      }
    } else {
      rle += String(runLength) + text.at(index - 1);
      runLength = 1;
    }
  }
  rle += String(runLength) + text.at(-1);
  ns.print("in: " + text);
  ns.print("rle: " + rle);
  const reward = ns.codingcontract.attempt(rle, contract, host);
  ns.print(reward);
}

export async function main(ns: NS) {
  infoDumped.clear();
  ns.disableLog("scan");
  ns.disableLog("codingcontract.attempt");
  ns.clearLog();
  ns.ui.openTail();
  ns.ui.resizeTail(777, 484);
  ns.print(ns.self().tailProperties);

  // a map of contract types to functions that will complete them
  const operatives = new Map<string, ((ns: NS, contract: string, host: string) => void) | undefined>([
    ["Find Largest Prime Factor", largestPrimeFactor],
    ["Subarray with Maximum Sum", subarrayWithMaximumSum],
    ["Total Ways to Sum", undefined],//totalWaysToSum],
    ["Total Ways to Sum II", undefined],
    ["Spiralize Matrix", undefined],
    ["Array Jumping Game", undefined],
    ["Array Jumping Game II", undefined],
    ["Merge Overlapping Intervals", undefined],
    ["Generate IP Addresses", undefined],
    ["Algorithmic Stock Trader I", stockTraderI],
    ["Algorithmic Stock Trader II", undefined],
    ["Algorithmic Stock Trader III", undefined],
    ["Algorithmic Stock Trader IV", undefined],
    ["Minimum Path Sum in a Triangle", undefined],
    ["Unique Paths in a Grid I", undefined],
    ["Unique Paths in a Grid II", undefined],
    ["Shortest Path in a Grid", undefined],
    ["Sanitize Parentheses in Expression", undefined],
    ["Find All Valid Math Expressions", undefined],
    ["HammingCodes: Integer to Encoded Binary", undefined],
    ["HammingCodes: Encoded Binary to Integer", undefined],
    ["Proper 2-Coloring of a Graph", undefined],
    ["Compression I: RLE Compression", rleCompress],
    ["Compression II: LZ Decompression", undefined],
    ["Compression III: LZ Compression", undefined],
    ["Encryption I: Caesar Cipher", caesarCipher],
    ["Encryption II: Vigenère Cipher", undefined],
    ["Square Root", undefined],
    ["Total Number of Primes", undefined],
    ["Largest Rectangle in a Matrix", undefined],
  ]);

  for (const host of allServers(ns, "home")) {
    const contracts = ns.ls(host, "contract");
    for (const contract of contracts) {
      const contractType = ns.codingcontract.getContractType(contract, host);
      ns.print(`${contract}@${host} [${contractType}]`);
      const operative = operatives.get(contractType);
      if (operative) {
        operative(ns, contract, host);
      } else {
        infoDump(ns, contract, host);
      }
    }
  }
}