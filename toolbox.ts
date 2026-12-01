export enum PortEnum {
  BestTarget = 1,
}

/** Calculates the value of hacking a target
 *  @param {NS} ns
 *  @param {string} target - the target server
 *  @returns {Number} - ratio of MaxMoney/MinSecurity of target server
 */
function assess(ns: NS, target: string): number {
  const reqHackLevel = ns.getServerRequiredHackingLevel(target);
  const myHackLevel = ns.getHackingLevel();

  // target hacking level is too high, abort
  if (reqHackLevel > myHackLevel / 2) {
    return 0;
  }
  const maxMoney = ns.getServerMaxMoney(target);
  const minSecurity = ns.getServerMinSecurityLevel(target);
  
  const ratio = maxMoney / minSecurity;

  return ratio;
}

/** Iterates over all servers and returns the best target to hack
 *  @param {NS} ns
 *  @returns {string} target to be hacked
 */
export function calcBestTarget(ns: NS): string {
  var bestRatio = 0;
  var bestTarget = "n00dles";
  for (const server of rootServers(ns, "home")) {
    const ratio = assess(ns, server);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestTarget = server;
    }
  }
  return bestTarget;
}

/** An iterator over all servers
 *  @param {NS} ns
 *  @param {string} startServer - the server to start from
 *  @returns {Iterable.<string>} a generator of iterable server names
*/
export function* allServers(ns: NS, startServer: string): Iterable<string> {
  const servers = (startServer == "home") ? ns.scan(startServer) : ns.scan(startServer).slice(1);
  for (const server of servers) {
    yield* allServers(ns, server);
  }
  yield startServer;
}

/** An iterator over all servers we have root access to
 *  @param {NS} ns
 *  @param {string} startServer - the server to start from
 *  @returns {Iterable.<string>} a generator of iterable server names
*/
export function* rootServers(ns: NS, startServer: string): Iterable<string> {
  for (const server of allServers(ns, startServer)) {
    if (ns.hasRootAccess(server)) {
      yield server;
    }
  }
}

/** An awaitable condition checker
 *  Example: await until(() => (ready && func() > 0));
 *  @param {() => boolean} conditionFunc - a function returning a bool
 */
export function until(conditionFunc: () => boolean): Promise<void> {
  const poll = (resolve: () => void) => {
    if (conditionFunc()) resolve();
    else setTimeout(() => poll(resolve), 1000);
  }
  return new Promise<void>(poll);
}

export function range(stop: number): Iterable<number>;
export function range(start: number, stop: number): Iterable<number>;
export function range(start: number, stop: number, step: number): Iterable<number>;
/** Python's range() function!
 *  @param {number} start - the start of the range
 *  @param {number} stop - the end of the range
 *  @param {number} step - the space between each value in the range
 */
export function* range(start: number, stop?: number, step: number = 1): Iterable<number> | undefined {
  if (typeof stop == 'undefined') {
    stop = start;
    start = 0;
  }
  if ((step > 0 && start >= stop) || (step < 0 && start <= stop)) {
    return;
  }

  for (var i = start; step > 0 ? i < stop : i > stop; i += step) {
    yield i;
  }
}

export function memoize(func: (...args: any) => any): any {
  var cache = new Map<string, any>();
  return (...args: any) => {
    const stringArgs = JSON.stringify(args);
    if (cache.has(stringArgs)) {
      var result = cache.get(stringArgs);
      return result;
    } else {
      var results = func(...args);
      results = Array.from(results);
      cache.set(stringArgs, results);
      return results;
    }
  }
}