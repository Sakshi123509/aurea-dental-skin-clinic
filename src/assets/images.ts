// Curated Pexels stock photography (placeholder imagery for demo purposes).
const px = (id: number, w = 940, h = 650, ext = 'jpeg') =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;

export const IMAGES = {
  heroDental: px(8413334, 1200, 900),
  dentalCare: px(4270940),
  dentalChair: px(6502635),
  dentalTeam: px(6627463),
  dentalDetail: px(3946835),
  dentalCheck: px(5355834),
  skinFacial: px(7446659),
  skinTreatment: px(7581075),
  skinConsult: px(4586717),
  skinCalm: px(7446675),
  skinLed: px(7216285),
  smileCloseup: px(3762402),
  doctor1: px(6812464, 600, 750),
  doctor2: px(5355860, 600, 750),
  doctor3: px(32428850, 600, 750),
  doctor4: px(37458054, 600, 750),
} as const;
