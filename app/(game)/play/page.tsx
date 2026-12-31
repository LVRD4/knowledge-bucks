import { StartGame } from "./start-game";

/**
 * The game's frame. React draws this once; after that the code in packages/game owns
 * these elements and finds them by id, so keep the ids and do not add state here.
 */
export default function GamePage() {
  return (
    <>
      <canvas id="c" aria-label="Island town" />
      <div id="labels" />
      <div id="top">
        <button id="money" aria-label="Open money jars">
          <span className="t"><small>Spending</small><b id="mcash" /></span>
          <span className="t"><small>Bills</small><b id="mbills" /><i><u id="pbills" /></i></span>
          <span className="t"><small>Goal</small><b id="mgoal" /><i><u id="pgoal" /></i></span>
          <span className="t"><small>Safety</small><b id="msafe" /></span>
        </button>
        <div>
          <div id="goal" role="status">Loading the island</div>
          <button id="end" />
        </div>
      </div>
      <div id="toast" role="status" />
      <div id="stick" aria-hidden="true"><div id="knob" /></div>
      <button id="act" className="hot" hidden />
      <div id="zoom" hidden>
        <button id="zin" aria-label="Zoom in">+</button>
        <button id="zout" aria-label="Zoom out">−</button>
      </div>
      <div id="bar">
        <div id="tools" hidden>
          <button id="tturn">Turn</button>
          <button id="tput" className="hot">Place</button>
          <button id="tsell">Sell</button>
          <button id="tstop">Put away</button>
        </div>
        <div id="tray" hidden />
        <div id="foot">
          <div id="views">
            <button id="vwalk">Walk</button>
            <button id="vgod">God view</button>
          </div>
          <button id="note">Notebook</button>
        </div>
      </div>
      <div id="veil" hidden>
        <div id="sheet" role="dialog" aria-modal="true" tabIndex={-1} />
      </div>
      <button id="skip" aria-label="Skip" hidden />
      <div id="fx" aria-hidden="true" />
      <StartGame />
    </>
  );
}
