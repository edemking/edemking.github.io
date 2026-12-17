/** Fictional catalogue for the Flexaurine simulator. */
export type DemoEvent = {
  id: string;
  title: string;
  scene: string;
  when: string;
  /** "sold" events are sold through the app; "promoted" ones are run elsewhere. */
  ownership: "sold" | "promoted";
  host: string;
  /** Euros; 0 means free. */
  price: number;
};

export const flexaurineDemo = {
  cities: [
    {
      id: "amsterdam",
      name: "Amsterdam",
      events: [
        { id: "ams-1", title: "Tidal Listening Room", scene: "Music", when: "Fri 20:00", ownership: "sold", host: "Flexaurine", price: 12 },
        { id: "ams-2", title: "Board Game Table", scene: "Games", when: "Sat 15:00", ownership: "sold", host: "Flexaurine", price: 0 },
        { id: "ams-3", title: "Canal Sketch Walk", scene: "Art", when: "Sun 11:00", ownership: "promoted", host: "An independent host", price: 0 },
      ],
    },
    {
      id: "lisbon",
      name: "Lisbon",
      events: [
        { id: "lis-1", title: "Rooftop Screening", scene: "Film", when: "Thu 21:00", ownership: "sold", host: "Flexaurine", price: 9 },
        { id: "lis-2", title: "Run Club by the River", scene: "Sport", when: "Sat 08:00", ownership: "promoted", host: "An independent host", price: 0 },
      ],
    },
    {
      id: "berlin",
      name: "Berlin",
      events: [
        { id: "ber-1", title: "Late Gallery Night", scene: "Art", when: "Fri 19:00", ownership: "promoted", host: "An independent host", price: 15 },
        { id: "ber-2", title: "Synth Workshop", scene: "Music", when: "Sun 14:00", ownership: "sold", host: "Flexaurine", price: 20 },
      ],
    },
  ] satisfies { id: string; name: string; events: DemoEvent[] }[],
};
