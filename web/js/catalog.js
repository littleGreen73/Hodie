// Biblioteca de ejercicios por grupo muscular (músculo principal).
// Cada línea: "Nombre | equipo". El id se genera del nombre, así que añadir uno nunca duplica.

export const MUSCLES = [
  "Pecho", "Espalda", "Trapecio", "Hombro", "Bíceps", "Tríceps", "Antebrazo",
  "Cuádriceps", "Isquiotibiales", "Glúteo", "Aductores y abductores", "Gemelos",
  "Abdomen", "Lumbar", "Cardio", "Full body",
];

const RAW = {
  "Pecho": `Press banca | Barra
Press banca agarre cerrado | Barra
Press banca con pausa | Barra
Press inclinado | Barra
Press declinado | Barra
Press banca | Mancuernas
Press inclinado | Mancuernas
Press declinado | Mancuernas
Press suelo | Mancuernas
Press banca | Multipower
Press inclinado | Multipower
Press pecho sentado | Máquina
Press inclinado | Máquina
Press pecho convergente | Máquina
Aperturas planas | Mancuernas
Aperturas inclinadas | Mancuernas
Aperturas | Contractora (pec deck)
Cruce de poleas alto | Polea
Cruce de poleas medio | Polea
Cruce de poleas bajo | Polea
Aperturas a una mano | Polea
Fondos en paralelas (pecho) | Peso corporal
Fondos lastrados | Disco / cinturón
Fondos asistidos | Máquina
Flexiones | Peso corporal
Flexiones declinadas | Peso corporal
Flexiones con lastre | Disco
Flexiones con anillas | Anillas
Pullover | Mancuerna
Press Svend | Disco
Press hexagonal (squeeze press) | Mancuernas
Press landmine | Barra`,

  "Espalda": `Dominadas pronas | Peso corporal
Dominadas supinas | Peso corporal
Dominadas neutras | Peso corporal
Dominadas lastradas | Cinturón
Dominadas asistidas | Máquina
Jalón al pecho agarre ancho | Polea
Jalón al pecho agarre estrecho | Polea
Jalón supino | Polea
Jalón neutro | Polea
Jalón a una mano | Polea
Jalón tras nuca | Polea
Pullover en polea alta | Polea
Remo con barra | Barra
Remo Pendlay | Barra
Remo Yates (supino) | Barra
Remo en T | Barra / máquina
Remo landmine (Meadows) | Barra
Remo con mancuerna a una mano | Mancuerna
Remo con mancuernas en banco inclinado | Mancuernas
Remo sentado en polea agarre estrecho | Polea
Remo sentado en polea agarre ancho | Polea
Remo a una mano en polea | Polea
Remo sentado | Máquina
Remo pecho apoyado | Máquina
Remo alto (high row) | Máquina
Jalón | Máquina
Remo invertido | Peso corporal / TRX
Peso muerto convencional | Barra
Rack pull | Barra
Face pull | Polea`,

  "Trapecio": `Encogimientos | Barra
Encogimientos | Mancuernas
Encogimientos | Máquina / multipower
Encogimientos con barra hexagonal | Barra hexagonal
Remo al mentón | Barra
Remo al mentón | Polea
Paseo del granjero | Mancuernas / kettlebells
Encogimientos en banco inclinado | Mancuernas`,

  "Hombro": `Press militar de pie | Barra
Press militar sentado | Barra
Press militar | Multipower
Press de hombro sentado | Mancuernas
Press Arnold | Mancuernas
Press de hombro | Máquina
Push press | Barra
Press landmine a una mano | Barra
Press Z | Barra
Elevaciones laterales | Mancuernas
Elevaciones laterales | Polea
Elevaciones laterales | Máquina
Elevaciones laterales sentado | Mancuernas
Elevaciones laterales inclinado (lean-away) | Mancuerna
Elevaciones frontales | Mancuernas
Elevaciones frontales | Disco
Elevaciones frontales | Polea
Pájaros (deltoides posterior) | Mancuernas
Pájaros en banco inclinado | Mancuernas
Aperturas inversas | Contractora (pec deck)
Cruces inversos | Polea
Face pull | Polea
Rotación externa | Polea / goma
Rotación interna | Polea / goma
Y-raises | Mancuernas
Pino (handstand push-up) | Peso corporal`,

  "Bíceps": `Curl con barra | Barra
Curl con barra Z | Barra Z
Curl alterno | Mancuernas
Curl martillo | Mancuernas
Curl martillo cruzado | Mancuerna
Curl inclinado | Mancuernas
Curl concentrado | Mancuerna
Curl predicador (Scott) | Barra Z
Curl predicador | Mancuerna
Curl predicador | Máquina
Curl en polea baja | Polea
Curl con cuerda | Polea
Curl Bayesian (polea por detrás) | Polea
Curl en polea alta (doble bíceps) | Polea
Curl spider | Barra Z / mancuernas
Curl araña en banco inclinado | Mancuernas
Curl Zottman | Mancuernas
Curl inverso | Barra Z
Curl 21 | Barra
Curl de bíceps | Máquina
Dominadas supinas (bíceps) | Peso corporal`,

  "Tríceps": `Press francés | Barra Z
Press francés | Mancuernas
Extensión sobre la cabeza | Mancuerna
Extensión sobre la cabeza | Polea / cuerda
Extensión con cuerda (pushdown) | Polea
Extensión con barra recta | Polea
Extensión con barra V | Polea
Extensión a una mano | Polea
Extensión inversa (agarre supino) | Polea
Patada de tríceps | Mancuerna
Patada de tríceps | Polea
Press banca agarre cerrado (tríceps) | Barra
Fondos en banco | Peso corporal
Fondos en paralelas (tríceps) | Peso corporal
Extensión de tríceps | Máquina
Fondos | Máquina
Press JM | Barra
Extensión Tate | Mancuernas
Flexiones diamante | Peso corporal`,

  "Antebrazo": `Curl de muñeca | Barra
Curl de muñeca | Mancuernas
Curl de muñeca inverso | Barra
Curl de muñeca inverso | Mancuernas
Curl inverso | Barra
Rodillo de muñeca (wrist roller) | Rodillo
Colgarse de la barra (dead hang) | Barra
Pinza de discos | Discos
Paseo del granjero (agarre) | Mancuernas
Pronación / supinación | Mancuerna`,

  "Cuádriceps": `Sentadilla trasera | Barra
Sentadilla frontal | Barra
Sentadilla con pausa | Barra
Sentadilla box | Barra
Sentadilla | Multipower
Sentadilla hack | Máquina
Sentadilla péndulo | Máquina
Sentadilla belt squat | Máquina
Sentadilla goblet | Mancuerna / kettlebell
Sentadilla búlgara | Mancuernas
Sentadilla búlgara | Multipower
Sentadilla sissy | Peso corporal
Sentadilla con salto | Peso corporal
Prensa de piernas 45° | Máquina
Prensa horizontal | Máquina
Prensa a una pierna | Máquina
Extensión de cuádriceps | Máquina
Extensión de cuádriceps a una pierna | Máquina
Zancadas caminando | Mancuernas
Zancadas atrás | Mancuernas
Zancadas | Barra
Zancadas | Multipower
Step-up al cajón | Mancuernas
Sentadilla Zercher | Barra
Sentadilla pistol | Peso corporal
Wall sit | Peso corporal`,

  "Isquiotibiales": `Peso muerto rumano | Barra
Peso muerto rumano | Mancuernas
Peso muerto rumano a una pierna | Mancuerna
Peso muerto piernas rígidas | Barra
Buenos días | Barra
Curl femoral tumbado | Máquina
Curl femoral sentado | Máquina
Curl femoral de pie a una pierna | Máquina
Curl femoral | Fitball
Curl nórdico | Peso corporal
Glute-ham raise (GHR) | Banco GHR
Curl femoral con deslizadores | Deslizadores
Pull-through | Polea`,

  "Glúteo": `Hip thrust | Barra
Hip thrust | Máquina
Hip thrust a una pierna | Peso corporal
Puente de glúteo | Barra
Puente de glúteo | Peso corporal
Patada de glúteo | Polea
Patada de glúteo | Máquina
Abducción de cadera sentado | Máquina
Abducción de cadera | Polea
Hiperextensión enfocada a glúteo | Banco 45°
Peso muerto sumo | Barra
Peso muerto con barra hexagonal | Barra hexagonal
Sentadilla sumo | Mancuerna / kettlebell
Zancada lateral | Mancuernas
Zancada cruzada (curtsy) | Mancuernas
Step-up alto | Mancuernas
Frog pump | Peso corporal
Caminata lateral con banda | Goma`,

  "Aductores y abductores": `Aducción de cadera sentado | Máquina
Aducción | Polea
Plancha Copenhague | Peso corporal
Abducción de cadera sentado | Máquina
Abducción tumbado | Peso corporal / tobillera
Abducción de pie | Polea
Sentadilla cosaco | Peso corporal / kettlebell`,

  "Gemelos": `Elevación de talones de pie | Máquina
Elevación de talones de pie | Multipower
Elevación de talones sentado | Máquina
Elevación de talones en prensa | Máquina
Elevación de talones a una pierna | Mancuerna
Elevación de talones (burro) | Máquina
Elevación de puntas (tibial) | Peso corporal / máquina
Saltos a la comba (gemelo) | Comba`,

  "Abdomen": `Crunch | Peso corporal
Crunch en polea (de rodillas) | Polea
Crunch | Máquina
Crunch inverso | Peso corporal
Crunch en banco declinado | Peso corporal / disco
Elevación de piernas colgado | Barra
Elevación de rodillas colgado | Barra
Elevación de piernas en paralelas (capitán) | Banco
Toes to bar | Barra
Plancha frontal | Peso corporal
Plancha lateral | Peso corporal
Plancha con lastre | Disco
Rueda abdominal (ab wheel) | Rueda
Dead bug | Peso corporal
Hollow hold | Peso corporal
Russian twist | Disco / balón
Pallof press | Polea / goma
Leñador alto-bajo (woodchopper) | Polea
Mountain climbers | Peso corporal
V-ups | Peso corporal
Bicicleta | Peso corporal
Dragon flag | Banco
L-sit | Paralelas
Sit-up GHD | Banco GHD`,

  "Lumbar": `Hiperextensión | Banco 45°
Hiperextensión con lastre | Disco
Hiperextensión inversa | Máquina / banco
Bird dog | Peso corporal
Superman | Peso corporal
Extensión lumbar | Máquina
Peso muerto con déficit | Barra
Jefferson curl | Barra / mancuerna`,

  "Cardio": `Cinta (correr) | Cinta
Cinta inclinada (caminar) | Cinta
Bicicleta estática | Bicicleta
Assault bike / Air bike | Air bike
Remo ergómetro | Remo
SkiErg | SkiErg
Elíptica | Elíptica
Escaladora (stairmaster) | Escaladora
Comba | Comba
Dobles de comba (double unders) | Comba
Sprints | Peso corporal
Natación | Piscina
Spinning | Bicicleta`,

  "Full body": `Burpees | Peso corporal
Burpee sobre la barra | Barra
Thruster | Barra
Thruster | Mancuernas
Wall ball | Balón medicinal
Kettlebell swing ruso | Kettlebell
Kettlebell swing americano | Kettlebell
Clean | Barra
Power clean | Barra
Hang clean | Barra
Clean and jerk | Barra
Snatch | Barra
Power snatch | Barra
Snatch con mancuerna | Mancuerna
Cluster | Barra
Turkish get-up | Kettlebell
Box jumps | Cajón
Devil press | Mancuernas
Man maker | Mancuernas
Sled push (empuje de trineo) | Trineo
Sled pull (arrastre de trineo) | Trineo
Battle ropes | Cuerdas
Slam ball | Balón
Muscle-up en barra | Barra
Muscle-up en anillas | Anillas
Cuerda trepa (rope climb) | Cuerda
Pull-ups kipping | Barra
Handstand walk | Peso corporal
Bear crawl | Peso corporal
Paseo del granjero | Kettlebells
Peso muerto con kettlebell | Kettlebell
Sandbag clean | Saco`,
};

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CATALOG = Object.entries(RAW).flatMap(([group, text]) =>
  text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [name, equip] = l.split("|").map((x) => x.trim());
    return { id: `c-${slug(group)}-${slug(name)}-${slug(equip)}`, name, equip, muscle_group: group };
  })
);

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export function searchCatalog(q, group) {
  const t = norm(q || "").trim();
  return CATALOG.filter((e) => (!group || e.muscle_group === group) && (!t || norm(`${e.name} ${e.equip}`).includes(t)));
}
export const exLabel = (e) => (e.equip ? `${e.name} · ${e.equip}` : e.name);
