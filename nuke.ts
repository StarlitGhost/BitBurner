/** @param {NS} ns */
export async function main(ns: NS) {
  const target = ns.args[0] as string;
  
  const tools = new Map([
    ["BruteSSH.exe", ns.brutessh],
    ["FTPCrack.exe", ns.ftpcrack],
    ["relaySMTP.exe", ns.relaysmtp],
    ["HTTPWorm.exe", ns.httpworm],
    ["SQLInject.exe", ns.sqlinject],
  ]);

  var validTools = 0;
  // root the target, if we can
  if (!ns.hasRootAccess(target)) {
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
}