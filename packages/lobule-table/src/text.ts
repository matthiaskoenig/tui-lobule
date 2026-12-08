/** What the lobule table says, in the three languages and at the three levels. */

import type {Locale, Named, Phrase} from "@tui-core/kit";

/** What the sentence of the panel is built from. */
export interface LobuleFacts {
  /** What is being coloured on the mesh right now. */
  readonly variable: string;
  /** Where the slice through the slab is, in micrometres, or nothing in the flat view. */
  readonly depth: string | undefined;
  /** How far into the simulated hours the picture is. */
  readonly time: string;
  /** Flat sheet or slab. */
  readonly solid: boolean;
}

export interface LobuleCopy {
  readonly title: string;
  readonly about: Phrase;
  readonly tries: readonly Phrase[];
  readonly roles: Readonly<Record<"variable" | "depth" | "time" | "view", Named>>;
  readonly stats: Readonly<Record<"variable" | "depth" | "time", Named>>;
  /** What each variable of the mesh is called, for somebody who has not met it. */
  readonly variables: Readonly<Record<string, Named>>;
  readonly views: Readonly<Record<"flat" | "solid", string>>;
  readonly notes: {
    readonly reading: (facts: LobuleFacts) => string;
    readonly flat: string;
    readonly depthOf: (depth: string) => string;
  };
  /** What the table says when the machine it is on cannot draw this at all. */
  readonly trouble: {
    readonly noWebgpu: Phrase;
    readonly noIsolation: Phrase;
    readonly noArtifacts: Phrase;
    readonly starting: string;
  };
}

const EN: LobuleCopy = {
  title: "The liver lobule",
  about: {
    child: "The liver is built of little pieces that all look the same. Watch the blood run"
      + " through one of them and see what the cells do with it.",
    adult: "A lobule is the unit the liver is built from: blood runs from the edge to the vein"
      + " in the middle, and every cell along the way takes something out of it and puts"
      + " something back. This one is meshed and solved here, in the browser, while you turn it.",
    expert: "A parametric lobule meshed as a sheet or a slab, with the perfusion solved on the"
      + " mesh and a spatial transcriptomics cell model stepped at every node. Nothing is"
      + " precomputed: the kernels run in this page.",
  },
  tries: [
    "Turn object 1 and the colour on the mesh changes to another substance.",
    "Turn object 3 and you walk through the hours of the simulation.",
    {
      adult: "Turn object 4 to stand the lobule up as a slab, then turn object 2 to cut through"
        + " it at another depth.",
      child: "Turn object 4 and the lobule stands up. Turn object 2 to look inside it.",
    },
  ],
  roles: {
    variable: {
      label: "What is coloured",
      info: "Turn it to colour the mesh by another substance: what the blood brings, what the"
        + " cells make of it, and what leaves again.",
    },
    depth: {
      label: "How deep to cut",
      info: "Turn it to move the cut through the slab. The lobule is a solid, and a flat picture"
        + " of it is one slice out of many.",
    },
    time: {
      label: "When",
      info: "Turn it to walk through the hours of the simulation and watch the pattern settle.",
    },
    view: {
      label: "Flat or solid",
      info: "Turn it up to stand the lobule up as a slab, and down to lay it flat as a sheet.",
    },
  },
  stats: {
    variable: {label: "On the mesh", info: "The substance the colours of the mesh stand for."},
    depth: {label: "Depth of the cut", info: "Where the cut through the slab is."},
    time: {label: "Hour", info: "How far into the simulation this picture is."},
  },
  variables: {},
  views: {flat: "a flat sheet", solid: "a slab"},
  notes: {
    reading: facts => `${facts.variable} on ${facts.solid ? "a slab" : "a flat sheet"},`
      + ` at hour ${facts.time}${facts.depth === undefined ? "" : `, cut at ${facts.depth}`}.`,
    flat: "one sheet, with no depth to cut through",
    depthOf: depth => `cut at ${depth}`,
  },
  trouble: {
    noWebgpu: "This screen cannot draw the lobule: the browser on it has no WebGPU. Everything"
      + " else on the table still works.",
    noIsolation: "The lobule cannot be solved here, because the page was not served with the"
      + " two headers its shared memory needs. A finished run is shown instead.",
    noArtifacts: "The files of the simulation are not on this machine. `npm run assets` takes"
      + " them from the release they belong to.",
    starting: "Meshing the lobule",
  },
};

const DE: LobuleCopy = {
  title: "Das Leberläppchen",
  about: {
    child: "Die Leber ist aus lauter kleinen Stücken gebaut, die alle gleich aussehen. Schau zu,"
      + " wie das Blut durch eines davon läuft, und was die Zellen damit machen.",
    adult: "Ein Läppchen ist der Baustein der Leber: Blut läuft vom Rand zur Vene in der Mitte,"
      + " und jede Zelle unterwegs nimmt etwas heraus und gibt etwas zurück. Dieses hier wird im"
      + " Browser vernetzt und gerechnet, während Sie daran drehen.",
    expert: "Ein parametrisches Läppchen, vernetzt als Fläche oder als Scheibe, mit der"
      + " Perfusion auf dem Netz gelöst und einem Zellmodell der räumlichen Transkriptomik an"
      + " jedem Knoten. Nichts ist vorberechnet: die Kernel laufen auf dieser Seite.",
  },
  tries: [
    "Drehen Sie Objekt 1, dann färbt sich das Netz nach einem anderen Stoff.",
    "Drehen Sie Objekt 3 und gehen Sie durch die Stunden der Simulation.",
    {
      adult: "Drehen Sie Objekt 4, dann stellt sich das Läppchen als Scheibe auf, und mit"
        + " Objekt 2 schneiden Sie in einer anderen Tiefe hinein.",
      child: "Dreh Objekt 4, dann stellt sich das Läppchen auf. Dreh Objekt 2 und schau hinein.",
    },
  ],
  roles: {
    variable: {
      label: "Was gefärbt wird",
      info: "Drehen Sie daran, dann färbt sich das Netz nach einem anderen Stoff: was das Blut"
        + " bringt, was die Zellen daraus machen, und was wieder abfließt.",
    },
    depth: {
      label: "Wie tief geschnitten wird",
      info: "Drehen Sie daran, dann wandert der Schnitt durch die Scheibe. Das Läppchen ist ein"
        + " Körper, und ein flaches Bild davon ist nur eine Schicht von vielen.",
    },
    time: {
      label: "Wann",
      info: "Drehen Sie daran und gehen Sie durch die Stunden der Simulation; das Muster"
        + " stellt sich dabei ein.",
    },
    view: {
      label: "Flach oder räumlich",
      info: "Hochdrehen stellt das Läppchen als Scheibe auf, herunterdrehen legt es flach hin.",
    },
  },
  stats: {
    variable: {label: "Auf dem Netz", info: "Der Stoff, für den die Farben des Netzes stehen."},
    depth: {label: "Tiefe des Schnitts", info: "Wo der Schnitt durch die Scheibe liegt."},
    time: {label: "Stunde", info: "Wie weit in der Simulation dieses Bild steht."},
  },
  variables: {},
  views: {flat: "eine flache Fläche", solid: "eine Scheibe"},
  notes: {
    reading: facts => `${facts.variable} auf ${facts.solid ? "einer Scheibe" : "einer Fläche"},`
      + ` in Stunde ${facts.time}${facts.depth === undefined ? "" : `, geschnitten bei ${facts.depth}`}.`,
    flat: "eine Schicht, ohne Tiefe zum Hineinschneiden",
    depthOf: depth => `geschnitten bei ${depth}`,
  },
  trouble: {
    noWebgpu: "Dieser Bildschirm kann das Läppchen nicht zeichnen: dem Browser darauf fehlt"
      + " WebGPU. Alles andere am Tisch funktioniert weiter.",
    noIsolation: "Das Läppchen kann hier nicht gerechnet werden, weil die Seite ohne die beiden"
      + " Header ausgeliefert wurde, die ihr gemeinsamer Speicher braucht. Es wird ein fertiger"
      + " Lauf gezeigt.",
    noArtifacts: "Die Dateien der Simulation liegen nicht auf dieser Maschine. `npm run assets`"
      + " holt sie aus dem Release, zu dem sie gehören.",
    starting: "Das Läppchen wird vernetzt",
  },
};

const ES: LobuleCopy = {
  title: "El lobulillo hepático",
  about: {
    child: "El hígado está hecho de muchas piezas pequeñas que se parecen todas. Mira cómo la"
      + " sangre pasa por una de ellas y qué hacen las células con ella.",
    adult: "Un lobulillo es la pieza con la que se construye el hígado: la sangre va del borde a"
      + " la vena del centro, y cada célula del camino le quita algo y le devuelve algo. Este se"
      + " malla y se resuelve aquí, en el navegador, mientras usted lo gira.",
    expert: "Un lobulillo paramétrico mallado como lámina o como losa, con la perfusión resuelta"
      + " sobre la malla y un modelo celular de transcriptómica espacial integrado en cada nodo."
      + " Nada está precalculado: los núcleos de cálculo corren en esta página.",
  },
  tries: [
    "Gire el objeto 1 y la malla se colorea según otra sustancia.",
    "Gire el objeto 3 y recorra las horas de la simulación.",
    {
      adult: "Gire el objeto 4 para levantar el lobulillo como una losa, y luego el objeto 2"
        + " para cortarlo a otra profundidad.",
      child: "Gira el objeto 4 y el lobulillo se levanta. Gira el objeto 2 para mirar dentro.",
    },
  ],
  roles: {
    variable: {
      label: "Qué se colorea",
      info: "Gírelo para colorear la malla según otra sustancia: lo que trae la sangre, lo que"
        + " las células hacen con ello, y lo que vuelve a salir.",
    },
    depth: {
      label: "A qué profundidad cortar",
      info: "Gírelo para mover el corte a través de la losa. El lobulillo es un cuerpo, y una"
        + " imagen plana es solo una de sus capas.",
    },
    time: {
      label: "Cuándo",
      info: "Gírelo para recorrer las horas de la simulación y ver cómo se asienta el patrón.",
    },
    view: {
      label: "Plano o en volumen",
      info: "Gírelo hacia arriba para levantar el lobulillo como una losa, y hacia abajo para"
        + " dejarlo plano.",
    },
  },
  stats: {
    variable: {label: "En la malla", info: "La sustancia que representan los colores de la malla."},
    depth: {label: "Profundidad del corte", info: "Dónde está el corte a través de la losa."},
    time: {label: "Hora", info: "Hasta dónde llega esta imagen en la simulación."},
  },
  variables: {},
  views: {flat: "una lámina plana", solid: "una losa"},
  notes: {
    reading: facts => `${facts.variable} en ${facts.solid ? "una losa" : "una lámina plana"},`
      + ` en la hora ${facts.time}${facts.depth === undefined ? "" : `, cortada a ${facts.depth}`}.`,
    flat: "una sola capa, sin profundidad que cortar",
    depthOf: depth => `cortada a ${depth}`,
  },
  trouble: {
    noWebgpu: "Esta pantalla no puede dibujar el lobulillo: su navegador no tiene WebGPU. Todo"
      + " lo demás de la mesa sigue funcionando.",
    noIsolation: "El lobulillo no se puede resolver aquí, porque la página se sirvió sin las dos"
      + " cabeceras que necesita su memoria compartida. Se muestra una simulación ya terminada.",
    noArtifacts: "Los archivos de la simulación no están en esta máquina. `npm run assets` los"
      + " toma de la publicación a la que pertenecen.",
    starting: "Mallando el lobulillo",
  },
};

export const LOBULE_TEXT: Readonly<Record<Locale, LobuleCopy>> = {en: EN, de: DE, es: ES};
