import { PortEnum, allServers, rootServers, calcBestTarget } from "toolbox.ts";

// all the scripts we want to distribute
const toolbox = ["eht.ts", "workers/weaken.ts", "workers/grow.ts", "workers/hack.ts", "workers/share.ts"];

/** @param {NS} ns */
export async function main(ns: NS) {
  const script = ns.args.length > 0 ? ns.args[0] as string : "eht.ts";
  distribute(ns);
  const target = calcBestTarget(ns);
  hackTarget(ns, script, target);
}

/** Copies our scripts to all the servers we have access to,
 *  and gets root access on them if possible
 *  @param {NS} ns
 */
function distribute(ns: NS) {
  // loop over all of this server's connections
  for (const target of allServers(ns, "home")) {
    if (target == "home") {
      continue;
    }
    // copy our scripts to the target
    ns.scp(toolbox, target, "home");

    // root the target, if we can
    nukeTarget(ns, target);
  }
}

/** Runs all the available port hacking tools on the target,
 *  then nukes it for root access if enough ports were opened
 *  @param {NS} ns
 *  @param {string} target - the target server
 */
function nukeTarget(ns: NS, target: string) {
  if (ns.hasRootAccess(target)) {
    return;
  }

  const tools = new Map([
    ["BruteSSH.exe", ns.brutessh],
    ["FTPCrack.exe", ns.ftpcrack],
    ["relaySMTP.exe", ns.relaysmtp],
    ["HTTPWorm.exe", ns.httpworm],
    ["SQLInject.exe", ns.sqlinject],
  ]);

  var validTools = 0;
  // run all of our port hacking tools on the target
  for (const [tool, portHack] of tools) {
    if (ns.fileExists(tool, "home")) {
      portHack(target);
      validTools += 1;
    }
  }

  // if we can open enough ports, get root access to target server
  if (validTools >= ns.getServerNumPortsRequired(target)) {
    ns.nuke(target);
  }
}

/** Tells the swarm to hack target server
 *  @param {NS} ns
 *  @param {string} script - the scripts to run
 *  @param {string} target - the target server
 */
function hackTarget(ns: NS, script: string, target: string) {
  for (const node of rootServers(ns, "home")) {
    // calculate how many threads we can use
    const scriptRAM = ns.getScriptRam(script, node);
    var serverRAM = ns.getServerMaxRam(node);
    // reserve 64GB of RAM on our home machine,
    // or half the RAM if smaller than 64GB
    if (node === "home") {
      serverRAM = Math.max(serverRAM - 64, serverRAM / 2);
    }
    const threads = Math.floor(serverRAM / scriptRAM);

    // some nodes have 0 RAM, skip those
    if (serverRAM == 0 || threads == 0 || threads == Infinity) {
      continue;
    }

    // kill any matching old scripts on the node
    ns.scriptKill(script, node);
    // hack the target from this node!
    ns.exec(script, node, threads, target);
  }
  ns.port.clear(PortEnum.BestTarget);
  ns.port.write(PortEnum.BestTarget, target);
  if (!ns.isRunning("React/TargetMonitor.tsx", "home")) { ns.exec("React/TargetMonitor.tsx", "home"); }
}