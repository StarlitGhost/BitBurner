import { rootServers, calcBestTarget } from "toolbox.ts";

/** @param {NS} ns */
export async function main(ns: NS) {
  const swarm = new Set<string>([]);
  // Infinite loop that continously hacks/grows/weakens the target server
  while(true) {
    // rebuild our swarm
    swarm.clear();
    for (const server of rootServers(ns, "home")) {
      swarm.add(server);
    }
    swarm.delete("home");

    // calculate the best target for our hacking level
    const target = calcBestTarget(ns);
    const moneyThresh = ns.getServerMaxMoney(target);
    const securityThresh = ns.getServerMinSecurityLevel(target);

    if (ns.getServerSecurityLevel(target) > securityThresh) {
      // If the server's security level is above our threshold, weaken it
      swarm_exec(ns, swarm, "weaken.ts", target);
    } else if (ns.getServerMoneyAvailable(target) < moneyThresh) {
      // If the server's money is less than our threshold, grow it
      swarm_exec(ns, swarm, "grow.ts", target);
    } else {
      // Otherwise, hack it
      swarm_exec(ns, swarm, "hack.ts", target);
    }
    await ns.sleep(10);
  }
}

/**
 * Executes a script from every node in the swarm
 * @param {NS} ns 
 * @param {Set<string>} swarm - a set of server names
 * @param {string} script - the script to execute
 * @param {string} target - the target given to the script
 */
function swarm_exec(ns: NS, swarm: Set<string>, script: string, target: string) {
  const scriptRAM = ns.getScriptRam(script);
  for (const node of swarm) {
    const maxRAM = ns.getServerMaxRam(node);
    const threads = maxRAM / scriptRAM;
    if (threads == 0) { continue; }
    ns.exec(script, node, threads, target);
  }
}