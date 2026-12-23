import {panelNavigation} from '../../arcade-controls.ts';
import {renderGameHelp} from '../../game-help.ts';
import {bindGameHelp} from '../../game-help-view.ts';
import type {Controls} from './game.ts';

type Binding = [action: string, ...keys: string[]];

export function flightGuide(style: Controls) {
  const notes = {
    mouse: 'Aim with the mouse or arrows. A/D slides and banks the ship. Release to level out. Esc frees the mouse and pauses.',
    keyboard: 'Left hand on WASD, right hand on the arrows. Strafe to lean and slide without turning. Release to level out.',
    touch: 'Drag the right stick to steer. Release to fly straight. Use your left thumb to fire. Tap LEVEL to recover after a steep turn.',
    gamepad: 'Connect a standard gamepad and press a button. Move the left stick gently to aim. Arrow keys also steer.',
  };
  const touch = style === 'touch', pad = style === 'gamepad', mouse = style === 'mouse';
  const steering: Binding[] = touch ? [
    ['Pitch and turn', 'Right stick'], ['Level wings', 'LEVEL'], ['Throttle', '−', '+'], ['Brake to aim', 'BRAKE'], ['Afterburner', 'BOOST'],
  ] : pad ? [
    ['Pitch and turn', 'Left stick'], ['Roll / throttle', 'Right stick'], ['Level wings', 'X'], ['Brake to aim', 'LT'], ['Afterburner', 'RB'], ['Drift', 'LB'],
  ] : [
    ['Faster / slower', 'W', 'S'], ['Strafe left / right', 'A', 'D'], ['Pitch up / down', '↑', '↓'], ['Yaw left / right', '←', '→'],
    ['Roll left / right', 'Q', 'E'], ['Brake to aim', 'X'], ['Afterburner', 'Shift'],
  ];
  const actions: Binding[] = touch ? [
    ['Tap or hold', 'FIRE'], ['Clear threats', 'EMP'], ['Instruments', 'HUD'], ['Pause', 'Ⅱ'],
  ] : pad ? [
    ['Fire', 'RT'], ['EMP pulse', 'B'], ['Change view', 'Y'], ['Pause', 'Start'],
  ] : [
    ['Fire', ...(mouse ? ['Click', 'Space'] : ['Space'])], ['EMP pulse', ...(mouse ? ['Right click', 'F'] : ['F'])],
    ['Level wings', ...(mouse ? ['Middle', 'R'] : ['R'])], ['Rise / descend', 'T', 'G'], ['Drift', 'Alt'], ['Change view', 'V'], ['Pause', 'P'],
  ];
  const group = (title: string, rows: Binding[]) =>
    `<section><h3>${title}</h3><dl>${rows.map(([label,...keys]) =>
      `<div><dt>${label}</dt><dd>${keys.map(key => `<kbd>${key}</kbd>`).join('')}</dd></div>`
    ).join('')}</dl></section>`;
  const tip = touch || pad ? '' : 'H controls · M sound · Enter full screen · Wheel or − / + adjusts throttle';
  return {
    note: notes[style],
    html: `<p>${notes[style]}</p><div class="pilot-bindings">${group('Flight',steering)}${group('Combat & systems',actions)}</div>${tip ? `<small>${tip}</small>` : ''}`,
  };
}

export function horizonNavigation(root:HTMLElement){
  const get=(s:string)=>root.querySelector<HTMLElement>(s)!;
  // Keep the bindings visible even in short laptop windows.
  const showControls = (host: HTMLElement, index: number) => {
    const panel = host.parentElement;
    if (!panel) return;
    if (index !== 1) { panel.scrollTop = 0; return; }
    const resume = panel.querySelector('#resume');
    const start = resume || host;
    const top = start.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    panel.scrollTop += top - 10;
  };
  const field=(id:string)=>[get(`label[for="${id}"]`),get(`#${id}`)];
  const check=(id:string)=>get(`#${id}`).closest('label')!;
  const panel=get('#load-screen .menu-panel'),host=document.createElement('div');host.id='horizon-deck';
  const manual=get('.flight-manual') as HTMLDetailsElement;manual.open=true;
  const guide=document.createElement('div');guide.innerHTML=renderGameHelp('horizon');bindGameHelp(guide);
  panelNavigation(host,'Flight deck sections',[
    {name:'Fly',elements:[get('.field-row'),get('#cruise-setup'),get('#briefing-title'),get('#mode-description'),get('.route-picker'),get('#launch-note')]},
    {name:'Controls',elements:[...field('controls'),get('#control-summary'),...field('sensitivity'),get('.assist-options'),check('invert-y')]},
    {name:'Look',elements:[...field('visual-style'),...field('quality'),...field('view'),check('reduced-motion')]},
    {name:'Sound',elements:[check('sound'),check('music'),get('#load-screen .soundtrack-settings'),get('#music-volume').closest('label')!,get('#effects-volume').closest('label')!]},
    {name:'Guide',elements:[guide,manual,get('#mission-route')]},
  ],0,index=>showControls(host,index));
  // All inputs remain the same live nodes, with their existing handlers and IDs.
  get('.setup-grid').replaceWith(host);
  const pause=get('#pause-screen .pause-panel'),pauseHost=document.createElement('div');pauseHost.id='horizon-pause';
  const radio=get('.pause-radio') as HTMLDetailsElement,look=get('.pause-presentation') as HTMLDetailsElement;radio.open=look.open=true;
  panelNavigation(pauseHost,'Paused flight sections',[
    {name:'Flight',elements:[get('.pause-settings'),get('#pause-cruise-setup')]},
    {name:'Controls & look',elements:[look]},
    {name:'Sound',elements:[radio]},
  ],0,index=>showControls(pauseHost,index));
  pause.insertBefore(pauseHost,get('#resume'));
  const resume=get('#resume');pause.insertBefore(resume,pauseHost);
  const telemetry=document.createElement('button');telemetry.id='hud-detail';telemetry.textContent='HUD';telemetry.setAttribute('aria-label','Show detailed flight instruments');telemetry.setAttribute('aria-pressed','false');
  telemetry.addEventListener('click',()=>{const detailed=root.classList.toggle('detailed-hud');telemetry.setAttribute('aria-pressed',String(detailed));telemetry.setAttribute('aria-label',detailed?'Hide detailed flight instruments':'Show detailed flight instruments');});
  get('.hud-actions').prepend(telemetry);
}
