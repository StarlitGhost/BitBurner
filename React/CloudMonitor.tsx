import { NSProp } from "React/Props/NS.ts";

interface CloudServerProps {
  ns: NS;
  hostname: string;
}
function CloudServer({ns, hostname}: CloudServerProps) {
  const [usedRAM, setUsedRAM] = React.useState(ns.getServerUsedRam(hostname));
  const [maxRAM, setMaxRAM] = React.useState(ns.getServerMaxRam(hostname));
  const [percentage, setPercentage] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      const newUsedRAM = ns.getServerUsedRam(hostname);
      const newMaxRAM = ns.getServerMaxRam(hostname);
      setUsedRAM(() => newUsedRAM);
      setMaxRAM(() => newMaxRAM);
      setPercentage((newUsedRAM / newMaxRAM) * 100);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const theme = ns.ui.getTheme();
  const serverStyle = {
    border: `1px solid ${theme.secondarydark}`,
    textAlign: "center",
    verticalAlign: "center",
    lineHeight: "1.45em",
    fontSize: "9.5pt",
  };
  const progressStyle = {
    position: "relative",
    height: "3px",
  };
  const barStyle = {
    display: "block",
    width: `${percentage}%`,
    height: "100%",
    background: theme.white,
  };
  return (
    <div style={serverStyle}>
      ☁️{hostname.split("-").at(-1)}<br/>
      {ns.format.ram(maxRAM, 0)}
      <div style={progressStyle}><span style={barStyle}></span></div>
    </div>
  );
}

function CloudGrid({ns}: NSProp) {
  const [servers, setServers] = React.useState(ns.cloud.getServerNames());
  const columns = 5;
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      setServers(ns.cloud.getServerNames());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, ${100 / columns}%)`,
    height: "100%",
  };

  return (
    <div style={gridStyle}>
      {servers.map((server, index) =>
        <CloudServer ns={ns} hostname={server} />
      )}
    </div>
  );
}

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.clearLog();
  ns.printRaw(<CloudGrid ns={ns} />);
  ns.ui.openTail();
  ns.ui.setTailTitle("Cloud Servers");
  const [width, height] = [249, 240];
  ns.ui.resizeTail(width, height);
  const [winWidth, winHeight] = ns.ui.windowSize();
  ns.ui.moveTail(0, winHeight - height - 5);
  
  await new Promise(() => ({}));
}