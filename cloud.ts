import { PortEnum, until } from "toolbox.ts";

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.clearLog();
  //const tailProps = ns.self().tailProperties;
  //ns.print(tailProps);
  ns.ui.openTail();
  const [width, height] = [550, 57];
  ns.ui.resizeTail(width, height);
  const [winWidth, winHeight] = ns.ui.windowSize();
  ns.ui.moveTail(1424.4, winHeight - height - 5);
  if (!ns.isRunning("React/CloudMonitor.tsx", "home")) { ns.exec("React/CloudMonitor.tsx", "home"); }
  await buyServers(ns);
  await upgradeServers(ns);
}

async function buyServers(ns: NS) {
  // how much ram to buy
  const ram = 8;

  // track how many servers we have, for iteration and naming
  let i = ns.cloud.getServerNames().length;

  // keep trying to purchase cloud servers until we've reached the maximum amount
  while (i < ns.cloud.getServerLimit()) {
    ns.print(
      `next purchase: ${"cloud-"+i} [${ns.format.ram(ram, 0)}] `+
      `for \$${ns.format.number(ns.cloud.getServerCost(ram))}`
    );
    // wait until we have enough money to purchase access to a server
    await until(() => (ns.getServerMoneyAvailable("home") > ns.cloud.getServerCost(ram)));
    // buy the server
    const hostname = ns.cloud.purchaseServer("cloud-" + i, ram);
    // exec distribute.ts on home to copy and execute hacking script on new server
    ns.exec("distribute.ts", "home");
    // increment our iterator to indicate that we've bought a new server
    ++i;
  }
}

async function upgradeServers(ns: NS) {
  // sort the servers numerically
  const servers = ns.cloud.getServerNames().sort((a, b) => Number(a) - Number(b));

  // keep trying to upgrade cloud servers until they've all reached the maximum RAM size
  while (!servers.every((server) => ns.getServerMaxRam(server) == ns.cloud.getRamLimit())) {
    // grab all the lowest RAM servers to upgrade first
    const minRAM = Math.min(...servers.map((server) => ns.getServerMaxRam(server)));
    const lowestRAMServers = servers.filter(server => ns.getServerMaxRam(server) === minRAM);
    for (const server of lowestRAMServers) {
      // keep half the current target's max money in reserve, or $1b, whichever is smaller
      const targetMoney = ns.getServerMaxMoney(ns.peek(PortEnum.BestTarget));
      const reserve = targetMoney / 2;
      // we want to double the RAM with each upgrade
      const curRAM = ns.getServerMaxRam(server);
      const newRAM = curRAM * 2;
      const cost = ns.cloud.getServerUpgradeCost(server, newRAM);
      // print our next upgrade info to the tail log
      ns.print(
        `next upgrade: `+
        `${server} [${ns.format.ram(newRAM, 0)}] `+
        `for \$${ns.format.number(cost)} (\$${ns.format.number(reserve + cost)})`
      );
      // when we have enough money to upgrade this server...
      await until(() => (ns.getServerMoneyAvailable("home") - reserve > cost));
      // ...upgrade it and exec distribute.ts to reinit hacking script with the new RAM size
      ns.cloud.upgradeServer(server, newRAM);
      ns.exec("distribute.ts", "home");
    }
    // Make the script wait for a second before looping again.
    // Removing this line will cause an infinite loop and crash the game.
    await ns.sleep(1000);
  }
}