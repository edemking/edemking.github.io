/** Two captures from the running app, taken from the same spot on plot 14 of its made-up example estate. */
export const whichSideDemo = {
  appPath: "/which-side/index.html",
  views: [
    {
      id: "today",
      label: "Today",
      src: "/img/work/which-side/plot-today.webp",
      alt: "The view from plot 14 today: bare ground, then open grass with white lines and corner posts marking where a road and plots would go",
      note: "Road 3 is only a dashed line on the ground. The plot across from you is empty.",
    },
    {
      id: "planned",
      label: "As planned",
      src: "/img/work/which-side/plot-planned.webp",
      alt: "The same view as planned: a red earth road runs past the plot, with a walled home, a palm tree and power lines, and a label that says Planned",
      note: "Now there is a road in front of you and a home across it. The home is labelled Planned, because neither is there yet.",
    },
  ],
} as const;

export type WhichSideView = (typeof whichSideDemo.views)[number]["id"];
