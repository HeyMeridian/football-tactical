/* Tactical numbers per player, both games (10v10 and 11v11), from video: passes, completion, pressures and scans
   before receiving. Taken as they are from the old Pitch session page's squad table. Team A / B is the bib side in
   the games. U01 and the goalkeepers were not tracked for these. Players 3 and 5 are the other way round from
   the old page, as in the rest of this app. Read by Sessions (the squad table's Tactical view),
   the player page (Tactical tab) and the Tactical page. */
window.BIO_TACTICAL = {
  median: { pass: 50, comp: 84, press: 22, scans: 0.32 },
  players: {"P05":{"team":"A","pos":"CB","pass":50,"comp":84,"press":22,"scans":0.32},
    "P01":{"team":"A","pos":"CB","pass":54,"comp":87,"press":12,"scans":0.4},
    "P02":{"team":"A","pos":"CB","pass":63,"comp":87,"press":17,"scans":0.4},
    "P03":{"team":"A","pos":"CB","pass":35,"comp":86,"press":14,"scans":0.36},
    "P07":{"team":"B","pos":"FB","pass":44,"comp":84,"press":19,"scans":0.25},
    "P04":{"team":"B","pos":"CB","pass":42,"comp":81,"press":25,"scans":0.15},
    "P06":{"team":"B","pos":"FB","pass":55,"comp":89,"press":19,"scans":0.29},
    "P11":{"team":"A","pos":"CM","pass":61,"comp":85,"press":20,"scans":0.18},
    "P08":{"team":"A","pos":"CM","pass":63,"comp":79,"press":19,"scans":0.59},
    "P09":{"team":"B","pos":"CM","pass":54,"comp":81,"press":29,"scans":0.43},
    "P10":{"team":"B","pos":"CM","pass":61,"comp":85,"press":25,"scans":0.48},
    "P12":{"team":"A","pos":"CM","pass":56,"comp":88,"press":24,"scans":0.37},
    "P15":{"team":"A","pos":"W","pass":43,"comp":81,"press":18,"scans":0.34},
    "P16":{"team":"A","pos":"FW","pass":29,"comp":79,"press":25,"scans":0.2},
    "P17":{"team":"B","pos":"FW","pass":35,"comp":80,"press":23,"scans":0.3},
    "P19":{"team":"A","pos":"FW","pass":64,"comp":88,"press":21,"scans":0.23},
    "P13":{"team":"B","pos":"W","pass":32,"comp":78,"press":25,"scans":0.33},
    "P18":{"team":"B","pos":"FW","pass":37,"comp":73,"press":39,"scans":0.26},
    "P14":{"team":"B","pos":"W","pass":39,"comp":85,"press":23,"scans":0.3}},
  /* the press in the 10v10, player by player (session workbook, Player_Drill): pressures, presses within 5 s of losing the ball,
     reaction = from the ball being lost to the player's first acceleration toward the carrier (s, median), closing speed (m/s), balls won back */
  press: {"P01":{"team":"A","n":4,"in5":1,"react":1.58,"speed":4.8,"won":1},
    "P02":{"team":"A","n":10,"in5":2,"react":1.55,"speed":4.6,"won":2},
    "P05":{"team":"A","n":12,"in5":4,"react":1.37,"speed":6,"won":1},
    "P03":{"team":"A","n":3,"in5":1,"react":1.6,"speed":5.1,"won":0},
    "P08":{"team":"A","n":9,"in5":3,"react":1.53,"speed":5.3,"won":0},
    "P11":{"team":"A","n":12,"in5":3,"react":1.14,"speed":4.5,"won":1},
    "P12":{"team":"A","n":14,"in5":5,"react":0.97,"speed":5.1,"won":1},
    "P15":{"team":"A","n":7,"in5":3,"react":0.87,"speed":6.4,"won":0},
    "P16":{"team":"A","n":12,"in5":4,"react":0.92,"speed":6.1,"won":3},
    "P19":{"team":"A","n":9,"in5":5,"react":0.98,"speed":5.9,"won":4},
    "P04":{"team":"B","n":10,"in5":1,"react":1.94,"speed":4.2,"won":2},
    "P06":{"team":"B","n":10,"in5":1,"react":1.54,"speed":5.4,"won":1},
    "P07":{"team":"B","n":12,"in5":4,"react":1.57,"speed":5.2,"won":0},
    "P09":{"team":"B","n":12,"in5":2,"react":1.31,"speed":4.7,"won":0},
    "P10":{"team":"B","n":7,"in5":1,"react":1.31,"speed":5,"won":1},
    "P13":{"team":"B","n":10,"in5":1,"react":1.27,"speed":5.7,"won":3},
    "P14":{"team":"B","n":14,"in5":4,"react":1.66,"speed":4.8,"won":4},
    "P17":{"team":"B","n":12,"in5":2,"react":1.31,"speed":6.3,"won":2},
    "P18":{"team":"B","n":18,"in5":7,"react":1.71,"speed":4.6,"won":1},
    "U01":{"team":"B","n":7,"in5":1,"react":1.68,"speed":4.8,"won":0}},
  /* one player's own extras, where the old page had them */
  extra: {
    P13: { runs: [['Recovery / pressing', 8], ['With ball', 3], ['In-possession off-ball', 1]], crossing: { found: 3, of: 6 } }
  }
};
