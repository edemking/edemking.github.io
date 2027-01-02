/* prices.js: building prices that somebody has published, each with where it came from and when.
   Only real, published prices go in here. Something without one has no price until the person types their own.
   To bring it up to date: open each link, change the numbers and its date, then change checked. */
const Prices={
  checked:'2027-01-02',money:'GHS',country:'Ghana',
  from:{
    grace:{who:'Grace Home Construction',date:'2026-09-10',url:'https://graceconstructiongh.com/cost-to-build-a-house-in-ghana-per-square-meter-2026/'},
    punctum:{who:'Punctum Construction',date:'2026-10-06',url:'https://punctumconstruction.com/blog/cost-to-build-house-ghana-2026'},
    yen:{who:'YEN.com.gh',date:'2026-11-23',url:'https://yen.com.gh/ghana/316225-cost-installing-solar-panels-home-ghana-2026-prices-requirements/'},
    pools:{who:'Ghana Residential',date:'2025-05-16',url:'https://ghanaresidential.com/swimming-pool-construction-cost-in-ghana/'}},
  /* a square metre of finished home: the lowest and highest that the two builders give for that finish */
  home:{basic:{lo:3500,hi:5000,from:['grace','punctum']},standard:{lo:4800,hi:6500,from:['grace','punctum']},premium:{lo:6500,hi:9000,from:['grace','punctum']}},
  /* a 5 kVA system, put in */
  solar:{lo:55000,hi:85000,from:['yen']},
  poolsmall:{lo:50000,hi:90000,from:['pools']},poolmedium:{lo:90000,hi:160000,from:['pools']},poollarge:{lo:160000,hi:300000,from:['pools']}};
