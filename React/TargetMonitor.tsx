import { PortEnum } from "toolbox.ts";
import { LabelledRatio } from "React/Components/LabelledRatio.tsx";
import { NSProp } from "React/Props/NS.ts";

function Target({ns}: NSProp) {
  const [target, setTarget] = React.useState(
    ns.port.peek(PortEnum.BestTarget) == "NULL PORT DATA" ? "n00dles" : ns.port.peek(PortEnum.BestTarget)
  );

  React.useEffect(() => {
    const interval = setInterval(() => {
      var newTarget = ns.port.peek(PortEnum.BestTarget) == "NULL PORT DATA" ? "n00dles" : ns.port.peek(PortEnum.BestTarget);
      setTarget(() => newTarget);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <div>Target: {target}</div>;
}

function Money({ns}: NSProp) {
  return <LabelledRatio ns={ns} label="Money" numeratorFunc={ns.getServerMoneyAvailable} denominatorFunc={ns.getServerMaxMoney} />
}

function Security({ns}: NSProp) {
  return <LabelledRatio ns={ns} label="Security" numeratorFunc={ns.getServerSecurityLevel} denominatorFunc={ns.getServerMinSecurityLevel} />
}

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.clearLog();
  ns.printRaw(<Target ns={ns} />);
  ns.printRaw(<Money ns={ns} />);
  ns.printRaw(<Security ns={ns} />);
  ns.ui.openTail();
  ns.ui.setTailTitle("Current Target");
  ns.ui.resizeTail(255, 105);
  const [width, height] = ns.ui.windowSize();
  ns.ui.moveTail(width - 255 - 140, 50);
  
  await new Promise(() => ({}));
}