/** Closes de objeto: ficam nítidos na frente, com o cenário do plano desfocado atrás. */
import { PELE } from "../../library/characters/casalCabeca";
import { INK, Part, Tube } from "../engine/draw";
import { FONT } from "../engine/ui";
import { PointHand } from "../rig/hands";
/** Calendário de mesa e a mão do Nilo (mesma mão, pele, manga e fio vermelho da ficha) apontando o 8. */
export const CloseCalendario = ({ f }: { f: number }) => { const y = 3 * Math.sin((f / 24) * Math.PI * 0.8); return <g>
  <Part d="M-60,1390H1140V1980H-60Z" fill="#a8683f" shade="#7f4a2b" sx={0} sy={-26} w={7} /><ellipse cx={500} cy={1424} rx={390} ry={34} fill="#140c18" opacity={0.4} />
  <Part d="M190,1420L250,560H760L820,1420Z" fill="#8f2436" shade="#6b1827" w={8} /><Part d="M170,600H790V1400H170Z" fill="#fff8e6" shade="#e2d3b8" w={8} /><path d="M174,604H786V790H174Z" fill="#d6334c" /><path d="M170,790H790" stroke={INK} strokeWidth={7} />
  {[270, 385, 575, 690].map((x) => <g key={x}><circle cx={x} cy={650} r={15} fill={INK} /><path d={`M${x},650V560`} stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d={`M${x},648V562`} stroke="#c9ced8" strokeWidth={11} strokeLinecap="round" /></g>)}
  <g fontFamily={FONT} textAnchor="middle"><text x={480} y={765} fontSize={76} fill="#fff">SEM ESPIRRAR</text><text x={480} y={1165} fontSize={430} fill={INK}>8</text><text x={480} y={1330} fontSize={150} fill="#d6334c">MESES</text></g>
  <g transform={`translate(905 ${1290 + y}) rotate(-142) scale(3.6 -3.6)`}><Tube d="M-150,-14Q-80,10 -26,3" w={62} fill="#2f8088" shade="#1f5c66" cap="butt" /><path d="M-24,-29V35" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d="M-24,-29V35" stroke="#d6334c" strokeWidth={9} strokeLinecap="round" /><PointHand k={PELE.nilo} /></g></g>; };
